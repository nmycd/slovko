import { NextResponse } from "next/server";
import { mobileOs, storeUrl } from "@/lib/platform";

// /get-app: one link to the app, for QR codes (get-the-app.tsx) and anywhere else. A phone
// goes to its store's page; anything else, or a phone whose store doesn't list the app yet,
// to the site.
export function GET(request: Request) {
  const os = mobileOs(request.headers.get("user-agent") ?? "");
  const store = os && storeUrl(os);
  return NextResponse.redirect(store ?? new URL("/", request.url));
}
