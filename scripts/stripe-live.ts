// Copies Slovko's Stripe catalog from test mode to live mode (DEBT.md, "Stripe live mode"), so
// nobody types six prices by hand. Each product keeps its name and description and gets the
// Managed Payments tax code; each price keeps its amount, currency and interval, includes tax,
// and has a lookup key. The single courses and the bundle keep theirs (`course_…`, `bundle_…`),
// which checkout finds them by (src/lib/stripe.ts). Premium's two get `premium_monthly` and
// `premium_yearly`, so a second run finds them, and their live ids are printed for
// STRIPE_PRICE_MONTHLY and STRIPE_PRICE_YEARLY on Vercel.
//
//   npm run stripe:live             report what live mode has and lacks
//   npm run stripe:live -- --apply  create what it lacks
//
// Reads with STRIPE_SECRET_KEY (the test key in .env.local, which local development keeps) and
// writes with STRIPE_LIVE_SECRET_KEY (the live key, in .env.local only). Neither is printed.
// Without the live key it lists what it would copy.
import { loadEnvConfig } from "@next/env";
import Stripe from "stripe";

loadEnvConfig(process.cwd());

// "Training Services - Self-study Web-based", as scripts/stripe-managed.ts sets in test mode.
const TAX_CODE = "txcd_20060058";

const apply = process.argv.includes("--apply");
const testKey = process.env.STRIPE_SECRET_KEY;
const liveKey = process.env.STRIPE_LIVE_SECRET_KEY;
if (!testKey || !/^(sk|rk)_test_/.test(testKey)) throw new Error("STRIPE_SECRET_KEY must be a test key");
if (liveKey && !/^(sk|rk)_live_/.test(liveKey)) throw new Error("STRIPE_LIVE_SECRET_KEY must be a live key");
const test = new Stripe(testKey);
const live = liveKey ? new Stripe(liveKey) : null;

const PREMIUM = { STRIPE_PRICE_MONTHLY: "premium_monthly", STRIPE_PRICE_YEARLY: "premium_yearly" } as const;

const money = (p: Stripe.Price) =>
  `${((p.unit_amount ?? 0) / 100).toFixed(2)} ${p.currency.toUpperCase()}${p.recurring ? ` a ${p.recurring.interval}` : ""}`;

async function main() {
  // What test mode sells: the lookup-keyed one-time prices and Premium's two.
  const premiumIds = new Map<string, string>();
  for (const [name, key] of Object.entries(PREMIUM)) {
    const id = process.env[name];
    if (id) premiumIds.set(id, key);
    else console.warn(`! ${name} isn't set`);
  }
  const prices: { price: Stripe.Price; key: string }[] = [];
  for await (const price of test.prices.list({ active: true, limit: 100, expand: ["data.product"] })) {
    const key = /^(course|bundle)_/.test(price.lookup_key ?? "") ? price.lookup_key! : premiumIds.get(price.id);
    if (key) prices.push({ price, key });
  }
  console.log(`${prices.length} prices in test mode; ${live ? (apply ? "creating what live mode lacks" : "report only") : "no live key: what would be copied"}`);

  // Live products made from test ones, found by the test id kept in their metadata.
  const made = new Map<string, string>();
  if (live) {
    for await (const product of live.products.list({ active: true, limit: 100 })) {
      if (product.metadata.test_product) made.set(product.metadata.test_product, product.id);
    }
  }

  const out: Record<string, string> = {};
  let missing = 0;
  for (const { price, key } of prices.sort((a, b) => a.key.localeCompare(b.key))) {
    const product = price.product as Stripe.Product;
    const existing = live && (await live.prices.list({ lookup_keys: [key], active: true, limit: 1 })).data[0];
    if (existing) {
      const same =
        existing.unit_amount === price.unit_amount &&
        existing.currency === price.currency &&
        existing.recurring?.interval === price.recurring?.interval &&
        existing.tax_behavior === "inclusive";
      console.log(`${key}: live ${existing.id}, ${money(existing)}, ${existing.tax_behavior}${same ? "" : "  ! differs from test mode"}`);
      out[key] = existing.id;
      continue;
    }
    console.log(`${key}: missing in live mode (test: ${money(price)}, "${product.name}")`);
    missing++;
    if (!live || !apply) continue;
    let productId = made.get(product.id);
    if (!productId) {
      const created = await live.products.create({
        name: product.name,
        ...(product.description && { description: product.description }),
        tax_code: TAX_CODE,
        metadata: { test_product: product.id },
      });
      productId = created.id;
      made.set(product.id, productId);
      console.log(`  product "${product.name}" → ${productId}`);
    }
    const created = await live.prices.create({
      product: productId,
      currency: price.currency,
      unit_amount: price.unit_amount!,
      ...(price.recurring && {
        recurring: { interval: price.recurring.interval, interval_count: price.recurring.interval_count },
      }),
      lookup_key: key,
      tax_behavior: "inclusive",
      ...(price.nickname && { nickname: price.nickname }),
    });
    console.log(`  price → ${created.id}`);
    out[key] = created.id;
    missing--;
  }

  for (const [name, key] of Object.entries(PREMIUM)) {
    if (out[key]) console.log(`${name}=${out[key]}`);
  }
  console.log(missing ? `${missing} price(s) missing in live mode${live && !apply ? " (run with --apply)" : ""}` : "Live mode has every price");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
