import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { openToGuests } from "@/lib/course/courses";
import { canonicalOrigin, isSupabaseConfigured, supabaseUrl } from "@/lib/env";
import { guestsPlay, wholeSiteInShell } from "@/lib/platform";
import { signInClientOptions } from "@/lib/supabase/sign-in-key";

// Sends page loads on the old vercel.app address to the same page on slovko.eu.
// Keeps the Supabase auth session fresh: refreshes an expired access token
// and writes the new cookies onto both the request and the response.
// Also sends signed-out visitors from lessons and reviews (in the app, from everything) to
// the sign-in page, and signed-in users from the landing page to their learning path.
// A1's unit 1 stays open to them in browsers (`openToGuests`, lib/course/courses).
export async function proxy(request: NextRequest) {
  const moved = movedAddress(request);
  if (moved) return NextResponse.redirect(moved, 308);

  if (!isSupabaseConfigured) return NextResponse.next();

  let response = NextResponse.next({ request });
  // Its refreshes count against the learner's address, not Vercel's (sign-in-key.ts). The
  // client is only used for the session, never for tables.
  const { key, headers } = signInClientOptions(request.headers);
  const supabase = createServerClient(supabaseUrl, key, {
    global: { headers },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // getClaims verifies the JWT locally and refreshes it when expired.
  const { data } = await supabase.auth.getClaims();

  const signedIn = Boolean(data?.claims);
  const { pathname, search } = request.nextUrl;

  const redirectTo = (url: URL) => {
    const redirect = NextResponse.redirect(url);
    // Keep any cookies Supabase just cleared or refreshed.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  // Signed-in users skip the landing page.
  if (signedIn && pathname === "/") return redirectTo(new URL("/learn", request.url));

  // The app has nothing to show without an account, so there every page but these opens on
  // sign-in (MOBILE.md, "Start page"); browsers keep the landing page, the course path and
  // A1's unit 1. Shells before 5 would open sign-in in Safari, so they keep those too.
  const userAgent = request.headers.get("user-agent") ?? "";
  const inApp = wholeSiteInShell(userAgent);
  const openInApp = pathname.startsWith("/api/") || OPEN_IN_APP.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const lesson = pathname.startsWith("/lesson/") ? pathname.slice("/lesson/".length) : null;
  const needsAccount =
    (lesson !== null && !(openToGuests(lesson) && guestsPlay(userAgent))) ||
    pathname.startsWith("/grammar/") ||
    pathname.startsWith("/practice/") ||
    pathname === "/review" ||
    (inApp && !openInApp);

  if (!signedIn && needsAccount) {
    const login = new URL("/login", request.url);
    if (pathname !== "/") login.searchParams.set("next", pathname + search);
    return redirectTo(login);
  }
  return response;
}

/** The site's address until 2026-11-05 (DEBT.md, "Domain and name"). */
const OLD_HOST = "slovko-eight.vercel.app";

/**
 * Where a request to the old address belongs on slovko.eu, or null to answer it there.
 * Every page load moves, in browsers and in the app alike: no installed shell opens the old
 * address any more (the owner, 2026-11-06). API calls and the router's data requests
 * (`RSC`) stay, since a tab left open from before would make them across sites.
 */
function movedAddress(request: NextRequest): URL | null {
  const { hostname, pathname, search } = request.nextUrl;
  if (hostname !== OLD_HOST) return null;
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  if (pathname.startsWith("/api/") || request.headers.has("rsc")) return null;
  return new URL(pathname + search, canonicalOrigin);
}

/** What a signed-out learner may open in the app: sign-in and its return, and the pages that help. */
const OPEN_IN_APP = ["/login", "/auth", "/privacy", "/terms", "/refunds", "/contact"];

export const config = {
  matcher: [
    // Skip static files, images, the service worker's files, the Stripe webhook and
    // Supabase's email hook (they have no session), and the course's audio (/api/tts: the
    // same clip for everyone, and a cold request waited for this proxy to start too).
    "/((?!_next/static|_next/image|favicon.ico|sw.js|offline.html|manifest.webmanifest|robots.txt|sitemap.xml|api/stripe/webhook|api/auth/send-email|api/tts|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp3)$).*)",
  ],
};
