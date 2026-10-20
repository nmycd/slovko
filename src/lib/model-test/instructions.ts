import type { Locale } from "@/lib/i18n/locales";

// A model test's instructions in the learner's language (its tasks' `taskEn` and the
// compare task's `note`), keyed by the English they translate: when the English changes,
// its old translation no longer matches and the English shows until it's translated
// again. The terms and names follow src/lib/course/TRANSLATING.md.

type Translations = Partial<Record<Exclude<Locale, "en">, string>>;

const INSTRUCTIONS: Record<string, Translations> = {
  "Read notices A–H and sentences 1–8. For each sentence, pick the notice it belongs to. Notice A and sentence 8 are the example.": {
    uk: "Прочитайте оголошення A–H і речення 1–8. До кожного речення виберіть оголошення, до якого воно належить. Оголошення A і речення 8 — приклад.",
    ru: "Прочитайте объявления A–H и предложения 1–8. Для каждого предложения выберите объявление, к которому оно относится. Объявление A и предложение 8 — пример.",
    uz: "A–H eʼlonlarni va 1–8 gaplarni oʻqing. Har bir gap uchun u tegishli boʻlgan eʼlonni tanlang. A eʼlon va 8-gap — namuna.",
    ka: "წაიკითხეთ განცხადებები A–H და წინადადებები 1–8. თითოეული წინადადებისთვის აირჩიეთ განცხადება, რომელსაც ის ეკუთვნის. განცხადება A და წინადადება 8 ნიმუშია.",
  },
  "Ask about the underlined words.": {
    uk: "Поставте запитання до підкреслених слів.",
    ru: "Задайте вопрос к подчёркнутым словам.",
    uz: "Tagiga chizilgan soʻzlarga savol bering.",
    ka: "დასვით კითხვა ხაზგასმულ სიტყვებზე.",
  },
  "Read the text about Petra Bartošová and fill in the form for her.": {
    uk: "Прочитайте текст про Петру Бартошову й заповніть її анкету.",
    ru: "Прочитайте текст о Петре Бартошовой и заполните её анкету.",
    uz: "Petra Bartoshova haqidagi matnni oʻqing va uning anketasini toʻldiring.",
    ka: "წაიკითხეთ ტექსტი პეტრა ბარტოშოვაზე და შეავსეთ მისი ანკეტა.",
  },
  "Put the verbs into the past tense.": {
    uk: "Поставте дієслова в минулий час.",
    ru: "Поставьте глаголы в прошедшее время.",
    uz: "Feʼllarni oʻtgan zamonga qoʻying.",
    ka: "გადაიყვანეთ ზმნები წარსულ დროში.",
  },
  "Which word doesn't belong in the group?": {
    uk: "Яке слово в групі зайве?",
    ru: "Какое слово в группе лишнее?",
    uz: "Qaysi soʻz guruhga mos kelmaydi?",
    ka: "რომელი სიტყვა არ ეკუთვნის ჯგუფს?",
  },
  "Fill in the adjective in the right form, minding the gender.": {
    uk: "Впишіть прикметник у правильній формі, зважаючи на рід.",
    ru: "Впишите прилагательное в правильной форме, учитывая род.",
    uz: "Sifatni toʻgʻri shaklda yozing: slovak tilida sifat otning jinsiga (erkak, ayol yoki oʻrta jins) moslashadi.",
    ka: "ჩაწერეთ ზედსართავი სწორი ფორმით: სლოვაკურში ზედსართავი არსებითი სახელის სქესს (მამრობითს, მდედრობითს ან საშუალოს) ეთანხმება.",
  },
  "Who or what has least of it takes the plain form, the middle one the comparative, and the one with most the superlative.": {
    uk: "Хто чи що має цієї ознаки найменше, отримує звичайну форму, середній — вищий ступінь, а той, у кого її найбільше, — найвищий.",
    ru: "Тот, у кого этого признака меньше всего, получает обычную форму, средний — сравнительную степень, а тот, у кого его больше всего, — превосходную.",
    uz: "Bu belgi eng kam boʻlganiga oddiy shakl, oʻrtadagisiga qiyosiy daraja, eng koʻp boʻlganiga orttirma daraja yoziladi.",
    ka: "ვისაც ან რასაც ეს ნიშანი ყველაზე ნაკლებად აქვს, ძირითად ფორმას იღებს, შუაში მყოფი — შედარებით ხარისხს, ხოლო ვისაც ყველაზე მეტად აქვს — აღმატებით ხარისხს.",
  },
  "Choose the right modal verb.": {
    uk: "Виберіть правильне модальне дієслово.",
    ru: "Выберите правильный модальный глагол.",
    uz: "Toʻgʻri modal feʼlni tanlang.",
    ka: "აირჩიეთ სწორი მოდალური ზმნა.",
  },
  "Read the e-mail Lucia wrote to Emma. Is each sentence right (A), wrong (B), or not in the text (C)?": {
    uk: "Прочитайте листа, якого Луція написала Еммі. Кожне речення правильне (A), неправильне (B) чи про це в тексті нічого немає (C)?",
    ru: "Прочитайте письмо, которое Луция написала Эмме. Каждое предложение верно (A), неверно (B) или об этом в тексте ничего нет (C)?",
    uz: "Lusiya Emmaga yozgan elektron xatni oʻqing. Har bir gap toʻgʻrimi (A), notoʻgʻrimi (B) yoki matnda bu haqda aytilmaganmi (C)?",
    ka: "წაიკითხეთ ელფოსტა, რომელიც ლუციამ ემას მისწერა. თითოეული წინადადება სწორია (A), არასწორია (B), თუ ტექსტში ამაზე არაფერი წერია (C)?",
  },
  "Fill in the negative.": {
    uk: "Впишіть заперечну форму.",
    ru: "Впишите отрицательную форму.",
    uz: "Inkor shaklini yozing.",
    ka: "ჩაწერეთ უარყოფითი ფორმა.",
  },
  "Choose the right reply.": {
    uk: "Виберіть доречну відповідь.",
    ru: "Выберите подходящий ответ.",
    uz: "Mos javobni tanlang.",
    ka: "აირჩიეთ შესაფერისი პასუხი.",
  },
  "Put the words in brackets into the right form.": {
    uk: "Поставте слова в дужках у правильну форму.",
    ru: "Поставьте слова в скобках в правильную форму.",
    uz: "Qavs ichidagi soʻzlarni toʻgʻri shaklga keltiring.",
    ka: "ფრჩხილებში მოცემული სიტყვები სწორ ფორმაში ჩასვით.",
  },
  "Where would you see these signs?": {
    uk: "Де ви побачили б ці написи?",
    ru: "Где можно увидеть эти надписи?",
    uz: "Bu yozuvlarni qayerda koʻrish mumkin?",
    ka: "სად შეიძლება ნახოთ ეს წარწერები?",
  },
  "What do these signs mean?": {
    uk: "Що означають ці знаки?",
    ru: "Что означают эти знаки?",
    uz: "Bu belgilar nimani anglatadi?",
    ka: "რას ნიშნავს ეს ნიშნები?",
  },
};

/** An instruction in the learner's language, or the English when it has no translation (yet). */
export const instruction = (en: string, locale: Locale): string =>
  (locale !== "en" && INSTRUCTIONS[en]?.[locale]) || en;

/** The English instructions without a translation in some language (for a check). */
export const untranslated = (texts: string[]): string[] =>
  texts.filter((en) => (["uk", "ru", "uz", "ka"] as const).some((l) => !INSTRUCTIONS[en]?.[l]));
