/**
 * Who sells Slovko and is responsible for its data: the details EU and Slovak law want a
 * consumer to see (the privacy policy's "Who runs Slovko", the terms, the refund policy, the
 * purchase email). The owner's decision of 2026-11-30 makes Dima the seller, as a sole trader
 * in Slovakia, here and in the App Store from his own developer account (APP-STORE.md, "Who
 * sells"). On the website the sale itself is made by Link, Stripe's merchant of record
 * (Managed Payments: DEBT.md, "Web sales"). Details from the owner, 2026-11-30; a lawyer's
 * read of the fields and the terms is still owed (DEBT.md, "Legal pages").
 */
export type Seller = {
  /** The name in the trade register (živnostenský register). */
  name: string;
  /** The registered trade name, if it differs from the name (obchodné meno). */
  tradeName?: string;
  /** The registered place of business (miesto podnikania): street, postcode, town, country. */
  address: string;
  /** IČO, the business ID. */
  ico: string;
  /** DIČ, the tax ID, if given. */
  dic?: string;
  /** IČ DPH, only once registered for VAT. */
  icDph?: string;
  /** Where the trade is registered, with the entry's number once known. */
  register: string;
  /** The address learners write to; hello@slovko.eu forwards to the owner. */
  email: string;
  /** The EU's rules for distance selling list the trader's phone number among what buyers get. */
  phone: string;
  /**
   * The authority that oversees consumer protection for the seller, and is where a consumer can
   * turn for out-of-court dispute resolution: the Slovak Trade Inspection's office for the
   * region of the place of business.
   */
  supervisor: string;
};

export const SELLER: Seller = {
  name: "Dmytro Drulov",
  address: "Kadnárova 2540/106, 831 06 Bratislava-Rača, Slovakia",
  ico: "55441645",
  // The entry's number (č. …) is still to add: DEBT.md, "Legal pages".
  register: "Živnostenský register Okresného úradu Bratislava",
  email: "hello@slovko.eu",
  phone: "+421 951 928 113",
  supervisor:
    "Slovenská obchodná inšpekcia (SOI), Inšpektorát SOI pre Bratislavský kraj, Bajkalská 21/A, P. O. Box 5, 820 07 Bratislava 27; www.soi.sk",
};

/** The seller's identification in one line: name, address, IČO and the rest that are set. */
export function sellerLine(seller: Seller = SELLER): string {
  return [
    seller.tradeName ? `${seller.tradeName} (${seller.name})` : seller.name,
    seller.address,
    `IČO ${seller.ico}`,
    seller.dic && `DIČ ${seller.dic}`,
    seller.icDph && `IČ DPH ${seller.icDph}`,
  ]
    .filter(Boolean)
    .join(", ");
}

/**
 * When the terms and the refund policy last changed (both pages show it). Checkout records the
 * version a buyer agreed to in the payment's metadata (`terms`).
 */
export const TERMS_UPDATED = "2026-11-30";

/** "30 November 2026", as the legal pages show their date. */
export const termsUpdatedLabel = new Date(`${TERMS_UPDATED}T12:00:00Z`).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
