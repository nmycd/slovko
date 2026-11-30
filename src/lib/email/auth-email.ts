import { authEmailCopy, type AuthEmailKind } from "@/lib/email/auth-email-copy";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/locales";

// The sign-in emails Supabase asks us to send through its Send Email hook
// (api/auth/send-email): Slovko's colours, the learner's language, and a link
// back to this site's /auth/confirm rather than to Supabase's own address.
// Email clients ignore stylesheets and web fonts, so everything is inline,
// laid out in tables, in Georgia and the system's sans-serif.

/** What Supabase sends as `email_data` (only the fields used here). */
export type HookEmailData = {
  token_hash: string;
  redirect_to: string;
  email_action_type: string;
  site_url: string;
};

/** Supabase's action types we write emails for, and which copy each uses. */
const KINDS: Partial<Record<string, AuthEmailKind>> = {
  signup: "confirm",
  invite: "signIn",
  magiclink: "signIn",
  email: "signIn",
  recovery: "reset",
};

export function isSupportedAction(type: string): boolean {
  return KINDS[type] !== undefined;
}

/** The learner's language, as they picked it at sign-up (copied into user_metadata). */
export function emailLocale(userMetadata: unknown): Locale {
  const picked = (userMetadata as { native_language?: unknown } | null)?.native_language;
  return isLocale(picked) ? picked : defaultLocale;
}

/**
 * The link in the email: this site's /auth/confirm. Its button verifies the token and signs
 * the learner in (in whichever browser opens it), then continues where sign-up meant to.
 */
export function confirmLink(data: HookEmailData): string {
  let origin = data.site_url;
  let next = "";
  try {
    // Supabase has already checked redirect_to against the allowed addresses.
    const redirect = new URL(data.redirect_to || data.site_url);
    origin = redirect.origin;
    next =
      redirect.pathname === "/auth/callback"
        ? (redirect.searchParams.get("next") ?? "")
        : redirect.pathname === "/"
          ? ""
          : redirect.pathname + redirect.search;
  } catch {
    // A malformed redirect: the site's own address, and /learn after.
  }
  const url = new URL("/auth/confirm", origin);
  url.searchParams.set("token_hash", data.token_hash);
  url.searchParams.set("type", data.email_action_type);
  if (next) url.searchParams.set("next", next);
  return url.toString();
}

export type RenderedEmail = { subject: string; html: string; text: string };

export function renderAuthEmail(opts: {
  type: string;
  locale: Locale;
  email: string;
  link: string;
}): RenderedEmail {
  const kind = KINDS[opts.type] ?? "signIn";
  const words = authEmailCopy[opts.locale];
  const copy = words[kind];
  const site = new URL(opts.link).origin;
  const siteName = new URL(site).host;
  const body = copy.body.replace("{email}", opts.email);

  const text = [
    "Ahoj!",
    "",
    copy.heading,
    "",
    body,
    "",
    `${copy.button}: ${opts.link}`,
    "",
    words.once,
    copy.ignore,
    "",
    "—",
    `Slovko · ${words.tagline}`,
    site,
  ].join("\n");

  return { subject: copy.subject, text, html: html({ ...opts, copy, words, site, siteName }) };
}

/** Slovko's colours, inline: email clients ignore stylesheets. */
export const C = {
  page: "#f0eee6",
  card: "#fbf8f1",
  border: "#e3e0d5",
  text: "#1f1e1b",
  muted: "#6b6a63",
  brand: "#3e5a3e",
  accent: "#5e7d5b",
  lichen: "#b5bd68",
};
export const SERIF = "Georgia, 'Times New Roman', serif";
export const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function html(o: {
  locale: Locale;
  email: string;
  link: string;
  copy: (typeof authEmailCopy)[Locale]["confirm"];
  words: (typeof authEmailCopy)[Locale];
  site: string;
  siteName: string;
}): string {
  const link = esc(o.link);
  // The address stands out in the body; everything else is escaped as text.
  const body = esc(o.copy.body).replace(
    esc("{email}"),
    `<strong style="color:${C.text};font-weight:600;">${esc(o.email)}</strong>`,
  );
  return `<!doctype html>
<html lang="${o.locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(o.copy.subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.page};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(o.copy.preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;">
<tr><td style="padding:0 4px 20px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="36" height="36" align="center" valign="middle" style="width:36px;height:36px;border-radius:18px;background:${C.lichen};color:${C.brand};font-family:${SERIF};font-size:18px;line-height:36px;">S</td>
<td style="padding-left:8px;font-family:${SERIF};font-size:24px;line-height:36px;color:${C.brand};letter-spacing:-0.3px;">slovko</td>
</tr></table>
</td></tr>
<tr><td style="background:${C.card};border:1px solid ${C.border};border-radius:16px;padding:32px 28px;">
<p style="margin:0 0 8px;font-family:${SANS};font-size:14px;font-weight:600;color:${C.accent};">Ahoj!</p>
<h1 style="margin:0 0 16px;font-family:${SERIF};font-size:26px;line-height:1.25;font-weight:500;color:${C.brand};">${esc(o.copy.heading)}</h1>
<p style="margin:0 0 28px;font-family:${SANS};font-size:16px;line-height:1.55;color:${C.text};">${body}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td align="center" bgcolor="${C.brand}" style="border-radius:12px;background:${C.brand};">
<a href="${link}" style="display:inline-block;padding:14px 28px;font-family:${SANS};font-size:16px;font-weight:600;line-height:20px;color:${C.card};text-decoration:none;border-radius:12px;">${esc(o.copy.button)}</a>
</td></tr></table>
<p style="margin:20px 0 0;font-family:${SANS};font-size:14px;line-height:1.5;color:${C.muted};">${esc(o.words.once)}</p>
<p style="margin:24px 0 0;padding-top:20px;border-top:1px solid ${C.border};font-family:${SANS};font-size:13px;line-height:1.5;color:${C.muted};">${esc(o.words.fallback)}<br><a href="${link}" style="color:${C.brand};word-break:break-all;">${link}</a></p>
</td></tr>
<tr><td style="padding:20px 4px 0;font-family:${SANS};font-size:13px;line-height:1.5;color:${C.muted};">
<p style="margin:0 0 12px;">${esc(o.copy.ignore)}</p>
<p style="margin:0;">Slovko · ${esc(o.words.tagline)}<br><a href="${esc(o.site)}" style="color:${C.brand};text-decoration:none;">${esc(o.siteName)}</a></p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
