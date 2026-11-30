import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { syncAppStore } from "@/lib/app-store-sync";
import { getSupabaseAdmin } from "@/lib/supabase/server";

// POST /api/revenuecat/webhook: RevenueCat tells us an App Store purchase changed (a new
// one, a renewal, a cancellation or expiry, a refund, a restore that moved purchases from
// one account to another). Whatever the event, each account it names is synced afresh from
// RevenueCat (lib/app-store-sync), so events arriving twice or out of order do no harm.
// RevenueCat sends the Authorization header set in its dashboard; REVENUECAT_WEBHOOK_AUTH
// holds the same value (README, "RevenueCat"). A failure answers 500, and RevenueCat retries.

type RcEvent = {
  type?: string;
  app_user_id?: string;
  original_app_user_id?: string;
  aliases?: string[];
  transferred_from?: string[];
  transferred_to?: string[];
  cancel_reason?: string;
};

// The app user ids that are accounts here (Supabase user ids), not RevenueCat's anonymous ones.
const ACCOUNT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function authorized(request: Request): boolean {
  const expected = process.env.REVENUECAT_WEBHOOK_AUTH;
  const given = request.headers.get("authorization") ?? "";
  if (!expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!process.env.REVENUECAT_WEBHOOK_AUTH) {
    return NextResponse.json({ error: "RevenueCat isn't configured" }, { status: 500 });
  }
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { event } = (await request.json().catch(() => ({}))) as { event?: RcEvent };
  if (!event?.type) return NextResponse.json({ error: "No event" }, { status: 400 });
  if (event.type === "TEST") return NextResponse.json({ ok: true });

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "Supabase isn't configured" }, { status: 500 });
  const accounts = new Set(
    [
      event.app_user_id,
      event.original_app_user_id,
      ...(event.aliases ?? []),
      ...(event.transferred_from ?? []),
      ...(event.transferred_to ?? []),
    ].filter((id): id is string => !!id && ACCOUNT.test(id)),
  );
  // A one-time purchase cancelled by Apple's support is a refund.
  const revokeReason = event.type === "CANCELLATION" && event.cancel_reason === "CUSTOMER_SUPPORT" ? "refund" : "other";
  try {
    for (const userId of accounts) {
      const owned = await syncAppStore(userId, admin, { revokeReason });
      if (owned === "unconfigured") return NextResponse.json({ error: "RevenueCat isn't configured" }, { status: 500 });
    }
  } catch (err) {
    console.error(`RevenueCat webhook (${event.type}):`, err);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
