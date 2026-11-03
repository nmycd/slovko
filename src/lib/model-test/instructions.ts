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
  // A2 mock 1 (a2-mock-1.ts): its parts, tasks and writing criteria.
  "Reading and grammar": {
    uk: "Читання і граматика",
    ru: "Чтение и грамматика",
    uz: "Oʻqish va grammatika",
    ka: "კითხვა და გრამატიკა",
  },
  "Listening": {
    uk: "Аудіювання",
    ru: "Аудирование",
    uz: "Tinglab tushunish",
    ka: "მოსმენა",
  },
  "Writing": {
    uk: "Письмо",
    ru: "Письмо",
    uz: "Yozish",
    ka: "წერა",
  },
  "Read notices A–D and sentences 1–5. For each sentence, pick the notice it belongs to. One notice goes with two sentences. Sentence 0 is the example.": {
    uk: "Прочитайте оголошення A–D і речення 1–5. До кожного речення виберіть оголошення, до якого воно належить. Одне оголошення підходить до двох речень. Речення 0 — приклад.",
    ru: "Прочитайте объявления A–D и предложения 1–5. Для каждого предложения выберите объявление, к которому оно относится. Одно объявление подходит к двум предложениям. Предложение 0 — пример.",
    uz: "A–D eʼlonlarni va 1–5 gaplarni oʻqing. Har bir gap uchun u tegishli boʻlgan eʼlonni tanlang. Bitta eʼlon ikkita gapga mos keladi. 0-gap — namuna.",
    ka: "წაიკითხეთ განცხადებები A–D და წინადადებები 1–5. თითოეული წინადადებისთვის აირჩიეთ განცხადება, რომელსაც ის ეკუთვნის. ერთი განცხადება ორ წინადადებას ეკუთვნის. წინადადება 0 ნიმუშია.",
  },
  "Read the e-mail Lucia wrote to Emma. For each question, pick the right answer: A, B or C. Question 0 is the example.": {
    uk: "Прочитайте листа, якого Луція написала Еммі. До кожного запитання виберіть правильну відповідь: A, B або C. Запитання 0 — приклад.",
    ru: "Прочитайте письмо, которое Луция написала Эмме. На каждый вопрос выберите правильный ответ: A, B или C. Вопрос 0 — пример.",
    uz: "Lusiya Emmaga yozgan elektron xatni oʻqing. Har bir savolga toʻgʻri javobni tanlang: A, B yoki C. 0-savol — namuna.",
    ka: "წაიკითხეთ ელფოსტა, რომელიც ლუციამ ემას მისწერა. თითოეულ კითხვაზე აირჩიეთ სწორი პასუხი: A, B ან C. კითხვა 0 ნიმუშია.",
  },
  "Emma is at the pharmacy. Put the words in brackets into the right form.": {
    uk: "Емма в аптеці. Поставте слова в дужках у правильну форму.",
    ru: "Эмма в аптеке. Поставьте слова в скобках в правильную форму.",
    uz: "Emma dorixonada. Qavs ichidagi soʻzlarni toʻgʻri shaklga keltiring.",
    ka: "ემა აფთიაქშია. ფრჩხილებში მოცემული სიტყვები სწორ ფორმაში ჩასვით.",
  },
  "Read ads 1–4 and A–F. For each ad 1–4, pick the ad A–F that goes with it. Two of the ads A–F aren't needed.": {
    uk: "Прочитайте оголошення 1–4 і A–F. До кожного оголошення 1–4 виберіть оголошення A–F, яке йому відповідає. Два оголошення A–F зайві.",
    ru: "Прочитайте объявления 1–4 и A–F. К каждому объявлению 1–4 выберите объявление A–F, которое ему подходит. Два объявления A–F лишние.",
    uz: "1–4 va A–F eʼlonlarni oʻqing. Har bir 1–4 eʼlonga mos keladigan A–F eʼlonni tanlang. A–F eʼlonlardan ikkitasi ortiqcha.",
    ka: "წაიკითხეთ განცხადებები 1–4 და A–F. თითოეული განცხადებისთვის 1–4 აირჩიეთ შესაბამისი განცხადება A–F. A–F განცხადებებიდან ორი ზედმეტია.",
  },
  "Listen to six short recordings and pick a sentence A–L for each. Six of the sentences aren't needed. You'll hear each recording twice.": {
    uk: "Прослухайте шість коротких записів і до кожного виберіть речення A–L. Шість речень зайві. Кожен запис ви почуєте двічі.",
    ru: "Прослушайте шесть коротких записей и к каждой выберите предложение A–L. Шесть предложений лишние. Каждую запись вы услышите дважды.",
    uz: "Oltita qisqa yozuvni tinglang va har biriga A–L gaplardan birini tanlang. Oltita gap ortiqcha. Har bir yozuvni ikki marta eshitasiz.",
    ka: "მოისმინეთ ექვსი მოკლე ჩანაწერი და თითოეულს შეუსაბამეთ წინადადება A–L. ექვსი წინადადება ზედმეტია. თითოეულ ჩანაწერს ორჯერ მოისმენთ.",
  },
  "Listen to four announcements A–D. Answer the questions with one word or number in the right form. You'll hear each announcement twice. Question 0 is the example.": {
    uk: "Прослухайте чотири оголошення A–D. Дайте відповідь на запитання одним словом або числом у правильній формі. Кожне оголошення ви почуєте двічі. Запитання 0 — приклад.",
    ru: "Прослушайте четыре объявления A–D. Ответьте на вопросы одним словом или числом в правильной форме. Каждое объявление вы услышите дважды. Вопрос 0 — пример.",
    uz: "A–D toʻrtta eʼlonni tinglang. Savollarga toʻgʻri shakldagi bitta soʻz yoki son bilan javob bering. Har bir eʼlonni ikki marta eshitasiz. 0-savol — namuna.",
    ka: "მოისმინეთ ოთხი განცხადება A–D. კითხვებს უპასუხეთ ერთი სიტყვით ან რიცხვით, სწორი ფორმით. თითოეულ განცხადებას ორჯერ მოისმენთ. კითხვა 0 ნიმუშია.",
  },
  "Listen to five short conversations. Pick what the person says next: A, B or C. You'll hear each conversation twice.": {
    uk: "Прослухайте п'ять коротких розмов. Виберіть, що людина скаже далі: A, B чи C. Кожну розмову ви почуєте двічі.",
    ru: "Прослушайте пять коротких разговоров. Выберите, что человек скажет дальше: A, B или C. Каждый разговор вы услышите дважды.",
    uz: "Beshta qisqa suhbatni tinglang. Odam keyin nima deyishini tanlang: A, B yoki C. Har bir suhbatni ikki marta eshitasiz.",
    ka: "მოისმინეთ ხუთი მოკლე საუბარი. აირჩიეთ, რას იტყვის ადამიანი შემდეგ: A, B თუ C. თითოეულ საუბარს ორჯერ მოისმენთ.",
  },
  "Listen to Marek and Emma talking. Is each sentence right (A) or wrong (B)? You'll hear the conversation twice. Sentence 0 is the example.": {
    uk: "Прослухайте розмову Марека й Емми. Кожне речення правильне (A) чи неправильне (B)? Розмову ви почуєте двічі. Речення 0 — приклад.",
    ru: "Прослушайте разговор Марека и Эммы. Каждое предложение верно (A) или неверно (B)? Разговор вы услышите дважды. Предложение 0 — пример.",
    uz: "Marek va Emmaning suhbatini tinglang. Har bir gap toʻgʻrimi (A) yoki notoʻgʻrimi (B)? Suhbatni ikki marta eshitasiz. 0-gap — namuna.",
    ka: "მოისმინეთ მარეკისა და ემას საუბარი. თითოეული წინადადება სწორია (A) თუ არასწორი (B)? საუბარს ორჯერ მოისმენთ. წინადადება 0 ნიმუშია.",
  },
  "Describe the picture in 50–60 words, in full sentences, answering the questions.": {
    uk: "Опишіть малюнок 50–60 словами, повними реченнями, відповідаючи на запитання.",
    ru: "Опишите картинку в 50–60 словах, полными предложениями, отвечая на вопросы.",
    uz: "Rasmni 50–60 soʻz bilan, toʻliq gaplarda, savollarga javob berib tasvirlang.",
    ka: "აღწერეთ სურათი 50–60 სიტყვით, სრული წინადადებებით, და უპასუხეთ კითხვებს.",
  },
  "Answer Lucia's e-mail in 70–80 words, answering all her questions.": {
    uk: "Напишіть відповідь на листа Луції обсягом 70–80 слів, відповівши на всі її запитання.",
    ru: "Напишите ответ на письмо Луции в 70–80 словах, ответив на все её вопросы.",
    uz: "Lusiyaning xatiga 70–80 soʻzdan iborat javob yozing va uning barcha savollariga javob bering.",
    ka: "დაწერეთ პასუხი ლუციას წერილზე 70–80 სიტყვით და უპასუხეთ მის ყველა კითხვას.",
  },
  "Says who the people are and what they're doing": {
    uk: "Сказано, хто люди на малюнку і що вони роблять",
    ru: "Сказано, кто люди на картинке и что они делают",
    uz: "Rasmdagi odamlar kimligi va nima qilayotgani aytilgan",
    ka: "ნათქვამია, ვინ არიან სურათზე გამოსახული ადამიანები და რას აკეთებენ",
  },
  "Says where they are and why": {
    uk: "Сказано, де вони і чому",
    ru: "Сказано, где они и почему",
    uz: "Ular qayerda ekani va nima uchun u yerdaligi aytilgan",
    ka: "ნათქვამია, სად არიან და რატომ",
  },
  "Says where they were before and what they did": {
    uk: "Сказано, де вони були раніше і що робили",
    ru: "Сказано, где они были раньше и что делали",
    uz: "Ular avval qayerda boʻlgani va nima qilgani aytilgan",
    ka: "ნათქვამია, სად იყვნენ მანამდე და რას აკეთებდნენ",
  },
  "Uses the present for the picture and the past for before": {
    uk: "Теперішній час — для того, що на малюнку, минулий — для того, що було раніше",
    ru: "Настоящее время — для того, что на картинке, прошедшее — для того, что было раньше",
    uz: "Rasmdagi narsalar uchun hozirgi zamon, avval boʻlgan narsalar uchun oʻtgan zamon ishlatilgan",
    ka: "სურათზე გამოსახულისთვის გამოყენებულია აწმყო დრო, მანამდე მომხდარისთვის — წარსული დრო",
  },
  "50–60 words, full sentences": {
    uk: "50–60 слів, повні речення",
    ru: "50–60 слов, полные предложения",
    uz: "50–60 soʻz, toʻliq gaplar",
    ka: "50–60 სიტყვა, სრული წინადადებები",
  },
  "Greets Lucia and signs off": {
    uk: "Є привітання до Луції і прощання в кінці",
    ru: "Есть приветствие Луции и прощание в конце",
    uz: "Lusiyaga salom berilgan va oxirida xayrlashilgan",
    ka: "ლუციასთან მისალმება და ბოლოს დამშვიდობება",
  },
  "Says where they're from and why they live in Slovakia": {
    uk: "Сказано, звідки ви і чому живете в Словаччині",
    ru: "Сказано, откуда вы и почему живёте в Словакии",
    uz: "Qayerdan ekaningiz va nega Slovakiyada yashashingiz aytilgan",
    ka: "ნათქვამია, საიდან ხართ და რატომ ცხოვრობთ სლოვაკეთში",
  },
  "Says how long they've lived here": {
    uk: "Сказано, як довго ви тут живете",
    ru: "Сказано, как долго вы здесь живёте",
    uz: "Bu yerda qancha vaqtdan beri yashayotganingiz aytilgan",
    ka: "ნათქვამია, რამდენი ხანია აქ ცხოვრობთ",
  },
  "Says what they like here and what they miss from home": {
    uk: "Сказано, що вам тут подобається і чого вам бракує з дому",
    ru: "Сказано, что вам здесь нравится и чего не хватает из дома",
    uz: "Bu yerda sizga nima yoqishi va uyingizdan nimani sogʻinishingiz aytilgan",
    ka: "ნათქვამია, რა მოგწონთ აქ და რა გენატრებათ სახლიდან",
  },
  "Says what they do at the weekend": {
    uk: "Сказано, що ви робите на вихідних",
    ru: "Сказано, что вы делаете в выходные",
    uz: "Dam olish kunlari nima qilishingiz aytilgan",
    ka: "ნათქვამია, რას აკეთებთ შაბათ-კვირას",
  },
  "Uses the past for what happened and the present for now": {
    uk: "Минулий час — для того, що було, теперішній — для того, що зараз",
    ru: "Прошедшее время — для того, что было, настоящее — для того, что сейчас",
    uz: "Boʻlib oʻtgan narsalar uchun oʻtgan zamon, hozirgisi uchun hozirgi zamon ishlatilgan",
    ka: "მომხდარისთვის გამოყენებულია წარსული დრო, ახლანდელისთვის — აწმყო დრო",
  },
  "70–80 words, full sentences": {
    uk: "70–80 слів, повні речення",
    ru: "70–80 слов, полные предложения",
    uz: "70–80 soʻz, toʻliq gaplar",
    ka: "70–80 სიტყვა, სრული წინადადებები",
  },
  // A2 mock 2 (a2-mock-2.ts): its new tasks and writing criteria (the rest it shares with mock 1).
  "Emma is at the post office. Put the words in brackets into the right form.": {
    uk: "Емма на пошті. Поставте слова в дужках у правильну форму.",
    ru: "Эмма на почте. Поставьте слова в скобках в правильную форму.",
    uz: "Emma pochtada. Qavs ichidagi soʻzlarni toʻgʻri shaklga keltiring.",
    ka: "ემა ფოსტაშია. ფრჩხილებში მოცემული სიტყვები სწორ ფორმაში ჩასვით.",
  },
  "Listen to Tomáš and Emma talking. Is each sentence right (A) or wrong (B)? You'll hear the conversation twice. Sentence 0 is the example.": {
    uk: "Прослухайте розмову Томаша й Емми. Кожне речення правильне (A) чи неправильне (B)? Розмову ви почуєте двічі. Речення 0 — приклад.",
    ru: "Прослушайте разговор Томаша и Эммы. Каждое предложение верно (A) или неверно (B)? Разговор вы услышите дважды. Предложение 0 — пример.",
    uz: "Tomash va Emmaning suhbatini tinglang. Har bir gap toʻgʻrimi (A) yoki notoʻgʻrimi (B)? Suhbatni ikki marta eshitasiz. 0-gap — namuna.",
    ka: "მოისმინეთ ტომაშისა და ემას საუბარი. თითოეული წინადადება სწორია (A) თუ არასწორი (B)? საუბარს ორჯერ მოისმენთ. წინადადება 0 ნიმუშია.",
  },
  "Answer Tomáš's e-mail in 70–80 words, answering all his questions.": {
    uk: "Напишіть відповідь на листа Томаша обсягом 70–80 слів, відповівши на всі його запитання.",
    ru: "Напишите ответ на письмо Томаша в 70–80 словах, ответив на все его вопросы.",
    uz: "Tomashning xatiga 70–80 soʻzdan iborat javob yozing va uning barcha savollariga javob bering.",
    ka: "დაწერეთ პასუხი ტომაშის წერილზე 70–80 სიტყვით და უპასუხეთ მის ყველა კითხვას.",
  },
  "Greets Tomáš and signs off": {
    uk: "Є привітання до Томаша і прощання в кінці",
    ru: "Есть приветствие Томашу и прощание в конце",
    uz: "Tomashga salom berilgan va oxirida xayrlashilgan",
    ka: "ტომაშთან მისალმება და ბოლოს დამშვიდობება",
  },
  "Says what happened and what the doctor said": {
    uk: "Сказано, що сталося і що сказав лікар",
    ru: "Сказано, что случилось и что сказал врач",
    uz: "Nima boʻlgani va shifokor nima degani aytilgan",
    ka: "ნათქვამია, რა მოხდა და რა თქვა ექიმმა",
  },
  "Says whether they need anything, and what": {
    uk: "Сказано, чи вам щось потрібно і що саме",
    ru: "Сказано, нужно ли вам что-нибудь и что именно",
    uz: "Sizga biror narsa kerakmi yoki yoʻqmi va aynan nima kerakligi aytilgan",
    ka: "ნათქვამია, გჭირდებათ თუ არა რამე და კონკრეტულად რა",
  },
  "Says when they'll be back at work": {
    uk: "Сказано, коли ви повернетеся на роботу",
    ru: "Сказано, когда вы вернётесь на работу",
    uz: "Ishga qachon qaytishingiz aytilgan",
    ka: "ნათქვამია, როდის დაბრუნდებით სამსახურში",
  },
  "Says whether they'll go to the cinema on Saturday": {
    uk: "Сказано, чи підете ви в суботу в кіно",
    ru: "Сказано, пойдёте ли вы в субботу в кино",
    uz: "Shanba kuni kinoteatrga borasizmi yoki yoʻqmi, aytilgan",
    ka: "ნათქვამია, წახვალთ თუ არა შაბათს კინოში",
  },
};

/** An instruction in the learner's language, or the English when it has no translation (yet). */
export const instruction = (en: string, locale: Locale): string =>
  (locale !== "en" && INSTRUCTIONS[en]?.[locale]) || en;

/** The English instructions without a translation in some language (for a check). */
export const untranslated = (texts: string[]): string[] =>
  texts.filter((en) => (["uk", "ru", "uz", "ka"] as const).some((l) => !INSTRUCTIONS[en]?.[l]));
