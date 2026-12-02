"use client";

// Whose progress and review cards this device holds.
//
// Lesson progress and review cards live on the device and are merged with the account at
// sign-in (components/app-provider), so one account's data can end up where it doesn't
// belong in two ways:
//
// - Sign-in loads the account over the network. If the learner signs out before an answer
//   arrives, the answer mustn't be written: it would sit on the signed-out device and merge
//   into the next account to sign in there. So `inAccount` is asked after every wait.
// - A session can end without this device hearing a sign-out (it ended elsewhere, or
//   another sign-in replaced it), leaving the account's data behind. So the account is also
//   noted on the device, and `enterAccount` says when a different one signs in over it: the
//   caller drops what's there first.
//
// A guest's progress has no account noted, and follows them into the account they sign in to.

const STORAGE_KEY = "slovko:account";

/** The account signed in, in this tab; null when signed out. */
let current: string | null = null;

/** Whether `userId` is still the account signed in. */
export const inAccount = (userId: string): boolean => current === userId;

/**
 * A sign-in, or a session found as the page loads. True when the device still holds
 * another account's data, which the caller drops before this account's is merged in.
 */
export function enterAccount(userId: string): boolean {
  const before = current ?? noted();
  current = userId;
  try {
    localStorage.setItem(STORAGE_KEY, userId);
  } catch {}
  return before !== null && before !== userId;
}

/** A sign-out: the device is nobody's (the caller clears it). */
export function leaveAccount() {
  current = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

/**
 * Whether the device's progress is a guest's own: nobody signed in, and no account noted
 * from an earlier visit (whose data it would then be, left by a session that ended unheard).
 */
export const guestDevice = (): boolean => current === null && noted() === null;

/** The account noted on the device by an earlier visit, if any. */
function noted(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // private mode
  }
}
