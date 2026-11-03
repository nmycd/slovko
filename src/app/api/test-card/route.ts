import { isLocale } from "@/lib/i18n/locales";
import { testCard, testLabels } from "@/lib/model-test/resolve";
import { modelTests } from "@/lib/model-test/tests";

// GET /api/test-card?test=a2-mock-1&locale=uk            → { labels }: what each card a test's
//   words point at teaches, for the words' hover labels
// GET /api/test-card?test=a2-mock-1&locale=uk&ref=u3-l1%23x → the card, its place and picture,
//   when the page opens it
// A test's page carries only where its cards are taught; the cards themselves (in five
// languages, most of a test's weight) come from here, one language at a time.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const test = modelTests[params.get("test") ?? ""];
  const locale = params.get("locale") ?? "";
  if (!test || !isLocale(locale)) return Response.json({ error: "Unknown test or language" }, { status: 400 });
  const ref = params.get("ref");
  const body = ref === null ? { labels: testLabels(test, locale) } : testCard(test, ref, locale);
  if (!body) return Response.json({ error: "Unknown card" }, { status: 404 });
  // Cards change only with a deploy.
  return Response.json(body, { headers: { "cache-control": "public, max-age=3600" } });
}
