import type { MessageKey } from "@/lib/i18n";

// Supabase's sign-in errors in the learner's language: its own messages are English only
// ("For security purposes, you can only request this after 41 seconds.").

type AuthErrorLike = { code?: string; message: string };

export function authErrorKey(error: AuthErrorLike): MessageKey {
  switch (error.code) {
    case "invalid_credentials":
      return "auth.error.wrongPassword";
    case "email_not_confirmed":
      return "auth.error.notConfirmed";
    case "over_email_send_rate_limit":
      return recentEmailWait(error) === null ? "auth.error.emailLimit" : "auth.error.emailWait";
    case "over_request_rate_limit":
      return "auth.error.tooMany";
    case "weak_password":
      return "auth.error.weakPassword";
    case "same_password":
      return "auth.error.samePassword";
    case "email_address_invalid":
    case "validation_failed":
      return "auth.error.badEmail";
    case "user_already_exists":
    case "email_exists":
      return "login.emailTaken";
    case "otp_expired":
      return "login.linkError";
    default:
      console.error("Auth error:", error.code, error.message);
      return "common.error";
  }
}

/**
 * Seconds until Supabase sends this address another email, when it sent one moment ago (it
 * allows one a minute per address). Null for any other error, including the project-wide
 * hourly limit, where no email went out.
 */
export function recentEmailWait(error: AuthErrorLike): number | null {
  if (error.code !== "over_email_send_rate_limit") return null;
  const match = /after (\d+) seconds?/.exec(error.message);
  return match ? Number(match[1]) : null;
}
