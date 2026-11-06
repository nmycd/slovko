"use client";

import { useEffect } from "react";
import { useApp } from "@/components/app-provider";
import { SpeakerIcon, TurtleIcon } from "@/components/icons";
import { autoplaySlovak, playSlovak, preloadSlovak } from "@/lib/audio";

export function AudioButton({
  text,
  autoPlay = false,
  size = "md",
  withSlow = false,
}: {
  text: string;
  autoPlay?: boolean;
  size?: "md" | "lg";
  withSlow?: boolean;
}) {
  const { t } = useApp();
  useEffect(() => {
    preloadSlovak(text);
    if (autoPlay) return autoplaySlovak(text);
  }, [text, autoPlay]);

  const big = size === "lg";
  return (
    <span className="inline-flex items-end gap-3">
      <button
        type="button"
        onClick={() => playSlovak(text)}
        aria-label={t("audio.play", { text })}
        className={`btn shrink-0 !p-0 ${big ? "size-28 !rounded-3xl" : "btn-soft size-12"}`}
      >
        <SpeakerIcon size={big ? 52 : 24} />
      </button>
      {withSlow && (
        <button
          type="button"
          onClick={() => playSlovak(text, { slow: true })}
          aria-label={t("audio.slow")}
          className="btn btn-soft shrink-0 !p-0 size-16 !rounded-2xl"
        >
          <TurtleIcon size={30} />
        </button>
      )}
    </span>
  );
}
