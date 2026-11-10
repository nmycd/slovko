"use client";

import { useState, type InputHTMLAttributes } from "react";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import { useApp } from "@/components/app-provider";

/**
 * A password field with an eye at its end that shows and hides what's typed, the same
 * eye as an exercise's hint (open: show it; crossed out: hide it again).
 */
export function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className">) {
  const { t } = useApp();
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOffIcon : EyeIcon;
  return (
    <div className="relative">
      <input
        {...props}
        type={shown ? "text" : "password"}
        // Shown as text, a phone would otherwise capitalise and correct it.
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className="w-full rounded-xl border-[1.5px] border-border-strong bg-bg py-3 pr-12 pl-4 outline-none focus:border-accent"
      />
      <button
        type="button"
        aria-pressed={shown}
        aria-label={t(shown ? "password.hide" : "password.show")}
        title={t(shown ? "password.hide" : "password.show")}
        // Keeps the keyboard up: the field doesn't lose focus.
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setShown((s) => !s)}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-muted hover:text-accent focus-visible:text-accent"
      >
        <Icon size={20} />
      </button>
    </div>
  );
}
