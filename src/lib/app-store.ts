"use client";

// In-App Purchase in the app (MOBILE.md, "Payments"): RevenueCat's plugin in the shell
// (shell 7 and up) talks to the App Store. The learner buys on Apple's own sheet; then the
// server asks RevenueCat what the account owns and writes it where the site's own purchases
// go (/api/purchases/sync: `subscriptions` for Premium, `course_entitlements` for courses),
// and the page reloads the profile. RevenueCat's webhook keeps those rows true afterwards
// (renewals, expiry, refunds). In a browser, in an older shell or without the key, the app
// sells nothing (`appStoreAvailable`).

import { useSyncExternalStore } from "react";
import { hasPlugin, nativePlugin } from "@/lib/platform";
import { appStoreProductIds } from "@/lib/plans";
import { createStore } from "@/lib/store";

/** RevenueCat's public SDK key for the iOS app (Project → API keys; starts `appl_`). Not a secret. */
const IOS_KEY = process.env.NEXT_PUBLIC_REVENUECAT_IOS_KEY ?? "";

/** An App Store product as the plugin gives it: the price already in the learner's currency. */
export type StoreProduct = {
  identifier: string;
  title: string;
  price: number;
  priceString: string;
  currencyCode: string;
};

// The plugin's methods used here (its own types stay out of the web bundle).
type Purchases = {
  configure(options: { apiKey: string; appUserID?: string | null }): Promise<void>;
  logIn(options: { appUserID: string }): Promise<unknown>;
  logOut(): Promise<unknown>;
  getProducts(options: { productIdentifiers: string[] }): Promise<{ products: StoreProduct[] }>;
  purchaseStoreProduct(options: { product: StoreProduct }): Promise<{ productIdentifier: string }>;
  restorePurchases(): Promise<unknown>;
};

const PLUGIN = "Purchases";
const plugin = () => nativePlugin<Purchases>(PLUGIN);

/** Whether this page can sell through the App Store: the app, a shell with RevenueCat, and its key. */
export function appStoreAvailable(): boolean {
  return Boolean(IOS_KEY) && hasPlugin(PLUGIN);
}

/** The products' prices: null until they're in; a product missing from App Store Connect stays out. */
const productsStore = createStore<Record<string, StoreProduct> | null>(null);

let configured: Promise<void> | null = null;
let account: string | null = null;

/**
 * Ties the App Store's purchases to the account signed in (RevenueCat's app user id is the
 * Supabase user id), or lets go on sign-out; called on every change of account. The first
 * call sets the plugin up and loads the prices.
 */
export async function connectAppStore(userId: string | null) {
  const purchases = plugin();
  if (!purchases || !IOS_KEY || userId === account) return;
  const previous = account;
  account = userId;
  try {
    if (!configured) {
      if (!userId) return;
      configured = purchases.configure({ apiKey: IOS_KEY, appUserID: userId });
      await configured;
      void loadProducts(purchases);
      return;
    }
    await configured;
    if (userId) await purchases.logIn({ appUserID: userId });
    else if (previous) await purchases.logOut();
  } catch (error) {
    console.error("App Store: setting up purchases failed", error);
  }
}

async function loadProducts(purchases: Purchases) {
  try {
    const { products } = await purchases.getProducts({ productIdentifiers: appStoreProductIds });
    productsStore.set(Object.fromEntries(products.map((p) => [p.identifier, p])));
  } catch (error) {
    console.error("App Store: loading products failed", error);
    productsStore.set({});
  }
}

/** The App Store's products by id, or null while they load (and in a browser). */
export function useStoreProducts(): Record<string, StoreProduct> | null {
  return useSyncExternalStore(productsStore.subscribe, productsStore.get, () => null);
}

/** "bought": the account owns it now; "cancelled": the learner closed Apple's sheet; "pending": waiting for a parent's approval (Ask to Buy). */
export type PurchaseOutcome = "bought" | "cancelled" | "pending";

// RevenueCat's error codes (PURCHASES_ERROR_CODE), as the bridge sends them.
const CANCELLED = "1";
const ALREADY_OWNED = "6";
const PENDING = "20";

function errorCode(error: unknown): string | undefined {
  const e = error as { code?: unknown; data?: { code?: unknown } };
  const code = e?.code ?? e?.data?.code;
  return code === undefined || code === null ? undefined : String(code);
}

/** What the account owns through the App Store, as the server recorded it. */
export type AppStoreOwned = { premium: boolean; courses: string[] };

/** Asks the server to write what the account owns in the App Store (lib/app-store-sync). */
async function syncPurchases(): Promise<AppStoreOwned> {
  const res = await fetch("/api/purchases/sync", { method: "POST" });
  if (!res.ok) throw new Error(`Syncing purchases failed (${res.status})`);
  return (await res.json()) as AppStoreOwned;
}

/** Buys a product on Apple's sheet, then has the server record it. Throws when buying fails. */
export async function buyFromAppStore(productId: string): Promise<PurchaseOutcome> {
  const purchases = plugin();
  const product = productsStore.get()?.[productId];
  if (!purchases || !product) throw new Error(`No App Store product ${productId}`);
  await configured;
  try {
    await purchases.purchaseStoreProduct({ product });
  } catch (error) {
    const code = errorCode(error);
    if (code === CANCELLED) return "cancelled";
    if (code === PENDING) return "pending";
    if (code !== ALREADY_OWNED) throw error;
  }
  await syncPurchases();
  return "bought";
}

/** Restores what this Apple ID bought (Apple requires the button), then has the server record it. */
export async function restoreFromAppStore(): Promise<AppStoreOwned> {
  const purchases = plugin();
  if (!purchases) throw new Error("In-App Purchase isn't available");
  await configured;
  await purchases.restorePurchases();
  return syncPurchases();
}

/** Where the App Store lets a learner change or cancel a subscription (Apple wants it reachable in the app). */
export const APP_STORE_SUBSCRIPTIONS_URL = "https://apps.apple.com/account/subscriptions";

/** Apple's standard licence agreement, the Terms of Use a subscription's purchase screen must link to (guideline 3.1.2). */
export const APPLE_EULA_URL = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";
