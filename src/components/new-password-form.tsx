"use client";

import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/components/app-provider";
import { authErrorKey } from "@/lib/auth-errors";
import { getSupabaseBrowser } from "@/lib/supabase/client";

// Choosing a new password (app/(site)/account/password), signed in by the reset email's link.
export function NewPasswordForm() {
  const supabase = getSupabaseBrowser();
  const { user, authKnown, t } = useApp();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  if (!authKnown) return null;

  if (!user || !supabase) {
    return (
      <div className="card p-6 text-center">
        <p>{t("login.linkError")}</p>
        <Link href="/login?mode=reset" className="btn mt-6 w-full">
          {t("password.newLink")}
        </Link>
      </div>
    );
  }

  if (saved) {
    return (
      <div className="card p-6 text-center">
        <h1 className="text-2xl">{t("password.saved")}</h1>
        <Link href="/learn" className="btn mt-6 w-full">
          {t("login.continue")}
        </Link>
      </div>
    );
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setError(t(authErrorKey(error)));
    else setSaved(true);
  }

  return (
    <form onSubmit={save} className="space-y-3">
      <h1 className="text-center text-3xl">{t("password.title")}</h1>
      <p className="pb-5 text-center text-muted">{t("password.sub", { email: user.email ?? "" })}</p>
      {/* For password managers, which save the new password under this address. */}
      <input type="email" autoComplete="username" value={user.email ?? ""} readOnly hidden />
      <input
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
        placeholder={t("password.new")}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full rounded-xl border-[1.5px] border-border-strong bg-bg px-4 py-3 outline-none focus:border-accent"
      />
      {error && <p className="text-sm font-bold text-bad">{error}</p>}
      <button type="submit" disabled={busy} className="btn w-full">
        {busy ? "…" : t("password.save")}
      </button>
    </form>
  );
}
