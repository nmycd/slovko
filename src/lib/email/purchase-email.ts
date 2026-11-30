import { courseById, type CourseId } from "@/lib/course/courses";
import { C, esc, SANS, SERIF, type RenderedEmail } from "@/lib/email/auth-email";
import { translator, type Locale } from "@/lib/i18n";
import { sellerLine } from "@/lib/seller";

// The email after a website purchase (api/stripe/webhook), in the learner's language. EU law
// wants a confirmation on a durable medium that repeats the buyer's consent to access starting
// at once and what it means for the 14-day right to withdraw; Link's (Stripe's) receipt
// doesn't say that, so this does. uz and ka want a native speaker's read, as the site's own words do.

type Copy = {
  subject: string;
  heading: string;
  /** `Paid on {date}: {item}, {amount}.` (a date can end in a dot, as Russian's "г." does) */
  paid: string;
  open: string;
  button: string;
  /** A course bought for good: the right to withdraw ended when access started. */
  waiver: string;
  /** Premium: it can still be withdrawn within 14 days, for the unused part (the terms). */
  waiverPremium: string;
  /** `{account} → {manage}`: the site's own labels. */
  renews: string;
  /** Under Managed Payments only: Link sends the receipt. */
  receipt: string;
  help: string;
  /** `{seller}`: name, IČO, address. */
  provided: string;
};

const copy: Record<Locale, Copy> = {
  en: {
    subject: "Your Slovko purchase: {item}",
    heading: "Thank you for your purchase",
    paid: "Paid on {date}: {item}, {amount}.",
    open: "It's open in your account now.",
    button: "Go to Slovko",
    waiver:
      "Before paying, you asked for access to start right away and confirmed that you then lose your 14-day right to withdraw from this purchase. Access started when the payment went through.",
    waiverPremium:
      "Before paying, you asked for Premium to start right away. If you withdraw within 14 days of buying, you get back the part of the period you haven't used.",
    renews: "Premium renews by itself until you cancel it, in {account} → {manage}.",
    receipt: "Your receipt comes in a separate email from Link, which handles payments for Slovko.",
    help: "Questions or a problem? Just reply to this email.",
    provided: "Slovko is provided by {seller}.",
  },
  uk: {
    subject: "Ваша покупка в Slovko: {item}",
    heading: "Дякуємо за покупку",
    paid: "Оплачено {date}: {item}, {amount}.",
    open: "Доступ уже відкрито у вашому акаунті.",
    button: "Перейти до Slovko",
    waiver:
      "Перед оплатою ви попросили відкрити доступ одразу й підтвердили, що тоді втрачаєте право відмовитися від цієї покупки протягом 14 днів. Доступ відкрився, щойно пройшла оплата.",
    waiverPremium:
      "Перед оплатою ви попросили, щоб Premium почав діяти одразу. Якщо ви відмовитеся протягом 14 днів після покупки, вам повернуть невикористану частину періоду.",
    renews: "Premium поновлюється автоматично, доки ви його не скасуєте: {account} → {manage}.",
    receipt: "Квитанцію окремим листом надішле Link — сервіс, через який Slovko приймає оплату.",
    help: "Маєте питання чи проблему? Просто дайте відповідь на цей лист.",
    provided: "Slovko надає {seller}.",
  },
  ru: {
    subject: "Ваша покупка в Slovko: {item}",
    heading: "Спасибо за покупку",
    paid: "Оплачено {date}: {item}, {amount}.",
    open: "Доступ уже открыт в вашем аккаунте.",
    button: "Перейти в Slovko",
    waiver:
      "Перед оплатой вы попросили открыть доступ сразу и подтвердили, что тогда теряете право отказаться от этой покупки в течение 14 дней. Доступ открылся, как только прошла оплата.",
    waiverPremium:
      "Перед оплатой вы попросили, чтобы Premium начал действовать сразу. Если вы откажетесь в течение 14 дней после покупки, вам вернут неиспользованную часть периода.",
    renews: "Premium продлевается автоматически, пока вы его не отмените: {account} → {manage}.",
    receipt: "Квитанцию отдельным письмом пришлёт Link — сервис, через который Slovko принимает оплату.",
    help: "Есть вопрос или проблема? Просто ответьте на это письмо.",
    provided: "Slovko предоставляет {seller}.",
  },
  uz: {
    subject: "Slovko xaridingiz: {item}",
    heading: "Xaridingiz uchun rahmat",
    paid: "{date} kuni toʻlangan: {item}, {amount}.",
    open: "U allaqachon hisobingizda ochiq.",
    button: "Slovkoga oʻtish",
    waiver:
      "Toʻlovdan oldin siz kirish darhol ochilishini soʻradingiz va shundan soʻng bu xariddan 14 kun ichida voz kechish huquqingizni yoʻqotishingizni tasdiqladingiz. Kirish toʻlov oʻtishi bilan ochildi.",
    waiverPremium:
      "Toʻlovdan oldin siz Premium darhol ishga tushishini soʻradingiz. Agar xariddan keyin 14 kun ichida voz kechsangiz, davrning foydalanilmagan qismi uchun pul qaytariladi.",
    renews: "Premium siz bekor qilmaguningizcha oʻz-oʻzidan yangilanadi: {account} → {manage}.",
    receipt: "Kvitansiyani alohida xatda Link yuboradi: Slovko toʻlovlarni u orqali qabul qiladi.",
    help: "Savol yoki muammo bormi? Shu xatga javob yozing.",
    provided: "Slovkoni {seller} taqdim etadi.",
  },
  ka: {
    subject: "თქვენი შენაძენი Slovko-ში: {item}",
    heading: "გმადლობთ შენაძენისთვის",
    paid: "გადახდილია {date}: {item}, {amount}.",
    open: "ის უკვე გახსნილია თქვენს ანგარიშზე.",
    button: "Slovko-ზე გადასვლა",
    waiver:
      "გადახდამდე თქვენ ითხოვეთ, რომ წვდომა მაშინვე გახსნილიყო, და დაადასტურეთ, რომ ამის შემდეგ კარგავთ უფლებას, 14 დღის განმავლობაში უარი თქვათ ამ შენაძენზე. წვდომა გაიხსნა, როგორც კი გადახდა შესრულდა.",
    waiverPremium:
      "გადახდამდე თქვენ ითხოვეთ, რომ Premium მაშინვე ამოქმედებულიყო. თუ შეძენიდან 14 დღის განმავლობაში უარს იტყვით, დაგიბრუნდებათ პერიოდის გამოუყენებელი ნაწილი.",
    renews: "Premium ავტომატურად განახლდება, სანამ არ გააუქმებთ: {account} → {manage}.",
    receipt: "ქვითარს ცალკე წერილით გამოგიგზავნით Link: Slovko გადახდებს მისი მეშვეობით იღებს.",
    help: "გაქვთ კითხვა ან პრობლემა? უბრალოდ უპასუხეთ ამ წერილს.",
    provided: "Slovko-ს უზრუნველყოფს {seller}.",
  },
};

const fill = (text: string, vars: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => vars[key] ?? all);

/** What was bought, for the email: Premium on a plan, or courses paid once. */
export type Bought = { plan: "monthly" | "yearly" } | { courses: CourseId[] };

export function renderPurchaseEmail(o: {
  locale: Locale;
  bought: Bought;
  /** In the smallest unit, as Stripe gives it. */
  amount: number;
  currency: string;
  paidAt: Date;
  /** Where the button goes: the course's path, or /learn. */
  link: string;
  /** Sold through Link (Managed Payments), which sends the receipt. */
  managed: boolean;
}): RenderedEmail {
  const t = translator(o.locale);
  const words = copy[o.locale];
  const item =
    "plan" in o.bought
      ? `${t("nav.premium")} · ${t(o.bought.plan === "yearly" ? "pricing.yearly" : "pricing.monthly")}`
      : o.bought.courses.length === 1
        ? t("pricing.course", { level: courseById(o.bought.courses[0]).level })
        : t("pricing.bundle.title", { levels: o.bought.courses.map((c) => courseById(c).level).join(" + ") });
  // English as the site writes it: "30 November 2026".
  const tag = o.locale === "en" ? "en-GB" : o.locale;
  const amount = new Intl.NumberFormat(tag, { style: "currency", currency: o.currency.toUpperCase() }).format(o.amount / 100);
  const date = o.paidAt.toLocaleDateString(tag, { day: "numeric", month: "long", year: "numeric" });
  const site = new URL(o.link).origin;

  const paragraphs = [
    fill(words.paid, { item, amount, date }),
    words.open,
    "plan" in o.bought ? words.waiverPremium : words.waiver,
    ...("plan" in o.bought ? [fill(words.renews, { account: t("nav.account"), manage: t("account.manageBilling") })] : []),
    ...(o.managed ? [words.receipt] : []),
  ];
  const links = [
    [t("footer.terms"), `${site}/terms`],
    [t("footer.refunds"), `${site}/refunds`],
  ] as const;
  const subject = fill(words.subject, { item });
  const provided = fill(words.provided, { seller: sellerLine() });

  const text = [
    words.heading,
    "",
    ...paragraphs.flatMap((p) => [p, ""]),
    `${words.button}: ${o.link}`,
    "",
    ...links.map(([label, url]) => `${label}: ${url}`),
    "",
    words.help,
    "",
    "—",
    provided,
  ].join("\n");

  const p = (body: string, style = "") =>
    `<p style="margin:0 0 16px;font-family:${SANS};font-size:16px;line-height:1.55;color:${C.text};${style}">${body}</p>`;
  const html = `<!doctype html>
<html lang="${o.locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.page};-webkit-text-size-adjust:100%;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;">
<tr><td style="padding:0 4px 20px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="36" height="36" align="center" valign="middle" style="width:36px;height:36px;border-radius:18px;background:${C.lichen};color:${C.brand};font-family:${SERIF};font-size:18px;line-height:36px;">S</td>
<td style="padding-left:8px;font-family:${SERIF};font-size:24px;line-height:36px;color:${C.brand};letter-spacing:-0.3px;">slovko</td>
</tr></table>
</td></tr>
<tr><td style="background:${C.card};border:1px solid ${C.border};border-radius:16px;padding:32px 28px;">
<h1 style="margin:0 0 16px;font-family:${SERIF};font-size:26px;line-height:1.25;font-weight:500;color:${C.brand};">${esc(words.heading)}</h1>
${p(`<strong style="font-weight:600;">${esc(paragraphs[0])}</strong>`)}
${p(esc(paragraphs[1]), "margin-bottom:24px;")}
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td align="center" bgcolor="${C.brand}" style="border-radius:12px;background:${C.brand};">
<a href="${esc(o.link)}" style="display:inline-block;padding:14px 28px;font-family:${SANS};font-size:16px;font-weight:600;line-height:20px;color:${C.card};text-decoration:none;border-radius:12px;">${esc(words.button)}</a>
</td></tr></table>
<div style="margin-top:24px;padding-top:20px;border-top:1px solid ${C.border};">
${paragraphs
  .slice(2)
  .map((para) => p(esc(para), `font-size:14px;color:${C.muted};`))
  .join("\n")}
<p style="margin:0;font-family:${SANS};font-size:14px;line-height:1.5;">${links
    .map(([label, url]) => `<a href="${esc(url)}" style="color:${C.brand};font-weight:600;">${esc(label)}</a>`)
    .join(" · ")}</p>
</div>
</td></tr>
<tr><td style="padding:20px 4px 0;font-family:${SANS};font-size:13px;line-height:1.5;color:${C.muted};">
<p style="margin:0 0 12px;">${esc(words.help)}</p>
<p style="margin:0;">${esc(provided)}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
  return { subject, text, html };
}
