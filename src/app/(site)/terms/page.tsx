import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SELLER, sellerLine } from "@/lib/seller";

export const metadata: Metadata = { title: "Terms of use", alternates: { canonical: "/terms" } };

const UPDATED = "30 November 2026";

// The terms for using Slovko and buying it. A draft until SELLER is filled in (lib/seller):
// until then this page is a 404. Have an accountant or lawyer read it before that, and keep it
// in step with how Slovko sells (lib/plans: WEB_SALES, the App Store). English only for now,
// like the privacy policy.
export default function TermsPage() {
  const seller = SELLER;
  if (!seller) notFound();
  return (
    <article className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <h1 className="text-4xl">Terms of use</h1>
      <p className="mt-2 text-sm font-semibold text-muted">Updated {UPDATED}</p>

      <p className="mt-6 text-lg">
        These terms are the agreement between you and Slovko when you use Slovko, on this website or in the Slovko
        app for iPhone, and when you buy Premium or a course. Your data is covered by the{" "}
        <Link href="/privacy" className="font-semibold text-brand underline underline-offset-2">
          privacy policy
        </Link>
        .
      </p>

      <Section title="Who we are">
        <p>Slovko is run by {sellerLine(seller)}.</p>
        <p>Registered in: {seller.register}.</p>
        <p>
          Write to us at <a href={`mailto:${seller.email}`}>{seller.email}</a> or through the{" "}
          <Link href="/contact">contact form</Link>.
        </p>
        <p>Supervisory authority: {seller.supervisor}.</p>
      </Section>

      <Section title="Your account">
        <p>
          You need an account for lessons. Keep your sign-in to yourself: an account is for one person. Slovko
          isn&apos;t meant for children under 13. If you&apos;re under 18, ask a parent or guardian before you buy
          anything. You can delete your account at any time in your Profile.
        </p>
      </Section>

      <Section title="What's free and what you can buy">
        <p>
          The first units of each course are free. <strong>Premium</strong>, a monthly or yearly subscription,
          opens every course and unit while it lasts. A <strong>course</strong> bought on its own (or two in a
          bundle) opens that course for good. Prices are on the <Link href="/pricing">pricing page</Link> and at
          checkout, VAT included.
        </p>
      </Section>

      <Section title="Buying in the iPhone app">
        <p>
          Purchases in the app are made through Apple&apos;s App Store, under Apple&apos;s terms, and Apple handles
          the payment, receipts and refunds (ask for a refund at reportaproblem.apple.com). A subscription renews
          automatically unless you cancel it at least 24 hours before the period ends, in your iPhone&apos;s
          Settings → your name → Subscriptions. Deleting your Slovko account doesn&apos;t cancel it.
        </p>
      </Section>

      <Section title="Buying on the website">
        <p>
          When the website sells, payments go through Stripe. A subscription renews automatically at the end of
          each period until you cancel it in your Profile; it then runs to the end of the period you&apos;ve paid
          for.
        </p>
        <p>
          You may withdraw from a purchase within 14 days without giving a reason. Slovko gives you access
          straight away only if you ask for that at checkout and agree that you then lose the right to withdraw
          from a course bought for good. If you withdraw from Premium within 14 days after asking it to start
          straight away, we refund the part of the period you haven&apos;t used. To withdraw, write to us.
        </p>
      </Section>

      <Section title="The course">
        <p>
          Slovko&apos;s lessons, pictures and audio were made with the help of AI tools. We work to keep them
          correct, but mistakes can remain: please report one with the flag button in the lesson. The practice
          tests are our own, in the format of the official exams; they aren&apos;t official and don&apos;t predict
          an exam result. We may improve, move or replace lessons; what you&apos;ve paid for stays open.
        </p>
      </Section>

      <Section title="Using Slovko fairly">
        <p>
          The lessons, texts, pictures and audio belong to Slovko. Use them for your own learning: don&apos;t copy,
          share or sell them, collect them automatically, or get round the limits on paid content or speaking
          practice. We may suspend an account that does, after telling you why where we can.
        </p>
      </Section>

      <Section title="If Slovko stops or changes">
        <p>
          We keep Slovko running as well as we can, but it may sometimes be unavailable. If we ever close it, we
          will tell you at least 30 days before and refund the unused part of a Premium subscription bought on the
          website. When these terms change, we update this page and its date; a change that matters for what
          you&apos;ve paid for is announced in Slovko before it applies, and you can cancel before then.
        </p>
      </Section>

      <Section title="Responsibility">
        <p>
          We&apos;re responsible for giving you Slovko as described here. We aren&apos;t responsible for losses we
          couldn&apos;t foresee, or that come from causes outside our control. Nothing in these terms limits your
          rights as a consumer, or a responsibility the law doesn&apos;t let us limit.
        </p>
      </Section>

      <Section title="Complaints and disputes">
        <p>
          Send a complaint through the <Link href="/contact">contact form</Link> or to{" "}
          <a href={`mailto:${seller.email}`}>{seller.email}</a>; we answer within 30 days. If you&apos;re a consumer
          and not satisfied with our answer, you can ask for out-of-court dispute resolution, at the supervisory
          authority named above or another body on the Slovak Ministry of Economy&apos;s list. These terms are under
          Slovak law; if you live elsewhere in the European Union, you keep the protection your own country&apos;s
          consumer law gives you, and you can go to court there.
        </p>
      </Section>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 space-y-3 text-text [&_a]:font-semibold [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-2">
      <h2 className="text-2xl">{title}</h2>
      {children}
    </section>
  );
}
