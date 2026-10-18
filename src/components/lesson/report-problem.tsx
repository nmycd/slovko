"use client";

// "Report a problem" with an exercise (lessons, word review, practice): a reason and
// an optional note, stored with the exercise's id (lib/analytics, problem_reports).
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "@/components/app-provider";
import { FlagIcon } from "@/components/icons";
import type { ProblemReason } from "@/lib/analytics";
import type { MessageKey } from "@/lib/i18n";

const reasons: { reason: ProblemReason; label: MessageKey }[] = [
  { reason: "wrong_answer", label: "report.wrongAnswer" },
  { reason: "bad_audio", label: "report.badAudio" },
  { reason: "confusing", label: "report.confusing" },
  { reason: "other", label: "report.other" },
];

/** The flag that opens the report, in an exercise's footer. */
export function ReportButton({ onClick, className = "" }: { onClick: () => void; className?: string }) {
  const { t } = useApp();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t("report.open")}
      title={t("report.open")}
      className={`grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-surface hover:text-text ${className}`}
    >
      <FlagIcon size={20} />
    </button>
  );
}

/**
 * The report, over the exercise, which keeps its place. While it's open every key is its
 * own: the exercise's Enter and number keys would otherwise answer behind it. In the page
 * body, like the rule card: the footer it opens from moves in with a transform.
 */
export function ReportDialog({
  onSend,
  onClose,
}: {
  onSend: (reason: ProblemReason, note: string) => void;
  onClose: () => void;
}) {
  const { t } = useApp();
  const [reason, setReason] = useState<ProblemReason | null>(null);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      e.stopImmediatePropagation();
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [onClose]);

  useEffect(() => box.current?.querySelector("button")?.focus(), [sent]);

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-text/30 p-4" onClick={onClose}>
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-title"
        className="card w-full max-w-md p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {sent ? (
          <div className="space-y-5 text-center">
            <p id="report-title" className="text-lg font-semibold">
              {t("report.thanks")}
            </p>
            <button type="button" onClick={onClose} className="btn btn-ok w-full">
              {t("report.close")}
            </button>
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!reason) return;
              onSend(reason, note);
              setSent(true);
            }}
          >
            <h2 id="report-title" className="flex items-center gap-2 text-xl">
              <FlagIcon size={20} className="shrink-0 text-muted" />
              {t("report.title")}
            </h2>
            <div role="radiogroup" aria-labelledby="report-title" className="grid gap-2">
              {reasons.map(({ reason: value, label }) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={reason === value}
                  data-state={reason === value ? "selected" : undefined}
                  onClick={() => setReason(value)}
                  className="tile min-h-12 px-4 py-2 text-left"
                >
                  {t(label)}
                </button>
              ))}
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder={t("report.note")}
              className="w-full rounded-lg border-[1.5px] border-border-strong bg-bg px-3 py-2 outline-none focus:border-accent"
            />
            <div className="flex gap-3">
              <button type="button" onClick={onClose} className="btn btn-ghost flex-1">
                {t("report.cancel")}
              </button>
              <button type="submit" disabled={!reason} className="btn btn-ok flex-1">
                {t("report.send")}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
