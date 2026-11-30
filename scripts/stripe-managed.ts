// Gets Stripe's catalog ready for Managed Payments (src/lib/stripe.ts, `managedPayments`):
// every product Slovko sells on the web gets an eligible tax code, and every price includes
// tax, so the €49.99 on the pricing page is what a learner pays (Stripe adds tax on top of a
// price that doesn't say). The prices are the single courses' and bundles' (lookup keys
// `course_…`, `bundle_…`) and Premium's (STRIPE_PRICE_MONTHLY, STRIPE_PRICE_YEARLY).
//
//   npm run stripe:managed             report only
//   npm run stripe:managed -- --apply  set the tax codes, make unspecified prices inclusive
//
// Test or live mode follows STRIPE_SECRET_KEY (.env.local, or set it for one run). A price
// already marked exclusive can't be changed: the report says so, and it needs a new price.
import { loadEnvConfig } from "@next/env";
import Stripe from "stripe";

loadEnvConfig(process.cwd());

// "Training Services - Self-study Web-based": self-study web training, not instructor led.
// Eligible for Managed Payments (docs.stripe.com/payments/managed-payments/eligibility).
const TAX_CODE = "txcd_20060058";

const apply = process.argv.includes("--apply");
const key = process.env.STRIPE_SECRET_KEY;
if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
const stripe = new Stripe(key);
const mode = key.startsWith("sk_live_") || key.startsWith("rk_live_") ? "live" : "test";

async function main() {
  const premium = new Map(
    (["STRIPE_PRICE_MONTHLY", "STRIPE_PRICE_YEARLY"] as const)
      .map((name) => [process.env[name], name] as const)
      .filter((entry): entry is readonly [string, (typeof entry)[1]] => !!entry[0]),
  );

  const prices: Stripe.Price[] = [];
  for await (const price of stripe.prices.list({ active: true, limit: 100, expand: ["data.product"] })) {
    if (/^(course|bundle)_/.test(price.lookup_key ?? "") || premium.has(price.id)) prices.push(price);
  }
  for (const [id, name] of premium) {
    if (!prices.some((p) => p.id === id)) console.warn(`! ${name} (${id}) isn't an active price in ${mode} mode`);
  }

  const settings = await stripe.tax.settings.retrieve();
  console.log(`${mode} mode, ${apply ? "applying" : "report only"}`);
  console.log(`Account default: tax behavior ${settings.defaults.tax_behavior ?? "not set"}, tax code ${settings.defaults.tax_code ?? "not set"}`);

  const products = new Map<string, Stripe.Product>();
  let left = 0;
  for (const price of prices) {
    const product = price.product as Stripe.Product;
    products.set(product.id, product);
    const label = price.lookup_key ?? premium.get(price.id);
    const amount = `${((price.unit_amount ?? 0) / 100).toFixed(2)} ${price.currency.toUpperCase()}`;
    const behavior = price.tax_behavior ?? "unspecified";
    console.log(`${label}: ${amount}${price.recurring ? ` a ${price.recurring.interval}` : ""}, ${behavior} (${product.name}, ${product.tax_code ?? "no tax code"})`);
    if (behavior === "inclusive") continue;
    if (behavior === "exclusive") {
      console.log(`  ! exclusive can't be changed: make a new inclusive price${price.lookup_key ? " with this lookup key" : ` and point ${label} at it`}`);
      left++;
    } else if (apply) {
      await stripe.prices.update(price.id, { tax_behavior: "inclusive" });
      console.log("  → inclusive");
    } else left++;
  }
  for (const product of products.values()) {
    if (product.tax_code === TAX_CODE) continue;
    if (apply) {
      await stripe.products.update(product.id, { tax_code: TAX_CODE });
      console.log(`${product.name}: tax code → ${TAX_CODE}`);
    } else {
      console.log(`${product.name}: tax code ${product.tax_code ?? "none"}, wants ${TAX_CODE}`);
      left++;
    }
  }
  console.log(left ? `${left} change(s) left${apply ? "" : " (run with --apply)"}` : "Ready for Managed Payments");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
