import type { ReactNode } from "react";

/** The privacy policy's, the terms' and the refund policy's frame: a title, its date, the text. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <h1 className="text-4xl">{title}</h1>
      <p className="mt-2 text-sm font-semibold text-muted">Updated {updated}</p>
      {children}
    </article>
  );
}

export function LegalSection({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section
      id={id}
      className="mt-10 scroll-mt-24 space-y-3 text-text [&_a]:font-semibold [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2"
    >
      <h2 className="text-2xl">{title}</h2>
      {children}
    </section>
  );
}
