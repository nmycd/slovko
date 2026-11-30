// Email through Resend's REST API, server only: the sign-in emails Supabase asks
// for (api/auth/send-email), the email after a website purchase (api/stripe/webhook),
// and a note for each contact message. Without RESEND_API_KEY, contact messages are only
// stored in Supabase (contact_messages).

const API = "https://api.resend.com/emails";

// Contact messages go to Slovko's own address, which Porkbun forwards to the owner's
// inbox (DEBT.md, "Sign-up emails"), from an address on the domain verified in Resend.
const CONTACT_TO = "hello@slovko.eu";
const CONTACT_FROM = "Slovko contact form <hello@slovko.eu>";

export function isContactEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

type ContactMessage = { name: string; email: string; message: string; locale: string | null; userId: string | null };

/**
 * Emails a contact message to CONTACT_TO_EMAIL (default hello@slovko.eu), with reply-to set
 * to the sender, so answering it in the inbox answers them.
 */
export async function sendContactEmail(msg: ContactMessage): Promise<void> {
  await sendEmail({
    from: process.env.CONTACT_FROM_EMAIL || CONTACT_FROM,
    to: process.env.CONTACT_TO_EMAIL || CONTACT_TO,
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
  /** Resend sends one email per key within a day: a webhook delivered twice emails once. */
  idempotencyKey?: string;
}): Promise<void> {
  const { idempotencyKey, ...fields } = email;
  // Supabase gives its hook five seconds: Resend gets four of them, retries included.
  const deadline = Date.now() + 4000;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(API, {
      method: "POST",
      headers: {
        authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "content-type": "application/json",
        ...(idempotencyKey && { "idempotency-key": idempotencyKey }),
      },
      body: JSON.stringify({ ...fields, to: [fields.to] }),
      signal: AbortSignal.timeout(Math.max(deadline - Date.now(), 1)),
    });
    if (res.ok) return;
    const body = await res.text();
    // More than 10 sends in one second across the team (Resend's rate limit): wait for the
    // next second and try once more. The quota errors are 429s too (daily_quota_exceeded,
    // monthly_quota_exceeded), but waiting doesn't help those.
    const wait = 1000 * Math.min(Number(res.headers.get("retry-after")) || 1, 2);
    if (attempt === 1 && res.status === 429 && body.includes("rate_limit_exceeded") && deadline - Date.now() > wait + 1000) {
      await new Promise((resolve) => setTimeout(resolve, wait));
      continue;
    }
    throw new Error(`Resend ${res.status}: ${body}`);
  }
}
