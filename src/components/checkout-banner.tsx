"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useState } from "react";
import { useApp } from "@/components/app-provider";
import { CloseIcon, MortarboardIcon } from "@/components/icons";
import { courseById, isCourseId } from "@/lib/course/courses";
import type { MessageKey } from "@/lib/i18n";
import { bundleById } from "@/lib/plans";

const MAX_CHECKS = 15; // every 2 s, so ~30 s

/**
 * Shown on a course path when Stripe Checkout redirects back with ?checkout=success:
 * after Premium (on /learn), after one course (on its path, with &course=a2), or after a
 * bundle (on its first course's path, with &bundle=a1-a2).
 */
export function CheckoutBanner() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { ready, user, purchases, refreshProfile, t } = useApp();
  const [checks, setChecks] = useState(0);
  const visible = params.get("checkout") === "success";
  const courseParam = params.get("course");
  const course = courseParam && isCourseId(courseParam) ? courseById(courseParam) : null;
  const bundle = bundleById(params.get("bundle") ?? "");
  const bought = bundle ? bundle.courses : course ? [course.id] : [];
  // What was paid for, not the tester phase's Premium, which every tester has already.
  const granted = purchases.premium || (bought.length > 0 && bought.every((id) => purchases.courses.includes(id)));

  const recheck = useEffectEvent(async () => {
    await refreshProfile();
    setChecks((n) => n + 1);
  });

  // The webhook that grants Premium or the course can land a moment after the redirect,
  // so re-read the profile until it does.
  useEffect(() => {
    if (!visible || !user || granted || checks >= MAX_CHECKS) return;
    const id = setTimeout(() => void recheck(), 2000);
    return () => clearTimeout(id);
  }, [visible, user, granted, checks]);

  if (!visible || !ready) return null;

  const status = granted ? "done" : checks >= MAX_CHECKS ? "slow" : "pending";
  // The banner's lines for a bundle, one course, or Premium.
  const text: Record<"title" | typeof status, MessageKey> & { vars?: Record<string, string> } = bundle
    ? {
        title: "checkout.bundle.done.title",
        done: "checkout.bundle.done.body",
        pending: "checkout.bundle.pending",
        slow: "checkout.bundle.slow",
        vars: { levels: bundle.courses.map((id) => courseById(id).level).join(" + ") },
      }
    : course
      ? {
          title: "checkout.course.done.title",
          done: "checkout.course.done.body",
          pending: "checkout.course.pending",
          slow: "checkout.course.slow",
          vars: { level: course.level },
        }
      : { title: "checkout.done.title", done: "checkout.done.body", pending: "checkout.pending", slow: "checkout.slow" };
  return (
    <div className="mx-auto max-w-5xl px-4 pt-6">
      <div
        role="status"
        className="animate-pop flex items-start gap-4 rounded-2xl border border-ok bg-ok-soft p-5 text-ok-dark"
      >
        <MortarboardIcon size={32} className="shrink-0 text-gold" />
        <div className="flex-1">
          <p className="text-lg font-semibold">
            {status === "done" ? t(text.title, text.vars) : t("checkout.received")}
          </p>
          <p className="font-semibold">{t(text[status], text.vars)}</p>
        </div>
        <button
          type="button"
          aria-label={t("common.dismiss")}
          onClick={() => router.replace(pathname, { scroll: false })}
          className="shrink-0 opacity-70 hover:opacity-100"
        >
          <CloseIcon size={22} />
        </button>
      </div>
    </div>
  );
}
