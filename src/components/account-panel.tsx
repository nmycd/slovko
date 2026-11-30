"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/app-provider";
import { BoltIcon, CheckIcon, FlameIcon, MortarboardIcon } from "@/components/icons";
import { LanguageSelect } from "@/components/language-picker";
import { RestorePurchases, useStore } from "@/components/checkout";
import { useInApp, useStripeShown } from "@/lib/app-screens";
import { APP_STORE_SUBSCRIPTIONS_URL } from "@/lib/app-store";
import { courseById } from "@/lib/course/courses";
import { forgetMisses } from "@/lib/misses";
import { appleCodeNatively, nativeProviders } from "@/lib/native-sign-in";
import { resetProgress } from "@/lib/progress-store";
import { resetReviewCards } from "@/lib/review/store";

export function AccountPanel() {
  const router = useRouter();
  const { ready, user, profile, isPremium, premiumKnown, purchases, progress, streak, signOut, authEnabled, dev, t } =
    useApp();
  const inApp = useInApp();
  const stripe = useStripeShown();
  // Where this page sells (Stripe, the App Store, or nowhere: an app that can't yet).
  const store = useStore();
  // Premium as an App Store subscription: changed or cancelled there, not in Stripe's portal.
  const appStorePremium = isPremium && !!profile?.appStore;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Free or Premium is the panel's subject: wait until it's known rather than flip.
  if (!ready || !premiumKnown) return null;
  if (!authEnabled || !user) {
    return (
      <div className="card p-6 text-center">
        <h1 className="text-2xl">{t("account.notSignedIn")}</h1>
        <Link href="/login" className="btn mt-6 w-full">
          {t("account.signIn")}
        </Link>
      </div>
    );
  }

  const completed = Object.keys(progress.completed).length;
  // Courses bought on their own (kept after Premium ends too), as their levels: "A1, A2".
  const owned = purchases.courses.map((id) => courseById(id).level).join(", ");

  async function manageBilling() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/stripe/portal", { method: "POST" });
    const data = (await res.json()) as { url?: string; error?: string };
    if (data.url) window.location.assign(data.url);
    else {
      setError(data.error ?? t("common.error"));
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">{t("account.title")}</h1>
        <p className="text-muted">{user.email}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat icon={<FlameIcon className="text-flame" />} value={streak} label={t("stats.streak")} />
        <Stat icon={<BoltIcon className="text-gold" />} value={progress.xp} label={t("stats.xp")} />
        <Stat icon={<CheckIcon className="text-ok" />} value={completed} label={t("account.lessons")} />
      </div>

      <div className="card p-5">
        <label htmlFor="native-language" className="text-lg font-semibold">
          {t("account.language")}
        </label>
        <p className="mt-1 text-muted">{t("account.languageBody")}</p>
        <LanguageSelect id="native-language" className="mt-4 w-full" />
      </div>

      <div className="card p-5">
        <h2 className="flex items-center gap-2 text-lg">
          <MortarboardIcon className="text-gold" />{" "}
          {t(isPremium ? "account.premium" : owned ? "account.courses" : "account.free")}
        </h2>
        <p className="mt-1 text-muted">
          {appStorePremium
            ? t("account.premiumApple")
            : isPremium
              ? t(stripe ? "account.premiumBody" : "account.premiumThanks")
              : owned
                ? t("account.coursesBody", { courses: owned })
                : t(store ? "account.freeBody" : "app.purchase.soon")}
        </p>
        {isPremium && owned && <p className="mt-2 text-sm font-bold text-muted">{t("account.alsoOwned", { courses: owned })}</p>}
        {appStorePremium ? (
          <a href={APP_STORE_SUBSCRIPTIONS_URL} className="btn btn-ghost mt-4 w-full">
            {t("account.manageApple")}
          </a>
        ) : isPremium ? (
          stripe && (
            <button type="button" onClick={manageBilling} disabled={busy} className="btn btn-ghost mt-4 w-full">
              {t("account.manageBilling")}
            </button>
          )
        ) : (
          store && (
            <Link href="/pricing" className="btn btn-gold mt-4 w-full">
              {t("account.goPremium")}
            </Link>
          )
        )}
        {/* Apple wants a way to restore purchases wherever the app sells. */}
        {store === "app-store" && <RestorePurchases className="mt-4" />}
        {error && <p className="mt-3 text-sm font-bold text-bad">{error}</p>}
      </div>

      {dev && <DevTools />}

      <div className="card p-5">
        <h2 className="text-lg">{t("account.help.title")}</h2>
        <p className="mt-1 text-muted">{t("account.help.body")}</p>
        <Link href="/contact" className="btn btn-ghost mt-4 w-full">
          {t("account.help.button")}
        </Link>
        {/* The app has no footer, and Apple wants the policy reachable inside it. */}
        <p className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm font-semibold text-brand">
          <Link href="/privacy" className="hover:underline">
            {t("footer.privacy")}
          </Link>
          <Link href="/terms" className="hover:underline">
            {t("footer.terms")}
          </Link>
        </p>
      </div>

      <button
        type="button"
        onClick={async () => {
          await signOut();
          router.push(inApp ? "/login" : "/");
        }}
        className="btn btn-ghost w-full"
      >
        {t("account.signOut")}
      </button>
      <DeleteAccount />
    </div>
  );
}

/**
 * Deleting the account for good (/api/account/delete): asked once more, then this device's
 * copy of the progress and review cards goes too, so it can't sync into another account.
 * In the app, an account that signs in with Apple confirms on Apple's sheet too, whose code
 * lets the server revoke Sign in with Apple (lib/apple-revoke); closing the sheet deletes
 * nothing, and a sheet that fails doesn't keep the account from going.
 */
function DeleteAccount() {
  const { user, profile, signOut, t } = useApp();
  const router = useRouter();
  const inApp = useInApp();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const providers = user?.app_metadata?.providers as string[] | undefined;
  const apple = inApp && !!providers?.includes("apple") && nativeProviders().includes("apple");

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mx-auto block text-sm font-semibold text-bad underline-offset-2 hover:underline"
      >
        {t("account.delete.open")}
      </button>
    );
  }

  async function remove() {
    setBusy(true);
    setError(null);
    let appleCode: string | null = null;
    if (apple) {
      try {
        appleCode = await appleCodeNatively();
        if (appleCode === null) {
          setBusy(false);
          return;
        }
      } catch (err) {
        console.error("Apple's sheet failed; deleting without revoking:", err);
      }
    }
    const res = await fetch("/api/account/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: "delete", ...(appleCode ? { appleCode } : {}) }),
    });
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setBusy(false);
      setError(body.error ?? t("common.error"));
      return;
    }
    resetProgress();
    resetReviewCards();
    forgetMisses();
    await signOut();
    router.push(inApp ? "/login" : "/");
  }

  return (
    <div className="card p-5">
      <h2 className="text-lg">{t("account.delete.title")}</h2>
      <p className="mt-1 text-muted">{t("account.delete.body")}</p>
      {apple && <p className="mt-2 text-muted">{t("account.delete.apple")}</p>}
      {/* Deleting the account can't stop Apple billing: only the App Store can (Apple asks apps to say so). */}
      {profile?.appStore && <p className="mt-2 font-semibold text-bad">{t("account.delete.appleSub")}</p>}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button type="button" disabled={busy} onClick={() => setOpen(false)} className="btn btn-ghost">
          {t("account.delete.cancel")}
        </button>
        <button type="button" disabled={busy} onClick={remove} className="btn btn-bad">
          {busy ? "…" : t("account.delete.confirm")}
        </button>
      </div>
      {error && <p className="mt-3 text-sm font-bold text-bad">{error}</p>}
    </div>
  );
}

/**
 * Dev accounts only, and not translated (like the lesson's Dev badge): wipe this account's
 * progress, or mark every lesson complete. No backups. The server does the account's rows
 * (/api/dev/progress); this device's copy is reset too, then a reload syncs afresh.
 */
function DevTools() {
  const [busy, setBusy] = useState<"wipe" | "complete" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(action: "wipe" | "complete") {
    if (action === "wipe" && !confirm("Wipe all progress on this account: lessons, review cards, XP and streak? There's no undo.")) {
      return;
    }
    setBusy(action);
    setError(null);
    const res = await fetch("/api/dev/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setBusy(null);
      setError(body.error ?? `Failed (${res.status})`);
      return;
    }
    // Wiped here too, or the next sync would send this device's progress back up.
    if (action === "wipe") {
      resetProgress();
      resetReviewCards();
      forgetMisses();
    }
    // A reload syncs the account afresh (finished lessons also add their review cards).
    window.location.reload();
  }

  return (
    <div className="card p-5">
      <h2 className="text-lg">Dev tools</h2>
      <p className="mt-1 text-sm text-muted">This account only. No backups.</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button type="button" disabled={busy !== null} onClick={() => run("complete")} className="btn btn-ghost">
          {busy === "complete" ? "…" : "Complete everything"}
        </button>
        <button type="button" disabled={busy !== null} onClick={() => run("wipe")} className="btn btn-ghost text-bad">
          {busy === "wipe" ? "…" : "Wipe progress"}
        </button>
      </div>
      {error && <p className="mt-3 text-sm font-bold text-bad">{error}</p>}
    </div>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="card p-4">
      {icon}
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      <p className="text-sm font-bold text-muted">{label}</p>
    </div>
  );
}
