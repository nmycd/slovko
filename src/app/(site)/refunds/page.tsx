import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/legal-page";
import { SELLER, termsUpdatedLabel } from "@/lib/seller";

export const metadata: Metadata = { title: "Refunds and withdrawal", alternates: { canonical: "/refunds" } };

// The refund policy Stripe asks for, with the EU withdrawal right and what the checkout's tick
// box does to it (components/checkout; the terms, "Your right to withdraw"). Refunds are the owner's call, request by request (2026-10-29);
// a full refund or a lost chargeback takes a course back by itself (api/stripe/webhook), a
// partial refund doesn't. A change here changes TERMS_UPDATED. English only for now.
export default function RefundsPage() {
  return (
    <LegalPage title="Refunds and withdrawal" updated={termsUpdatedLabel}>
      <p className="mt-6 text-lg">
        How to get your money back for something you bought in Slovko, and what the 14-day right to withdraw means
        for it. This is part of our{" "}
        <Link href="/terms" className="font-semibold text-brand underline underline-offset-2">
          terms of use
        </Link>
        .
      </p>

      <LegalSection title="In short">
        <ul>
          <li>
            Bought on the website: write to us. If something went wrong, we refund you; otherwise we look at each
            request.
          </li>
          <li>Bought in the iPhone app: Apple handles refunds, not us.</li>
          <li>
            Premium can be cancelled at any time and stays until the end of the period you&apos;ve paid for. Within
            14 days of subscribing on the website, you can also withdraw and get back the unused part.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Your 14-day right to withdraw">
        <p>
          In the European Union you normally have 14 days to withdraw from an online purchase, without giving a
          reason. Before you pay on the website, we ask you to tick that you want access to start right away, and
          access starts as soon as the payment goes through. What that means:
        </p>
        <ul>
          <li>
            <strong>A course bought for good</strong> (or two together): the right to withdraw ends when access
            starts. You agreed to that with the tick box, and the email after your purchase confirms it.
          </li>
          <li>
            <strong>Premium:</strong> you can withdraw within 14 days of subscribing. We refund the part of the
            period you haven&apos;t used, and Premium ends.
          </li>
          <li>
            If access hasn&apos;t started yet, for example while a bank payment is still on its way, you can withdraw
            from any purchase and get all your money back.
          </li>
        </ul>
        <p>
          To withdraw, tell us clearly within 14 days of buying: a message through the{" "}
          <Link href="/contact">contact form</Link> or to <a href={`mailto:${SELLER.email}`}>{SELLER.email}</a> is
          enough, and you may use the form below. We then pay you back within 14 days, the same way you paid.
        </p>
        <div className="rounded-xl border-2 border-border p-4 text-sm">
          <p className="font-bold">Withdrawal form</p>
          <p className="mt-2">
            To {SELLER.name}, {SELLER.address}, {SELLER.email}:
          </p>
          <p className="mt-2">
            I hereby give notice that I withdraw from my contract for the following purchase: … <br />
            Bought on: … <br />
            Name and the email address of my Slovko account: … <br />
            Date: …
          </p>
        </div>
      </LegalSection>

      <LegalSection title="Refunds for website purchases">
        <p>
          Write to us through the <Link href="/contact">contact form</Link> or at{" "}
          <a href={`mailto:${SELLER.email}`}>{SELLER.email}</a>, from your account&apos;s email address if you can,
          saying what you bought and why you&apos;d like a refund. We answer within a few days.
        </p>
        <ul>
          <li>
            We refund you if you were charged twice, bought something by mistake and haven&apos;t used it, or a fault
            we can&apos;t fix keeps you from using what you bought.
          </li>
          <li>
            Otherwise we decide request by request. We may refund all, part or none of a purchase, depending on how
            long ago it was and how much of it you&apos;ve used.
          </li>
          <li>
            Refunds go back to the card or account you paid with, through Link (Stripe), and usually arrive within 5
            to 10 days. Any VAT you paid comes back with them.
          </li>
          <li>
            A full refund of a course takes the course away from your account. A partial refund doesn&apos;t. If we
            refund a Premium payment, we also end the subscription.
          </li>
          <li>
            Your receipt from Link also has a link to Link&apos;s support, which can help with the payment itself.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Cancelling Premium">
        <p>
          On the website, cancel at any time in Account → Manage billing. Premium stays until the end of the
          month or year you&apos;ve paid for and then stops; it isn&apos;t renewed again. The rest of a period
          already started isn&apos;t refunded, unless something went wrong as described above.
        </p>
      </LegalSection>

      <LegalSection title="Purchases in the iPhone app">
        <p>
          Apple sells Premium and the courses in the app, so only Apple can refund them: ask at{" "}
          <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>, or from the receipt Apple emailed
          you. A course Apple refunds is taken away from your account. Cancel an App Store subscription in your App
          Store account settings.
        </p>
      </LegalSection>

      <LegalSection title="Disputed payments">
        <p>
          Please write to us before disputing a payment with your bank: we can usually sort it out faster. If a
          dispute is decided in your favour, the course it paid for is taken away from your account, as with a
          refund.
        </p>
      </LegalSection>

      <LegalSection title="Something doesn't work">
        <p>
          Whatever this policy says, you keep your rights as a consumer when something you bought doesn&apos;t work
          as described: we put it right, or, if we can&apos;t, reduce the price or refund you.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
