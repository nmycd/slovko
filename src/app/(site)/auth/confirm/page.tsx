import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmEmail } from "@/components/confirm-email";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

// Where the links in Slovko's sign-in emails lead (lib/email/auth-email.ts). Opening it
// spends nothing: the token is used only when the learner taps the button
// (./verify), since mail filters open every link in an email to check it.
export default function ConfirmPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-14">
      {/* ConfirmEmail reads the token from the URL, which is request-time data. */}
      <Suspense>
        <ConfirmEmail />
      </Suspense>
    </div>
  );
}
