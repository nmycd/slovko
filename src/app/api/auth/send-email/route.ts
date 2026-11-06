import { confirmLink, emailLocale, isSupportedAction, renderAuthEmail, type HookEmailData } from "@/lib/email/auth-email";
import { verifyStandardWebhook } from "@/lib/email/standard-webhook";
import { authEmailFrom, sendEmail } from "@/lib/resend";

// POST /api/auth/send-email: Supabase's Send Email hook (Authentication → Hooks).
// While the hook is on, Supabase sends no sign-in email itself: it calls this,
// signed with SEND_EMAIL_HOOK_SECRET, and we send the email through Resend from
// AUTH_EMAIL_FROM, in the learner's language (lib/email/auth-email.ts).
// A failure answers with an error, which Supabase shows to the learner signing up.
// SEND_EMAIL_HOOK_SECRET may hold two secrets separated by a space, so that two
// Supabase projects' hooks both work while one replaces the other (MIGRATION.md).

type HookPayload = {
  user: { email: string; user_metadata?: unknown };
  email_data: HookEmailData;
};

export async function POST(request: Request) {
  const secrets = (process.env.SEND_EMAIL_HOOK_SECRET ?? "").split(/\s+/).filter(Boolean);
  if (secrets.length === 0 || !process.env.RESEND_API_KEY) return failure(503, "Email isn't set up on the server");

  const body = await request.text();
  if (!secrets.some((secret) => verifyStandardWebhook(secret, request.headers, body))) {
    return failure(401, "Bad signature");
  }

  const { user, email_data: data } = JSON.parse(body) as HookPayload;
  const type = data.email_action_type;
  if (!isSupportedAction(type)) {
    // Email changes, re-authentication codes and security notices: Slovko offers none of
    // them yet, so this one is refused rather than lost.
    console.error(`Send Email hook: no email for "${type}"`);
    return failure(422, `Slovko doesn't send "${type}" emails`);
  }

  const email = renderAuthEmail({
    type,
    locale: emailLocale(user.user_metadata),
    email: user.email,
    link: confirmLink(data),
  });
  try {
    await sendEmail({ from: authEmailFrom(), to: user.email, ...email });
  } catch (error) {
    console.error("Send Email hook:", error);
    return failure(502, "The email couldn't be sent. Try again in a minute.");
  }
  return Response.json({});
}

// The error shape Supabase passes on to the learner.
function failure(status: number, message: string) {
  return Response.json({ error: { http_code: status, message } }, { status });
}
