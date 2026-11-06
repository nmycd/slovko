// Email through Resend's REST API, server only: the sign-in emails Supabase asks
// for (api/auth/send-email), and an optional note for each contact message.
// Without RESEND_API_KEY and CONTACT_TO_EMAIL, contact messages are only stored in
// Supabase (contact_messages).

const API = "https://api.resend.com/emails";

// onboarding@resend.dev works without a verified domain, but Resend then only
// delivers to the address the Resend account was created with.
const DEFAULT_FROM = "Slovko <onboarding@resend.dev>";

export function isContactEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL);
}

type ContactMessage = { name: string; email: string; message: string; locale: string | null; userId: string | null };

/** Emails a contact message to CONTACT_TO_EMAIL, with reply-to set to the sender. */
export async function sendContactEmail(msg: ContactMessage): Promise<void> {
  await sendEmail({
    from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
    to: process.env.CONTACT_TO_EMAIL!,
    reply_to: msg.email,
    subject: `Slovko contact: ${msg.name}`,
    text: [
      msg.message,
      "",
      "—",
      `From: ${msg.name} <${msg.email}>`,
      `Language: ${msg.locale ?? "unknown"}`,
      `Account: ${msg.userId ?? "not signed in"}`,
    ].join("\n"),
  });
}

/** The sender of the sign-in emails: an address on the domain verified in Resend. */
export const authEmailFrom = () => process.env.AUTH_EMAIL_FROM || "Slovko <hello@slovko.eu>";

export async function sendEmail(email: {
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
  reply_to?: string;
}): Promise<void> {
  const res = await fetch(API, {
    method: "POST",
    headers: {
      authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ ...email, to: [email.to] }),
    // Supabase gives its hook five seconds.
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}
