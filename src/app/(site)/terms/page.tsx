import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/legal-page";
import { APPLE_EULA_URL } from "@/lib/app-store";
import { SELLER, termsUpdatedLabel } from "@/lib/seller";

export const metadata: Metadata = { title: "Terms of use", alternates: { canonical: "/terms" } };

// The agreement between learners and Slovko's provider (lib/seller), written for the owner's
// choices of 2026-11-30: Dima sells, Stripe's Link is the website's merchant of record
// (Managed Payments), and a tick box before paying (components/checkout) ends the 14-day
// withdrawal right for a course bought for good, while Premium withdrawn within 14 days gets
// its unused part back. A lawyer's read is still owed (DEBT.md, "Legal pages"). A change here
// changes TERMS_UPDATED. English only for now, like the privacy policy.
export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated={termsUpdatedLabel}>
      <p className="mt-6 text-lg">
        These terms are the agreement between you and Slovko&apos;s provider when you use Slovko, on this website or
        in the Slovko app for iPhone, and when you buy Premium or a course. Please read them with the{" "}
        <Link href="/refunds" className="font-semibold text-brand underline underline-offset-2">
          refund and withdrawal policy
        </Link>{" "}
        and the{" "}
        <Link href="/privacy" className="font-semibold text-brand underline underline-offset-2">
          privacy policy
        </Link>
        .
      </p>

      <LegalSection title="Who provides Slovko">
        <p>
          Slovko is provided by {SELLER.name}, a sole trader registered in Slovakia (IČO {SELLER.ico}), at{" "}
          {SELLER.address}. You can reach us at <a href={`mailto:${SELLER.email}`}>{SELLER.email}</a>, by phone at{" "}
          {SELLER.phone}, or through the <Link href="/contact">contact form</Link>. In these terms, &ldquo;we&rdquo;
          and &ldquo;us&rdquo; mean him.
        </p>
        <p>Registered in: {SELLER.register}.</p>
        <p>Supervisory authority: {SELLER.supervisor}.</p>
      </LegalSection>

      <LegalSection title="Your account">
        <ul>
          <li>You need an account to take lessons. One account is for one person.</li>
          <li>
            Keep your password to yourself. If you think someone else is using your account, change your password
            and tell us.
          </li>
          <li>
            You must be at least 13. If you&apos;re not yet an adult where you live, a parent or guardian has to agree
            before you buy anything.
          </li>
          <li>
            You can delete your account at any time, in Account on the website or Profile in the app. Deleting it
            ends a subscription bought on the website, but not one bought in the App Store: cancel that in the App
            Store.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="What's free and what you can buy">
        <ul>
          <li>The first units of the A1 course are free.</li>
          <li>
            <strong>Premium</strong> is a subscription, monthly or yearly. It opens every course and unit, the mock
            exams and everything else the{" "}
            <Link href="/pricing">pricing page</Link> lists for it, for as long as it runs.
          </li>
          <li>
            <strong>A single course</strong> (A1, A2 or B1), or A1 and A2 together, is paid once. It opens
            everything Premium opens in that course. It doesn&apos;t expire and doesn&apos;t renew.
          </li>
          <li>
            If Slovko ever closes, we&apos;ll tell you at least 30 days before, and refund the unused part of a
            Premium subscription bought on the website.
          </li>
          <li>
            Prices are on the pricing page, in euros, with VAT included. Checkout may show them in your own
            currency.
          </li>
          <li>
            We keep improving the courses: lessons, exercises and texts may change, move or be added. We won&apos;t
            take away a course you&apos;ve bought or make it substantially smaller.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Buying on the website">
        <p>
          On the website, payments go through Stripe. The sale is made by Link, Stripe&apos;s merchant of record
          service: Link charges you, adds and pays any VAT or sales tax, and sends your receipt, and its terms for
          the payment are shown at checkout. Your card statement shows &ldquo;LINK.COM&rdquo;. We provide Slovko and
          the course you buy, under these terms.
        </p>
        <p>
          Before you pay, we ask you to agree to these terms and to tick that you want access to start right away
          (see <a href="#withdrawal">your right to withdraw</a>). Access starts as soon as the payment goes
          through, and we email you a confirmation.
        </p>
      </LegalSection>

      <LegalSection title="Buying in the iPhone app">
        <p>
          In the app, Apple sells Premium and the courses through the App Store, at the App Store&apos;s prices.
          Apple charges you, handles refunds and sends the receipt, and its{" "}
          <a href={APPLE_EULA_URL}>Licensed Application End User License Agreement</a> applies to those purchases
          along with these terms. What you buy in the app opens on the website too, and the other way round, as
          long as you sign in with the same account.
        </p>
      </LegalSection>

      <LegalSection title="Your right to withdraw" id="withdrawal">
        <p>
          If you live in the European Union, you normally have 14 days to withdraw from a purchase made online,
          without giving a reason. Before you pay on the website, we ask you to tick that you want access to start
          right away, and what that means:
        </p>
        <ul>
          <li>
            <strong>A course bought for good</strong> (or two together): the right to withdraw ends when access
            starts, which is as soon as the payment goes through.
          </li>
          <li>
            <strong>Premium:</strong> you can still withdraw within 14 days of subscribing, and we refund the part
            of the period you haven&apos;t used. To withdraw, write to us (see the{" "}
            <Link href="/refunds">refund and withdrawal policy</Link>).
          </li>
        </ul>
        <p>
          We confirm what you agreed to in the email after your purchase. None of this changes our refund policy,
          or your rights if something you bought doesn&apos;t work.
        </p>
      </LegalSection>

      <LegalSection title="Premium: renewing and cancelling">
        <ul>
          <li>
            Premium renews by itself at the end of each month or year, at the price shown when you subscribed, until
            you cancel.
          </li>
          <li>
            Bought on the website: cancel at any time in Account → Manage billing. Premium then stays until the
            end of the month or year you&apos;ve paid for, and isn&apos;t renewed. A period already started isn&apos;t
            refunded, except as the <Link href="/refunds">refund policy</Link> or the law says.
          </li>
          <li>Bought in the app: manage or cancel it in your App Store account settings.</li>
          <li>
            If the price ever changes, we&apos;ll tell you at least 30 days before your next renewal at the new price,
            and you can cancel before it applies.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Refunds">
        <p>
          How to ask for a refund, and when you get one, is in the{" "}
          <Link href="/refunds">refund and withdrawal policy</Link>. Purchases in the app are refunded by Apple.
        </p>
      </LegalSection>

      <LegalSection title="Using Slovko fairly">
        <p>Slovko is for your own learning. Please don&apos;t:</p>
        <ul>
          <li>share your account, or sell or give away access to it;</li>
          <li>copy, download in bulk, publish or resell the course&apos;s lessons, texts, pictures or audio;</li>
          <li>
            use robots or scripts on Slovko, try to get around its limits or locks, or do anything that gets in the
            way of it working for others;
          </li>
          <li>send anything unlawful or abusive through the contact form, problem reports or speaking exercises.</li>
        </ul>
        <p>
          If an account breaks these rules seriously or again and again, we may suspend or close it, and we&apos;ll
          tell you why when we can.
        </p>
      </LegalSection>

      <LegalSection title="The course is ours">
        <p>
          The course, its lessons, texts, pictures, audio and exercises, and Slovko&apos;s name and logo belong to us
          or to those who licensed them to us. You may use them for your own learning while you have access to
          them. What you answer in exercises and send in problem reports helps us improve the course, and you let us
          use it for that, as the privacy policy describes.
        </p>
      </LegalSection>

      <LegalSection title="The lessons, speaking exercises and mock exams">
        <p>
          Slovko&apos;s lessons, pictures and audio were made with the help of AI tools. We work to keep them
          correct, but mistakes can remain: please report one with the flag button in the lesson. Speaking
          exercises are graded by speech recognition, which can mishear; you can always skip them. The mock exams
          are our own, in the format of the Slovak language exams. They aren&apos;t official, Slovko isn&apos;t
          connected with any exam body, and a mock exam&apos;s score doesn&apos;t promise a result in the real one.
        </p>
      </LegalSection>

      <LegalSection title="When something goes wrong">
        <p>
          We work to keep Slovko running and correct, but it may sometimes be unavailable or have mistakes. If
          something you bought doesn&apos;t work as described, tell us: you have the rights the law gives consumers,
          which in the European Union means having it put right or, if we can&apos;t, a price reduction or your money
          back.
        </p>
        <p>
          We may change or remove features. If a change takes away a significant part of what you&apos;ve paid for,
          we&apos;ll tell you in advance, and you can cancel and get back the part you haven&apos;t used.
        </p>
        <p>
          Nothing in these terms limits what we owe you where the law doesn&apos;t allow it to be limited, or your
          rights as a consumer. Otherwise we aren&apos;t responsible for losses we couldn&apos;t have foreseen, or for
          business losses: Slovko is for personal use.
        </p>
      </LegalSection>

      <LegalSection title="Changes to these terms">
        <p>
          When these terms change, we update this page and its date. If a change matters for you, we&apos;ll tell
          you in Slovko or by email at least 30 days before it applies; if you don&apos;t agree, you can cancel
          Premium or delete your account before then.
        </p>
      </LegalSection>

      <LegalSection title="Law and disputes">
        <p>
          Slovak law applies to these terms. If you&apos;re a consumer living in another country of the European
          Union, you also keep the protection of its laws that can&apos;t be set aside, and you can take a claim to
          the courts where you live.
        </p>
        <p>
          If you have a complaint, please write to us first: we answer within 30 days. If we can&apos;t settle it,
          consumers can ask for out-of-court dispute resolution at the supervisory authority named above (the
          Slovak Trade Inspection, <a href="https://www.soi.sk">soi.sk</a>) or another body on the Slovak Ministry
          of Economy&apos;s list.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
