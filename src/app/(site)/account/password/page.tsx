import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/new-password-form";

export const metadata: Metadata = { title: "New password", robots: { index: false } };

// Where a password-reset email leads once its button has signed the learner in
// (/auth/confirm): sign-in's "Forgot password?" asks for the email.
export default function NewPasswordPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-14">
      <NewPasswordForm />
    </div>
  );
}
