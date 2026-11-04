// A tap of the phone on each graded answer, in the app (MOBILE.md, "Haptics"): iOS's
// success and error patterns. Nothing in a browser, nor in a shell without the plugin.

import { nativePlugin } from "@/lib/platform";

type Haptics = { notification(options: { type: "SUCCESS" | "WARNING" | "ERROR" }): Promise<void> };

/** A success or an error tap for a graded answer. */
export function answerHaptic(correct: boolean) {
  void nativePlugin<Haptics>("Haptics")
    ?.notification({ type: correct ? "SUCCESS" : "ERROR" })
    .catch(() => {});
}
