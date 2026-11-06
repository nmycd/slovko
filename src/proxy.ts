import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, supabasePublishableKey, supabaseUrl } from "@/lib/env";
import { wholeSiteInShell } from "@/lib/platform";

// Keeps the Supabase auth session fresh: refreshes an expired access token
// and writes the new cookies onto both the request and the response.
// Also sends signed-out visitors from lessons and reviews (in the app, from everything) to
// the sign-in page, and signed-in users from the landing page to their learning path.
export async function proxy(request: NextRequest) {
  if (!isSupabaseConfigured) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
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
  // sign-in (MOBILE.md, "Start page"); browsers keep the landing page and the course path.
  // Shells before 5 would open sign-in in Safari, so they keep the course path too.
  const inApp = wholeSiteInShell(request.headers.get("user-agent") ?? "");
  const openInApp = pathname.startsWith("/api/") || OPEN_IN_APP.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const needsAccount =
    pathname.startsWith("/lesson/") ||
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

/** What a signed-out learner may open in the app: sign-in and its return, and the pages that help. */
const OPEN_IN_APP = ["/login", "/auth", "/privacy", "/contact"];

export const config = {
  matcher: [
    // Skip static files, images, the service worker's files, the Stripe webhook and
    // Supabase's email hook (they have no session), and the course's audio (/api/tts: the
    // same clip for everyone, and a cold request waited for this proxy to start too).
    "/((?!_next/static|_next/image|favicon.ico|sw.js|offline.html|manifest.webmanifest|robots.txt|sitemap.xml|api/stripe/webhook|api/auth/send-email|api/tts|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp3)$).*)",
  ],
};
