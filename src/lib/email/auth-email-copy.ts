import type { Locale } from "@/lib/i18n/locales";

// The words of the sign-in emails Supabase asks us to send (auth-email.ts), in
// each learner's language. `{email}` is the address the email goes to.
// uz and ka still want a native speaker's read, as the site's own do.

/** Which email: confirm a new account, a link that signs in, or a new password. */
export type AuthEmailKind = "confirm" | "signIn" | "reset";

type KindCopy = {
  subject: string;
  /** The line inboxes show after the subject. */
  preview: string;
  heading: string;
  body: string;
  button: string;
  /** For whoever didn't ask for it. */
  ignore: string;
};

export type AuthEmailCopy = Record<AuthEmailKind, KindCopy> & {
  once: string;
  fallback: string;
  tagline: string;
};

export const authEmailCopy: Record<Locale, AuthEmailCopy> = {
  en: {
    confirm: {
      subject: "Confirm your email for Slovko",
      preview: "One tap, and your account is ready.",
      heading: "Confirm your email",
      body: "Tap the button to confirm {email}. Then your account is ready, and your first lesson is waiting.",
      button: "Confirm email",
      ignore: "If you didn't sign up for Slovko, ignore this email.",
    },
    signIn: {
      subject: "Your link to sign in to Slovko",
      preview: "Tap to sign in.",
      heading: "Sign in to Slovko",
      body: "Tap the button to sign in as {email}.",
      button: "Sign in",
      ignore: "If you didn't ask to sign in, ignore this email.",
    },
    reset: {
      subject: "A new password for Slovko",
      preview: "Choose a new password.",
      heading: "Choose a new password",
      body: "Tap the button to choose a new password for {email}.",
      button: "Choose a new password",
      ignore: "If you didn't ask for this, ignore this email. Your password stays as it is.",
    },
    once: "The link works only once.",
    fallback: "If the button doesn't work, copy this link into your browser:",
    tagline: "Learn Slovak in your own language.",
  },
  uk: {
    confirm: {
      subject: "Підтвердьте пошту для Slovko",
      preview: "Один дотик, і акаунт готовий.",
      heading: "Підтвердьте пошту",
      body: "Натисніть кнопку, щоб підтвердити {email}. Тоді ваш акаунт буде готовий, а перший урок уже чекає.",
      button: "Підтвердити пошту",
      ignore: "Якщо ви не реєструвалися в Slovko, просто не зважайте на цей лист.",
    },
    signIn: {
      subject: "Посилання для входу в Slovko",
      preview: "Натисніть, щоб увійти.",
      heading: "Вхід у Slovko",
      body: "Натисніть кнопку, щоб увійти як {email}.",
      button: "Увійти",
      ignore: "Якщо ви не намагалися увійти, просто не зважайте на цей лист.",
    },
    reset: {
      subject: "Новий пароль для Slovko",
      preview: "Виберіть новий пароль.",
      heading: "Виберіть новий пароль",
      body: "Натисніть кнопку, щоб вибрати новий пароль для {email}.",
      button: "Вибрати новий пароль",
      ignore: "Якщо ви цього не просили, не зважайте на цей лист: ваш пароль не зміниться.",
    },
    once: "Посилання спрацює лише один раз.",
    fallback: "Якщо кнопка не працює, скопіюйте це посилання в браузер:",
    tagline: "Вивчайте словацьку рідною мовою.",
  },
  ru: {
    confirm: {
      subject: "Подтвердите почту для Slovko",
      preview: "Одно касание, и аккаунт готов.",
      heading: "Подтвердите почту",
      body: "Нажмите кнопку, чтобы подтвердить {email}. После этого ваш аккаунт будет готов, а первый урок уже ждёт.",
      button: "Подтвердить почту",
      ignore: "Если вы не регистрировались в Slovko, просто не обращайте внимания на это письмо.",
    },
    signIn: {
      subject: "Ссылка для входа в Slovko",
      preview: "Нажмите, чтобы войти.",
      heading: "Вход в Slovko",
      body: "Нажмите кнопку, чтобы войти как {email}.",
      button: "Войти",
      ignore: "Если вы не пытались войти, просто не обращайте внимания на это письмо.",
    },
    reset: {
      subject: "Новый пароль для Slovko",
      preview: "Выберите новый пароль.",
      heading: "Выберите новый пароль",
      body: "Нажмите кнопку, чтобы выбрать новый пароль для {email}.",
      button: "Выбрать новый пароль",
      ignore: "Если вы этого не просили, не обращайте внимания на это письмо: ваш пароль не изменится.",
    },
    once: "Ссылка сработает только один раз.",
    fallback: "Если кнопка не работает, скопируйте эту ссылку в браузер:",
    tagline: "Учите словацкий на родном языке.",
  },
  uz: {
    confirm: {
      subject: "Slovko uchun elektron pochtangizni tasdiqlang",
      preview: "Bir bosish, va hisobingiz tayyor.",
      heading: "Elektron pochtangizni tasdiqlang",
      body: "{email} manzilini tasdiqlash uchun tugmani bosing. Shundan soʻng hisobingiz tayyor boʻladi, birinchi dars esa sizni kutmoqda.",
      button: "Pochtani tasdiqlash",
      ignore: "Agar Slovkoda roʻyxatdan oʻtmagan boʻlsangiz, bu xatga eʼtibor bermang.",
    },
    signIn: {
      subject: "Slovkoga kirish havolasi",
      preview: "Kirish uchun bosing.",
      heading: "Slovkoga kirish",
      body: "{email} sifatida kirish uchun tugmani bosing.",
      button: "Kirish",
      ignore: "Agar kirishni soʻramagan boʻlsangiz, bu xatga eʼtibor bermang.",
    },
    reset: {
      subject: "Slovko uchun yangi parol",
      preview: "Yangi parol tanlang.",
      heading: "Yangi parol tanlang",
      body: "{email} uchun yangi parol tanlash uchun tugmani bosing.",
      button: "Yangi parol tanlash",
      ignore: "Agar buni soʻramagan boʻlsangiz, bu xatga eʼtibor bermang: parolingiz oʻzgarmaydi.",
    },
    once: "Havola faqat bir marta ishlaydi.",
    fallback: "Agar tugma ishlamasa, ushbu havolani brauzerga nusxalang:",
    tagline: "Slovak tilini ona tilingizda oʻrganing.",
  },
  ka: {
    confirm: {
      subject: "დაადასტურეთ ელფოსტა Slovko-სთვის",
      preview: "ერთი შეხება და ანგარიში მზადაა.",
      heading: "დაადასტურეთ ელფოსტა",
      body: "დააჭირეთ ღილაკს, რომ დაადასტუროთ {email}. ამის შემდეგ ანგარიში მზად იქნება, პირველი გაკვეთილი კი უკვე გელოდებათ.",
      button: "ელფოსტის დადასტურება",
      ignore: "თუ Slovko-ზე არ დარეგისტრირებულხართ, ყურადღებას ნუ მიაქცევთ ამ წერილს.",
    },
    signIn: {
      subject: "Slovko-ში შესვლის ბმული",
      preview: "დააჭირეთ შესასვლელად.",
      heading: "Slovko-ში შესვლა",
      body: "დააჭირეთ ღილაკს, რომ შეხვიდეთ როგორც {email}.",
      button: "შესვლა",
      ignore: "თუ შესვლა არ გითხოვიათ, ყურადღებას ნუ მიაქცევთ ამ წერილს.",
    },
    reset: {
      subject: "ახალი პაროლი Slovko-სთვის",
      preview: "აირჩიეთ ახალი პაროლი.",
      heading: "აირჩიეთ ახალი პაროლი",
      body: "დააჭირეთ ღილაკს და აირჩიეთ ახალი პაროლი ანგარიშისთვის {email}.",
      button: "ახალი პაროლის არჩევა",
      ignore: "თუ ეს არ გითხოვიათ, ყურადღებას ნუ მიაქცევთ ამ წერილს: თქვენი პაროლი არ შეიცვლება.",
    },
    once: "ბმული მხოლოდ ერთხელ იმუშავებს.",
    fallback: "თუ ღილაკი არ მუშაობს, დააკოპირეთ ეს ბმული ბრაუზერში:",
    tagline: "ისწავლეთ სლოვაკური მშობლიურ ენაზე.",
  },
};
