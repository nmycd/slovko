import { NextResponse } from "next/server";
import { syncAppStore } from "@/lib/app-store-sync";
import { getCurrentUser, getSupabaseAdmin } from "@/lib/supabase/server";

// POST /api/purchases/sync: after a purchase or a restore in the app (lib/app-store), the
// signed-in learner's App Store purchases are read from RevenueCat and written to the
// database (lib/app-store-sync), so what they bought opens at once rather than when the
// webhook arrives. Answers what the App Store gave them: `{ premium, courses }`.
export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "Supabase isn't configured" }, { status: 500 });
  try {
    const owned = await syncAppStore(user.id, admin);
    if (owned === "unconfigured") return NextResponse.json({ error: "RevenueCat isn't configured" }, { status: 503 });
    return NextResponse.json(owned);
  } catch (err) {
    console.error("Purchases sync:", err);
    return NextResponse.json({ error: "Couldn't check purchases" }, { status: 502 });
  }
}
