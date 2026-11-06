// Taps of the phone, in the app (MOBILE.md, "Haptics"): iOS's success and error patterns
// on each graded answer, and its picker tick while sliding along a lesson's exercise bars.
// Nothing in a browser, nor in a shell without the plugin.

import { nativePlugin } from "@/lib/platform";

type Haptics = {
  notification(options: { type: "SUCCESS" | "WARNING" | "ERROR" }): Promise<void>;
  selectionStart(): Promise<void>;
  selectionChanged(): Promise<void>;
  selectionEnd(): Promise<void>;
};

/** A success or an error tap for a graded answer. */
export function answerHaptic(correct: boolean) {
  void nativePlugin<Haptics>("Haptics")
    ?.notification({ type: correct ? "SUCCESS" : "ERROR" })
    .catch(() => {});
}

/** The picker tick for a slide along the exercise bars: "start", a "change" per bar, "end". */
export function selectionHaptic(step: "start" | "change" | "end") {
  const haptics = nativePlugin<Haptics>("Haptics");
  if (!haptics) return;
  const call =
    step === "start" ? haptics.selectionStart() : step === "change" ? haptics.selectionChanged() : haptics.selectionEnd();
  void call.catch(() => {});
}
