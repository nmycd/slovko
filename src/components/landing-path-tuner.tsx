"use client";

import { useState } from "react";
import { defaultView, type PathView } from "@/components/landing-path";

// A temporary tool for the owner to find the backdrop path's angle by eye: on the landing
// page with `?tune` in the address, sliders move the path live, and a line of numbers
// can be copied back. Dev tools aren't translated.

const sliders: { key: keyof PathView; label: string; min: number; max: number; step: number }[] = [
  { key: "tilt", label: "Lean back", min: 0, max: 85, step: 1 },
  { key: "turn", label: "Turn", min: -90, max: 135, step: 1 },
  { key: "twist", label: "Twist", min: -70, max: 70, step: 1 },
  { key: "size", label: "Size", min: 0.4, max: 2.5, step: 0.05 },
  { key: "across", label: "Start, across", min: -1400, max: 400, step: 5 },
  { key: "height", label: "Start, down", min: -20, max: 120, step: 1 },
  { key: "depth", label: "Camera distance", min: 300, max: 4000, step: 50 },
  { key: "cameraX", label: "Camera, across", min: -50, max: 150, step: 1 },
  { key: "cameraY", label: "Camera, up/down", min: -50, max: 150, step: 1 },
  { key: "opacity", label: "Strength", min: 0.1, max: 1, step: 0.05 },
];

/** The view as one line to paste back: "tilt 58, turn 54, …". */
const line = (view: PathView) => sliders.map(({ key }) => `${key} ${view[key]}`).join(", ");

export function PathTuner({ view, onChange }: { view: PathView; onChange: (view: PathView) => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="card fixed right-4 bottom-4 z-50 hidden w-96 space-y-2 p-4 text-sm shadow-[0_12px_32px_rgba(31,30,27,0.15)] md:block">
      <p className="font-semibold">Path angle</p>
      {sliders.map(({ key, label, min, max, step }) => (
        <label key={key} className="grid grid-cols-[8rem_minmax(0,1fr)_3.5rem] items-center gap-2">
          <span className="text-muted">{label}</span>
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={view[key]}
            onChange={(e) => onChange({ ...view, [key]: Number(e.target.value) })}
            className="w-full min-w-0 accent-[var(--brand)]"
          />
          <span className="text-right font-mono text-xs">{view[key]}</span>
        </label>
      ))}
      <p className="rounded-lg bg-surface p-2 font-mono text-xs break-words">{line(view)}</p>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn btn-soft min-h-0 flex-1 py-1.5 text-sm"
          onClick={() => {
            void navigator.clipboard?.writeText(line(view)).then(() => setCopied(true));
          }}
        >
          {copied ? "Copied" : "Copy numbers"}
        </button>
        <button type="button" className="btn btn-ghost min-h-0 py-1.5 text-sm" onClick={() => onChange(defaultView)}>
          Reset
        </button>
      </div>
    </div>
  );
}
