"use client";

// Speaking exercises send the learner's recording to ElevenLabs, which turns it into text
// (/api/stt). Apple asks apps to say so and get a yes before personal data goes to a third
// party, AI services among them (guideline 5.1.2(i)), and the site asks the same way: once
// per device, before the first recording leaves it (SpeakView). The privacy policy says the rest.
import { useSyncExternalStore } from "react";
import { createStore } from "@/lib/store";

const KEY = "slovko:speech-consent";

const consentStore = createStore<boolean>(
  false,
  () => {
    try {
      return localStorage.getItem(KEY) === "1";
    } catch {
      return false;
    }
  },
  (allowed) => {
    try {
      if (allowed) localStorage.setItem(KEY, "1");
    } catch {}
  },
);

/** Whether the learner has allowed recordings to go to ElevenLabs on this device: false while server-rendering. */
export function useSpeechConsent(): boolean {
  return useSyncExternalStore(consentStore.subscribe, consentStore.get, () => false);
}

/** The same, outside React (a press handler that runs right after the yes). */
export const speechAllowed = () => consentStore.get();

/** The learner said yes: recordings may go to ElevenLabs from now on, on this device. */
export function allowSpeech() {
  if (!consentStore.get()) consentStore.set(true);
}
