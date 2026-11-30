"use client";

import Link from "next/link";
import { useApp } from "@/components/app-provider";
import { LanguageSelect } from "@/components/language-picker";
import { useInApp } from "@/lib/app-screens";
import { SELLER } from "@/lib/seller";

export function SiteFooter() {
  const { t } = useApp();
  // The app has none: Profile has the language and the contact link.
  if (useInApp()) return null;
  return (
    <footer className="border-t-2 border-border">
      {/* Copyright, contact, privacy and terms links, language picker: left, centre and right on wider screens. */}
      <div className="mx-auto grid max-w-5xl items-center gap-3 px-4 py-6 text-sm text-muted sm:grid-cols-3">
        <span className="font-bold">© 2026 Slovko</span>
        <span className="flex flex-wrap gap-x-4 gap-y-1 font-semibold text-brand sm:justify-self-center">
          <Link href="/contact" className="hover:underline">
            {t("footer.contact")}
          </Link>
          <Link href="/privacy" className="hover:underline">
            {t("footer.privacy")}
          </Link>
          {/* The terms exist once the seller's details do (lib/seller). */}
          {SELLER && (
            <Link href="/terms" className="hover:underline">
              {t("footer.terms")}
            </Link>
          )}
        </span>
        <label className="flex items-center gap-2 sm:justify-self-end">
          <span>{t("footer.language")}</span>
          <LanguageSelect small />
        </label>
      </div>
    </footer>
  );
}
