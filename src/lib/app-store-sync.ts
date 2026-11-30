// What an account owns through the App Store, written where the site's own purchases go
// (MOBILE.md, "Payments"). RevenueCat knows each account's App Store purchases (its app user
// id is the Supabase user id, lib/app-store); this asks it, then makes the database agree:
//
// - Premium: one row per subscription product in `subscriptions`, id
//   `apple:<user id>:<product id>`, status "active" while it runs (its grace period
//   included) and "canceled" once it's over or refunded. `profiles.is_premium` is then
//   whether any of the account's subscriptions is active, Stripe's included, as the Stripe
//   webhook works it out too (each counts the other's rows).
// - Courses: one row per course per purchase in `course_entitlements`, source "apple",
//   external_id Apple's transaction id. A purchase RevenueCat no longer lists (refunded, or
//   moved to another account by a restore there) is revoked; one that comes back is restored.
//
// Run after a purchase or a restore in the app (/api/purchases/sync) and on every RevenueCat
// webhook (/api/revenuecat/webhook), so a renewal, expiry or refund lands without the app
// open. Server only; needs REVENUECAT_SECRET_KEY (README, "RevenueCat").

import type { SupabaseClient } from "@supabase/supabase-js";
import { isCourseId, type CourseId } from "@/lib/course/courses";
import { coursesOfProduct, isPremiumProduct } from "@/lib/plans";
import { ACTIVE_STATUSES } from "@/lib/stripe";

/** A subscription as RevenueCat's REST API (v1) lists it. */
type RcSubscription = {
  expires_date: string | null;
  grace_period_expires_date?: string | null;
  refunded_at?: string | null;
  unsubscribe_detected_at?: string | null;
  is_sandbox?: boolean;
  store?: string;
};

/** A one-time purchase as RevenueCat lists it. */
type RcPurchase = { id: string; store_transaction_id?: string | null; is_sandbox?: boolean; store?: string };

type RcSubscriber = {
  subscriptions?: Record<string, RcSubscription>;
  non_subscriptions?: Record<string, RcPurchase[]>;
};

/** What the account owns through the App Store, as now recorded. */
export type AppStoreOwned = { premium: boolean; courses: CourseId[] };

const APP_STORE = "app_store";

/** The `subscriptions` row id of an account's App Store subscription product. */
export const appleSubscriptionId = (userId: string, productId: string) => `apple:${userId}:${productId}`;

/** Whether a `subscriptions` row is the App Store's, not Stripe's. */
export const isAppleSubscription = (id: string) => id.startsWith("apple:");

async function fetchSubscriber(userId: string, key: string, call: typeof fetch): Promise<RcSubscriber> {
  const res = await call(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`, {
    headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`RevenueCat answered ${res.status} for ${userId}`);
  const body = (await res.json()) as { subscriber?: RcSubscriber };
  return body.subscriber ?? {};
}

/** Whether a subscription runs at `now`: not refunded, and before its end (or its grace period's). */
function running(sub: RcSubscription, now: number): boolean {
  if (sub.refunded_at) return false;
  const ends = [sub.expires_date, sub.grace_period_expires_date]
    .filter((d): d is string => !!d)
    .map((d) => Date.parse(d));
  // A subscription without an end date is a lifetime grant.
  return ends.length === 0 || ends.some((end) => end > now);
}

/**
 * Makes the database agree with RevenueCat about `userId`'s App Store purchases, and says
 * what they are. "unconfigured" without the RevenueCat key. `revokeReason`: why a purchase
 * that's gone was taken back, when the webhook knows ("refund"); else "other".
 */
export async function syncAppStore(
  userId: string,
  admin: SupabaseClient,
  options: { call?: typeof fetch; now?: number; key?: string; revokeReason?: "refund" | "other" } = {},
): Promise<AppStoreOwned | "unconfigured"> {
  const key = options.key ?? process.env.REVENUECAT_SECRET_KEY;
  if (!key) return "unconfigured";
  const now = options.now ?? Date.now();
  const subscriber = await fetchSubscriber(userId, key, options.call ?? fetch);

  // Premium: a row per subscription product, and any older row RevenueCat no longer lists ended.
  const subs = Object.entries(subscriber.subscriptions ?? {}).filter(
    ([product, sub]) => isPremiumProduct(product) && (sub.store ?? APP_STORE) === APP_STORE,
  );
  const listed = new Set(subs.map(([product]) => appleSubscriptionId(userId, product)));
  const stamp = new Date(now).toISOString();
  const rows = subs.map(([product, sub]) => ({
    id: appleSubscriptionId(userId, product),
    user_id: userId,
    status: running(sub, now) ? "active" : "canceled",
    price_id: product,
    current_period_end: sub.expires_date,
    cancel_at_period_end: !!sub.unsubscribe_detected_at,
    updated_at: stamp,
  }));
  if (rows.length) {
    const { error } = await admin.from("subscriptions").upsert(rows);
    if (error) throw new Error(`subscriptions upsert failed: ${error.message}`);
  }
  const { data: allSubs, error: subsError } = await admin
    .from("subscriptions")
    .select("id, status")
    .eq("user_id", userId);
  if (subsError) throw new Error(`subscriptions read failed: ${subsError.message}`);
  const gone = (allSubs ?? []).filter((s) => isAppleSubscription(s.id) && !listed.has(s.id) && s.status !== "canceled");
  if (gone.length) {
    const { error } = await admin
      .from("subscriptions")
      .update({ status: "canceled", updated_at: stamp })
      .in(
        "id",
        gone.map((s) => s.id),
      );
    if (error) throw new Error(`subscriptions end failed: ${error.message}`);
  }
  const active = (id: string, status: string) =>
    !gone.some((s) => s.id === id) && (ACTIVE_STATUSES as string[]).includes(status);
  const isPremium = (allSubs ?? []).some((s) => active(s.id, s.status));
  const { error: profileError } = await admin.from("profiles").update({ is_premium: isPremium }).eq("id", userId);
  if (profileError) throw new Error(`profiles update failed: ${profileError.message}`);
  const premium = rows.some((r) => r.status === "active");

  // Courses: a row per course per purchase.
  const purchases = Object.entries(subscriber.non_subscriptions ?? {}).flatMap(([product, list]) =>
    coursesOfProduct(product).flatMap((course) =>
      list
        .filter((p) => (p.store ?? APP_STORE) === APP_STORE)
        .map((p) => ({ course, external_id: p.store_transaction_id || p.id, livemode: !p.is_sandbox })),
    ),
  );
  if (purchases.length) {
    const { error } = await admin.from("course_entitlements").upsert(
      purchases.map((p) => ({ user_id: userId, source: "apple", ...p })),
      { onConflict: "source,external_id,course", ignoreDuplicates: true },
    );
    if (error) throw new Error(`course_entitlements upsert failed: ${error.message}`);
  }
  const { data: owned, error: ownedError } = await admin
    .from("course_entitlements")
    .select("id, course, external_id, revoked_at, revoke_reason")
    .eq("user_id", userId)
    .eq("source", "apple");
  if (ownedError) throw new Error(`course_entitlements read failed: ${ownedError.message}`);
  const current = new Set(purchases.map((p) => `${p.external_id}|${p.course}`));
  const revoke = (owned ?? []).filter((r) => !r.revoked_at && !current.has(`${r.external_id}|${r.course}`));
  // Back after a restore moved it away and another moved it back (never after a refund).
  const restore = (owned ?? []).filter(
    (r) => r.revoked_at && r.revoke_reason === "other" && current.has(`${r.external_id}|${r.course}`),
  );
  if (revoke.length) {
    const { error } = await admin
      .from("course_entitlements")
      .update({ revoked_at: stamp, revoke_reason: options.revokeReason ?? "other" })
      .in(
        "id",
        revoke.map((r) => r.id),
      );
    if (error) throw new Error(`course_entitlements revoke failed: ${error.message}`);
  }
  if (restore.length) {
    const { error } = await admin
      .from("course_entitlements")
      .update({ revoked_at: null, revoke_reason: null })
      .in(
        "id",
        restore.map((r) => r.id),
      );
    if (error) throw new Error(`course_entitlements restore failed: ${error.message}`);
  }
  const courses = [...new Set(purchases.map((p) => p.course))].filter(isCourseId);
  return { premium, courses };
}
