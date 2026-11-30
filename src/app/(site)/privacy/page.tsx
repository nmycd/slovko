import type { Metadata } from "next";
import Link from "next/link";
import { SELLER, sellerLine } from "@/lib/seller";

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy" } };

const UPDATED = "30 November 2026";

// What Slovko keeps and who handles it, from the code (supabase/migrations, ANALYTICS.md,
// src/app/api). Change it with them: a new table, a new service or a new retention period
// belongs here too. English only for now.
export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <h1 className="text-4xl">Privacy policy</h1>
      <p className="mt-2 text-sm font-semibold text-muted">Updated {UPDATED}</p>

      <p className="mt-6 text-lg">
        Slovko is a course for learning Slovak, on this website and in the Slovko app for iPhone. This page says
        what Slovko keeps about you, why, who else handles it, and how to have it deleted.
      </p>

      <Section title="Who runs Slovko">
        {SELLER ? (
          <p>
            {sellerLine(SELLER)} runs Slovko, is responsible for your data and decides how it&apos;s used. Questions,
            requests and complaints go to <a href={`mailto:${SELLER.email}`}>{SELLER.email}</a> or through the{" "}
            <Link href="/contact">contact form</Link>; we answer within 30 days.
          </p>
        ) : (
          <p>
            Slovko is responsible for your data and decides how it&apos;s used. Questions, requests and complaints go
            through the <Link href="/contact">contact form</Link>; we answer within 30 days.
          </p>
        )}
      </Section>

      <Section title="What we keep">
        <h3>Your account</h3>
        <p>
          Your email address and how you sign in (email and password, Google or Apple). A password is stored only
          as a one-way hash. If you sign in with Google or Apple, they give us your email address and, if you
          allow it, your name and your profile picture&apos;s address; with Apple&apos;s &ldquo;Hide My
          Email&rdquo; we get a relay address instead of yours.
        </p>

        <h3>Your learning</h3>
        <p>
          The lessons you&apos;ve finished and your best scores, your XP, streak and daily goal, your native
          language, and the words in your review deck with when each is due. This is what lets your progress
          follow you between devices.
        </p>

        <h3>How lessons go</h3>
        <p>
          To make the course better we record, for each exercise you answer: which exercise it was, what you
          typed, picked or built, whether it was right, how long it took and whether the hint was on; which
          lessons and practice sessions you start, finish or leave; and any problem you report with the flag
          button. These records carry your account&apos;s random ID, not your name or email, and only the Slovko
          team can read them. They are deleted after 180 days, problem reports after a year.
        </p>

        <h3>Speaking exercises</h3>
        <p>
          When you record an answer, the recording is sent to ElevenLabs, which turns it into text. Slovko asks
          you once on each device before the first recording goes; if you don&apos;t allow it, you can skip
          speaking exercises. We don&apos;t keep the audio. We keep the sentence you were asked to say, the text that was heard, how it was graded,
          the recording&apos;s format, size and loudness, and your browser&apos;s or app&apos;s version string,
          to find where speaking practice goes wrong; and a daily count of your recordings, for the usage limit.
          These stay with your account.
        </p>

        <h3>Purchases</h3>
        <p>
          On the website, payments go through Stripe; in the iPhone app, through Apple&apos;s App Store. We never
          see your card. We keep your Stripe customer ID, each subscription&apos;s status and renewal date, which
          courses you&apos;ve bought, and for App Store purchases Apple&apos;s transaction IDs.
        </p>

        <h3>Messages to us</h3>
        <p>
          What you send through the contact form: your name, email address and message, the language you use
          Slovko in, your account if you&apos;re signed in, and a scrambled (one-way hashed) form of your IP
          address, used only to stop spam.
        </p>

        <h3>On your device</h3>
        <p>
          Slovko keeps a copy of your progress and settings (language, volume, hints, reminder time) on your
          device, holds lesson records there until they&apos;re sent, and keeps copies of pages, pictures and
          audio so lessons work offline. Signing in uses cookies to keep you signed in. There are no advertising or
          tracking cookies. In the app, daily reminders are scheduled on your phone itself; no server sends them.
        </p>
      </Section>

      <Section title="What we don't do">
        <p>
          We don&apos;t sell your data, show ads, track you across other sites or apps, or use outside analytics
          services.
        </p>
      </Section>

      <Section title="Who else handles it">
        <p>These companies process data for Slovko, only to provide their part of it:</p>
        <ul>
          <li>
            <strong>Supabase</strong> stores the database and runs sign-in, in Frankfurt, Germany. Its sign-in
            records include IP addresses, kept for security.
          </li>
          <li>
            <strong>Vercel</strong> hosts the website, and runs its server code in Frankfurt. Its servers see your
            IP address and keep request logs for a short time.
          </li>
          <li>
            <strong>Stripe</strong> takes payments on the website and keeps the records the law requires.
          </li>
          <li>
            <strong>Apple</strong> takes payments in the iPhone app, and <strong>RevenueCat</strong> checks those
            purchases for us: it knows your account&apos;s random ID and what you bought in the app, never your
            name, email or card.
          </li>
          <li>
            <strong>Resend</strong> sends Slovko&apos;s emails: sign-up and password links, and each message from
            the contact form, to our own inbox.
          </li>
          <li>
            <strong>ElevenLabs</strong> turns speaking answers into text. It also voices the course&apos;s audio,
            from the course&apos;s own sentences only.
          </li>
          <li>
            <strong>Google</strong> and <strong>Apple</strong> sign you in if you choose them; Apple also delivers
            the app.
          </li>
        </ul>
        <p>
          Some of them process data outside the European Union, mainly in the United States, under the safeguards
          their data processing terms provide.
        </p>
      </Section>

      <Section title="Why we may use it">
        <p>
          Your account, progress, purchases and speaking answers: to give you the course you signed up for. Lesson
          records, speaking records and the spam check: our legitimate interest in improving the course and keeping
          it working and safe. Reminders: your consent, which your phone asks for and you can withdraw in its
          settings or in your Profile.
        </p>
      </Section>

      <Section title="How long we keep it">
        <p>
          Your account and learning data: until you delete your account. Lesson records: 180 days, problem reports
          a year. Messages to us: as long as we need them to answer you, and deleted sooner if you ask. Payment
          records: as long as Stripe, Apple and tax law require.
        </p>
      </Section>

      <Section title="Your rights">
        <p>
          You can ask to see the data we hold about you, get a copy of it, correct it, have it deleted, or object
          to how we use it. Write to us through the <Link href="/contact">contact form</Link>. Deleting your
          account deletes your progress, review deck, lesson records and speaking records; payment records stay
          with Stripe and Apple as the law requires. An App Store subscription isn&apos;t cancelled by deleting
          your account: cancel it in the App Store. If you&apos;re in the European Union or the United Kingdom, you can
          also complain to your data protection authority.
        </p>
      </Section>

      <Section title="Children">
        <p>Slovko isn&apos;t meant for children under 13, and we don&apos;t knowingly keep their data.</p>
      </Section>

      <Section title="Changes">
        <p>
          When this policy changes, we update this page and its date. If a change matters for how your data is
          used, we&apos;ll tell you in Slovko before it applies.
        </p>
      </Section>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 space-y-3 text-text [&_a]:font-semibold [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
      <h2 className="text-2xl">{title}</h2>
      {children}
    </section>
  );
}
