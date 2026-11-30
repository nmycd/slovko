/**
 * Who sells Slovko and is responsible for its data: the details EU and Slovak law want a
 * consumer to see (the privacy policy's "Who runs Slovko", the terms, the footer). The owner's
 * decision of 2026-11-30 makes Dima the seller (APP-STORE.md, "Who sells").
 *
 * `null` until the owner fills it in (DEBT.md, "Legal pages"). Until then `/terms` answers 404,
 * the footer has no "Terms" link, and the privacy policy names no one. Filling it in turns all
 * three on. Have an accountant or lawyer check the fields and the terms' wording first.
 */
export type Seller = {
  /** The name in the trade register (živnostenský register), e.g. "Dmytro Novák". */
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
  /** Where the trade is registered, e.g. "Živnostenský register Okresného úradu Žilina, č. 123-45678". */
  register: string;
  /** The address learners write to; hello@slovko.eu forwards to the owner. */
  email: string;
  /**
   * The authority that oversees consumer protection for the seller, and is where a consumer can
   * turn for out-of-court dispute resolution, e.g. "Slovenská obchodná inšpekcia (SOI),
   * Inšpektorát SOI pre Žilinský kraj, Predmestská 71, 011 79 Žilina; www.soi.sk".
   */
  supervisor: string;
};

export const SELLER: Seller | null = null;

/** The seller's identification in one line: name, address, IČO and the rest that are set. */
export function sellerLine(seller: Seller): string {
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
