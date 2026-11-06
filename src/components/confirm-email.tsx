"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/app-provider";

// The page an email's link opens (app/(site)/auth/confirm): one button that sends the
// token on to be verified. A mail filter that opens the link to check it doesn't press it.
export function ConfirmEmail() {
  const params = useSearchParams();
  const { t } = useApp();
  const [busy, setBusy] = useState(false);
  const tokenHash = params.get("token_hash");
  const type = params.get("type");
  // A password reset goes on to choosing the new password (/account/password).
  const reset = type === "recovery";

  if (!tokenHash || !type) {
    return (
      <div className="card p-6 text-center">
        <p>{t("login.linkError")}</p>
        <Link href="/login" className="btn mt-6 w-full">
          {t("nav.signIn")}
        </Link>
      </div>
    );
  }

  return (
    <form
      method="post"
      action="/auth/confirm/verify"
      onSubmit={() => setBusy(true)}
      className="card p-6 text-center"
    >
      <h1 className="text-3xl">{t(reset ? "confirm.reset.title" : "confirm.title")}</h1>
      <p className="mt-2 text-muted">{t(reset ? "confirm.reset.body" : "confirm.body")}</p>
      <input type="hidden" name="token_hash" value={tokenHash} />
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="next" value={params.get("next") ?? ""} />
      <button type="submit" disabled={busy} className="btn mt-6 w-full">
        {t(reset ? "confirm.reset.button" : "confirm.button")}
      </button>
    </form>
  );
}
