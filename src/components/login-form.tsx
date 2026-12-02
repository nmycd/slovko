"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useApp } from "@/components/app-provider";
import { AppleIcon } from "@/components/icons";
import { LanguageCards, LanguageSelect } from "@/components/language-picker";
import { Logo } from "@/components/logo";
import { PasswordInput } from "@/components/password-input";
import { guestDevice } from "@/lib/account";
import { authErrorKey, recentEmailWait } from "@/lib/auth-errors";
import { nativeProviders, signInNatively, type NativeProvider } from "@/lib/native-sign-in";
import { isApp } from "@/lib/platform";
import { GUEST_PROGRESS_KEY, carriedProgress } from "@/lib/progress-store";
import { safeNext } from "@/lib/redirect";
import { getSupabaseBrowser } from "@/lib/supabase/client";

const noopSubscribe = () => () => {};
const NONE: NativeProvider[] = [];

export function LoginForm() {
  const supabase = getSupabaseBrowser();
  const params = useSearchParams();
  const { ready, user, progress, locale, setLocale, t } = useApp();
  // Where to go after signing in, e.g. the lesson that sent us here.
  const next = safeNext(params.get("next"));
  const fromLesson = next.startsWith("/lesson/");
  // Signed in, on with a full page load rather than the router's: pages it fetched ahead while
  // signed out (the logo's /learn, a lesson's link) still hold "sign in first", and would
  // bring the learner straight back here (in the app, to "You're signed in" and no way on).
  const goOn = () => window.location.assign(next);
  // "reset": a forgotten password, asked for by email (the link leads to /account/password).
  const [mode, setMode] = useState<"signin" | "signup" | "reset">(() => {
    const asked = params.get("mode");
    return asked === "signup" || asked === "reset" ? asked : "signin";
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  // "taken": a sign-up for an email that already has an account (offers to sign in instead);
  // "unconfirmed": a sign-in before confirming the email (offers to send the link again).
  const [message, setMessage] = useState<{ kind: "error" | "info" | "taken" | "unconfirmed"; text: string } | null>(
    params.get("error")
      ? {
          kind: "error",
          text: t(
            params.get("error") === "link"
              ? "login.linkUsed"
              : params.get("error") === "google"
                ? "login.nativeFailed"
                : "login.linkError",
          ),
        }
      : null,
  );
  // Once a confirmation email is on its way, the form gives way to "check your email", with
  // a way to send it again once Supabase allows (one email a minute per address). Pressing
  // "Create account" again only met that limit, in English.
  // `left`: seconds until it can be sent again.
  const [sent, setSent] = useState<{ email: string; left: number; resent: boolean } | null>(null);
  const counting = sent !== null && sent.left > 0;
  useEffect(() => {
    if (!counting) return;
    const tick = setInterval(() => setSent((s) => (s && s.left > 0 ? { ...s, left: s.left - 1 } : s)), 1000);
    return () => clearInterval(tick);
  }, [counting]);
  // In the app, Google refuses its web sign-in (web views), so only the phone's own
  // sign-in is offered there (MOBILE.md, "Sign-in"); a shell without it offers email only.
  const inApp = useSyncExternalStore(noopSubscribe, isApp, () => false);
  const native = useSyncExternalStore(noopSubscribe, nativeProviders, () => NONE);
  // Lessons finished without an account (A1's unit 1) go into the account signed up or in to
  // (components/app-provider): a sign-up also carries them in its metadata, for a
  // confirmation link opened in another browser.
  const carried = ready && guestDevice() ? carriedProgress(progress) : null;

  if (!supabase) {
    return (
      <div className="card p-6 text-center">
        <h1 className="text-2xl">{t("login.notConfigured.title")}</h1>
        <p className="mt-2 text-muted">{t("login.notConfigured.body")}</p>
      </div>
    );
  }

  if (user) {
    return (
      <div className="card p-6 text-center">
        <h1 className="text-2xl">{t("login.signedIn")}</h1>
        <p className="mt-2 text-muted">{user.email}</p>
        <button type="button" onClick={goOn} className="btn mt-6 w-full">
          {t("login.continue")}
        </button>
      </div>
    );
  }

  const redirectTo = () =>
    `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage(null);
    if (mode === "reset") {
      // Supabase answers the same whether or not the address has an account.
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/account/password")}`,
      });
      setBusy(false);
      setMessage(error ? { kind: "error", text: t(authErrorKey(error)) } : { kind: "info", text: t("login.reset.sent", { email }) });
      return;
    }
    const { data, error } =
      mode === "signin"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            // The sign-up trigger copies the language into the new profile; the guest's
            // progress waits in the metadata for the account's first sign-in (app-provider).
            options: {
              emailRedirectTo: redirectTo(),
              data: { native_language: locale, ...(carried && { [GUEST_PROGRESS_KEY]: carried }) },
            },
          });
    setBusy(false);
    // The account exists and its email went out moments ago: that email is the way on.
    const wait = mode === "signup" && error ? recentEmailWait(error) : null;
    if (wait !== null) {
      showSent(email, wait, false);
    } else if (error) {
      setMessage({ kind: error.code === "email_not_confirmed" ? "unconfirmed" : "error", text: t(authErrorKey(error)) });
    } else if (mode === "signup" && data.user?.identities?.length === 0) {
      // Supabase answers a sign-up for an email that already has an account with a stand-in
      // user (no identities, no error, no email sent), so as not to reveal who's registered.
      // A learning app gains more from saying so than it risks.
      setMessage({ kind: "taken", text: t("login.emailTaken") });
    } else if (mode === "signup" && !data.session) {
      showSent(email, 60, false);
    } else {
      goOn();
    }
  }

  function showSent(address: string, seconds: number, resent: boolean) {
    setMessage(null);
    setSent({ email: address, left: seconds, resent });
  }

  // The confirmation email again, from "check your email" or a sign-in before confirming.
  async function sendAgain(address: string) {
    if (!supabase) return;
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.resend({ type: "signup", email: address, options: { emailRedirectTo: redirectTo() } });
    setBusy(false);
    const wait = error ? recentEmailWait(error) : null;
    if (wait !== null) showSent(address, wait, false);
    else if (error) setMessage({ kind: "error", text: t(authErrorKey(error)) });
    else showSent(address, 60, true);
  }

  // On the web, Apple signs in through Supabase's redirect; Google's button links to auth/google.
  async function webSignIn(provider: "apple") {
    await supabase?.auth.signInWithOAuth({ provider, options: { redirectTo: redirectTo() } });
  }

  async function signInWith(provider: NativeProvider) {
    if (!supabase) return;
    setBusy(true);
    setMessage(null);
    try {
      if (await signInNatively(supabase, provider)) goOn();
    } catch (error) {
      console.error(error);
      setMessage({ kind: "error", text: t("login.nativeFailed") });
    }
    setBusy(false);
  }

  if (sent) {
    const { left } = sent;
    return (
      <div>
        {inApp && (
          <div className="mb-10 flex justify-center">
            <Logo href="/learn" />
          </div>
        )}
        <div className="card p-6 text-center">
          <h1 className="text-2xl">{t("login.sent.title")}</h1>
          <p className="mt-2 text-muted">{t("login.sent.body", { email: sent.email })}</p>
          {sent.resent && <p className="mt-3 text-sm font-bold text-ok-dark">{t("login.sent.resent")}</p>}
          {message && <p className="mt-3 text-sm font-bold text-bad">{message.text}</p>}
          <button
            type="button"
            disabled={busy || left > 0}
            onClick={() => void sendAgain(sent.email)}
            className="btn btn-ghost mt-6 w-full"
          >
            {left > 0 ? t("login.sent.againIn", { seconds: left }) : t("login.sent.again")}
          </button>
          <button
            type="button"
            onClick={() => {
              setSent(null);
              setMessage(null);
            }}
            className="mt-4 text-sm font-semibold text-brand"
          >
            {t("login.sent.change")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* The app shows sign-in without the site's header and footer (lib/app-screens). */}
      {inApp && (
        <div className="mb-10 flex justify-center">
          <Logo href="/learn" />
        </div>
      )}
      <h1 className="text-center text-3xl">
        {t(
          mode === "reset"
            ? "login.reset.title"
            : mode === "signup"
              ? "login.title.signUp"
              : fromLesson
                ? "login.title.fromLesson"
                : "login.title.signIn",
        )}
      </h1>
      <p className="mt-2 text-center text-muted">
        {t(mode === "reset" ? "login.reset.sub" : mode === "signin" ? "login.sub.signIn" : "login.sub.signUp")}
      </p>
      {mode !== "reset" && carried && Object.keys(carried.completed).length > 0 && (
        <p className="mt-3 rounded-xl bg-ok-soft px-4 py-2 text-center text-sm font-semibold text-ok-dark">
          {t("login.keepsProgress")}
        </p>
      )}

      <form onSubmit={submit} className="mt-8 space-y-3">
        {mode === "signup" && (
          <fieldset className="mb-5 space-y-2">
            <legend className="mb-2 font-semibold">{t("login.language")}</legend>
            <LanguageCards value={locale} onChange={setLocale} />
            <p className="text-sm text-muted">{t("login.languageHint")}</p>
          </fieldset>
        )}
        <input
          type="email"
          required
          autoComplete="email"
          placeholder={t("login.email")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border-[1.5px] border-border-strong bg-bg px-4 py-3 outline-none focus:border-accent"
        />
        {mode !== "reset" && (
          <PasswordInput
            required
            minLength={8}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            placeholder={t("login.password")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        )}
        {mode === "signin" && (
          <div className="text-right">
            <button
              type="button"
              onClick={() => {
                setMode("reset");
                setMessage(null);
              }}
              className="text-sm font-semibold text-brand underline-offset-2 hover:underline"
            >
              {t("login.forgot")}
            </button>
          </div>
        )}
        {message && (
          <p className={`text-sm font-bold ${message.kind === "info" ? "text-ok-dark" : "text-bad"}`}>
            {message.text}
            {message.kind === "unconfirmed" && (
              <>
                {" "}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void sendAgain(email)}
                  className="font-semibold text-brand underline-offset-2 hover:underline"
                >
                  {t("auth.error.sendAgain")}
                </button>
              </>
            )}
            {message.kind === "taken" && (
              <>
                {" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setMessage(null);
                  }}
                  className="font-semibold text-brand underline-offset-2 hover:underline"
                >
                  {t("login.toSignIn")}
                </button>
              </>
            )}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn w-full">
          {busy ? "…" : t(mode === "reset" ? "login.reset.send" : mode === "signin" ? "login.signIn" : "login.createAccount")}
        </button>
      </form>

      {mode !== "reset" && (!inApp || native.length > 0) && (
        <div className="my-6 flex items-center gap-3 text-sm font-bold text-muted">
          <span className="h-0.5 flex-1 bg-border" /> {t("login.or")} <span className="h-0.5 flex-1 bg-border" />
        </div>
      )}
      {mode === "reset" ? null : inApp ? (
        <div className="space-y-3">
          {native.map((provider) => (
            <button
              key={provider}
              type="button"
              disabled={busy}
              onClick={() => void signInWith(provider)}
              className={`btn w-full ${provider === "apple" ? "btn-apple" : "btn-ghost"}`}
            >
              {provider === "apple" && <AppleIcon size={18} />}
              {t(provider === "apple" ? "login.apple" : "login.google")}
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <button type="button" onClick={() => void webSignIn("apple")} className="btn btn-apple w-full">
            <AppleIcon size={18} />
            {t("login.apple")}
          </button>
          {/* Through slovko.eu's own redirect, so Google's screen names this site (auth/google). */}
          <a href={`/auth/google?next=${encodeURIComponent(next)}`} className="btn btn-ghost w-full">
            {t("login.google")}
          </a>
        </div>
      )}

      <p className="mt-8 text-center text-muted">
        {mode === "reset" ? (
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setMessage(null);
            }}
            className="font-semibold text-brand"
          >
            {t("login.reset.back")}
          </button>
        ) : (
          <>
            {t(mode === "signin" ? "login.newHere" : "login.haveAccount")}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setMessage(null);
              }}
              className="font-semibold text-brand"
            >
              {t(mode === "signin" ? "login.toSignUp" : "login.toSignIn")}
            </button>
          </>
        )}
      </p>
      {/* In the app, what the site's footer has: the language and the privacy policy. */}
      {inApp && (
        <>
          <label className="mt-10 flex items-center justify-center gap-2 text-sm text-muted">
            <span>{t("footer.language")}</span>
            <LanguageSelect small />
          </label>
          <Link href="/privacy" className="mt-4 block text-center text-sm font-semibold text-brand hover:underline">
            {t("footer.privacy")}
          </Link>
        </>
      )}
    </div>
  );
}
