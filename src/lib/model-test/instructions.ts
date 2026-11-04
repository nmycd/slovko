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
  },  // B1 mock 1 (b1-mock-1.ts): its tasks and writing criteria (the part titles it shares with the A2 mocks).
  "Five people are looking for work. Read what they say about themselves (1–5) and texts A–G, in which people describe their working day. For each person, pick the text about the job that would suit them best. Two of the texts aren't needed.": {
    uk: "П'ятеро людей шукають роботу. Прочитайте, що вони розповідають про себе (1–5), і тексти A–G, у яких люди описують свій робочий день. До кожної людини виберіть текст про роботу, яка підійшла б їй найкраще. Два тексти зайві.",
    ru: "Пять человек ищут работу. Прочитайте, что они рассказывают о себе (1–5), и тексты A–G, в которых люди описывают свой рабочий день. Для каждого человека выберите текст о работе, которая подошла бы ему лучше всего. Два текста лишние.",
    uz: "Besh kishi ish qidirmoqda. Ular oʻzlari haqida nima deyishini (1–5) va odamlar oʻz ish kunini tasvirlaydigan A–G matnlarni oʻqing. Har bir kishi uchun unga eng mos keladigan ish haqidagi matnni tanlang. Ikkita matn ortiqcha.",
    ka: "ხუთი ადამიანი სამსახურს ეძებს. წაიკითხეთ, რას ამბობენ ისინი საკუთარ თავზე (1–5), და ტექსტები A–G, რომლებშიც ადამიანები თავიანთ სამუშაო დღეს აღწერენ. თითოეული ადამიანისთვის აირჩიეთ ტექსტი იმ სამუშაოზე, რომელიც მას ყველაზე მეტად მოერგებოდა. ორი ტექსტი ზედმეტია.",
  },
  "Read the e-mail. For each question, pick the right answer: A, B, C or D.": {
    uk: "Прочитайте листа. До кожного запитання виберіть правильну відповідь: A, B, C або D.",
    ru: "Прочитайте письмо. На каждый вопрос выберите правильный ответ: A, B, C или D.",
    uz: "Elektron xatni oʻqing. Har bir savolga toʻgʻri javobni tanlang: A, B, C yoki D.",
    ka: "წაიკითხეთ ელფოსტა. თითოეულ კითხვაზე აირჩიეთ სწორი პასუხი: A, B, C ან D.",
  },
  "Read the review. For each question, pick the right answer: A, B, C or D.": {
    uk: "Прочитайте відгук. До кожного запитання виберіть правильну відповідь: A, B, C або D.",
    ru: "Прочитайте отзыв. На каждый вопрос выберите правильный ответ: A, B, C или D.",
    uz: "Sharhni oʻqing. Har bir savolga toʻgʻri javobni tanlang: A, B, C yoki D.",
    ka: "წაიკითხეთ შეფასება. თითოეულ კითხვაზე აირჩიეთ სწორი პასუხი: A, B, C ან D.",
  },
  "Read the programme. For each question, pick the right answer: A, B, C or D.": {
    uk: "Прочитайте програму. До кожного запитання виберіть правильну відповідь: A, B, C або D.",
    ru: "Прочитайте программу. На каждый вопрос выберите правильный ответ: A, B, C или D.",
    uz: "Dasturni oʻqing. Har bir savolga toʻgʻri javobni tanlang: A, B, C yoki D.",
    ka: "წაიკითხეთ პროგრამა. თითოეულ კითხვაზე აირჩიეთ სწორი პასუხი: A, B, C ან D.",
  },
  "Marek tells the magazine Bodka how he opened his bistro. A part of each sentence is missing: pick the part A–G that belongs in it. Use each part only once. Sentence 0 is the example.": {
    uk: "Марек розповідає журналу «Бодка», як відкрив своє бістро. У кожному реченні бракує частини: виберіть частину A–G, яка до нього належить. Кожну частину використайте лише один раз. Речення 0 — приклад.",
    ru: "Марек рассказывает журналу «Бодка», как открыл своё бистро. В каждом предложении не хватает части: выберите часть A–G, которая к нему относится. Каждую часть используйте только один раз. Предложение 0 — пример.",
    uz: "Marek «Bodka» jurnaliga oʻz bistrosini qanday ochganini aytib bermoqda. Har bir gapda bir qism yetishmaydi: unga tegishli A–G qismni tanlang. Har bir qismdan faqat bir marta foydalaning. 0-gap — namuna.",
    ka: "მარეკი ჟურნალ „ბოდკას“ უყვება, როგორ გახსნა თავისი ბისტრო. თითოეულ წინადადებას ნაწილი აკლია: აირჩიეთ ნაწილი A–G, რომელიც მას ეკუთვნის. თითოეული ნაწილი მხოლოდ ერთხელ გამოიყენეთ. წინადადება 0 ნიმუშია.",
  },
  "Read the text about weekend cottages. For each sentence, pick whether it's true or false according to the text. Sentence 0 is the example.": {
    uk: "Прочитайте текст про дачі. Для кожного речення виберіть, правда це чи неправда згідно з текстом. Речення 0 — приклад.",
    ru: "Прочитайте текст о дачах. Для каждого предложения выберите, правда это или неправда согласно тексту. Предложение 0 — пример.",
    uz: "Dala hovlilar haqidagi matnni oʻqing. Har bir gap uchun matnga koʻra u toʻgʻrimi yoki notoʻgʻrimi, tanlang. 0-gap — namuna.",
    ka: "წაიკითხეთ ტექსტი აგარაკებზე. თითოეული წინადადებისთვის აირჩიეთ, ტექსტის მიხედვით სიმართლეა თუ არა. წინადადება 0 ნიმუშია.",
  },
  "Lucia writes about getting her driving licence. Pick the right verb. Sentence 0 is the example.": {
    uk: "Луція пише про те, як отримувала водійські права. Виберіть правильне дієслово. Речення 0 — приклад.",
    ru: "Луция пишет о том, как получала водительские права. Выберите правильный глагол. Предложение 0 — пример.",
    uz: "Lusiya haydovchilik guvohnomasini qanday olgani haqida yozmoqda. Toʻgʻri feʼlni tanlang. 0-gap — namuna.",
    ka: "ლუცია წერს, როგორ აიღო მართვის მოწმობა. აირჩიეთ სწორი ზმნა. წინადადება 0 ნიმუშია.",
  },
  "Read the invitation and put the verbs in brackets into the right form. Sentence 0 is the example.": {
    uk: "Прочитайте запрошення й поставте дієслова в дужках у правильну форму. Речення 0 — приклад.",
    ru: "Прочитайте приглашение и поставьте глаголы в скобках в правильную форму. Предложение 0 — пример.",
    uz: "Taklifnomani oʻqing va qavs ichidagi feʼllarni toʻgʻri shaklga keltiring. 0-gap — namuna.",
    ka: "წაიკითხეთ მოსაწვევი და ფრჩხილებში მოცემული ზმნები სწორ ფორმაში ჩასვით. წინადადება 0 ნიმუშია.",
  },
  "Emma is at a bike repair shop. Pick the right form. Sentence 0 is the example.": {
    uk: "Емма у веломайстерні. Виберіть правильну форму. Речення 0 — приклад.",
    ru: "Эмма в веломастерской. Выберите правильную форму. Предложение 0 — пример.",
    uz: "Emma velosiped ustaxonasida. Toʻgʻri shaklni tanlang. 0-gap — namuna.",
    ka: "ემა ველოსიპედების სახელოსნოშია. აირჩიეთ სწორი ფორმა. წინადადება 0 ნიმუშია.",
  },
  "Fill in the prepositions, choosing from these: bez, cez, do, k, o, pre, pred, u. You'll use one of them twice and two not at all. Sentence 0 is the example.": {
    uk: "Впишіть прийменники, вибираючи з цих: bez, cez, do, k, o, pre, pred, u. Один із них ви використаєте двічі, а два — жодного разу. Речення 0 — приклад.",
    ru: "Впишите предлоги, выбирая из этих: bez, cez, do, k, o, pre, pred, u. Один из них вы используете дважды, а два — ни разу. Предложение 0 — пример.",
    uz: "Predloglarni yozing, ularni quyidagilardan tanlang: bez, cez, do, k, o, pre, pred, u. Ulardan birini ikki marta ishlatasiz, ikkitasini esa umuman ishlatmaysiz. 0-gap — namuna.",
    ka: "ჩაწერეთ წინდებულები, აირჩიეთ ამათგან: bez, cez, do, k, o, pre, pred, u. ერთ-ერთს ორჯერ გამოიყენებთ, ორს კი — არცერთხელ. წინადადება 0 ნიმუშია.",
  },
  "Listen to a radio interview. Is each sentence right (A) or wrong (B)? You'll hear the interview twice. Sentence 0 is the example.": {
    uk: "Прослухайте інтерв'ю на радіо. Кожне речення правильне (A) чи неправильне (B)? Інтерв'ю ви почуєте двічі. Речення 0 — приклад.",
    ru: "Прослушайте интервью по радио. Каждое предложение верно (A) или неверно (B)? Интервью вы услышите дважды. Предложение 0 — пример.",
    uz: "Radiodagi suhbatni tinglang. Har bir gap toʻgʻrimi (A) yoki notoʻgʻrimi (B)? Suhbatni ikki marta eshitasiz. 0-gap — namuna.",
    ka: "მოისმინეთ რადიოინტერვიუ. თითოეული წინადადება სწორია (A) თუ არასწორი (B)? ინტერვიუს ორჯერ მოისმენთ. წინადადება 0 ნიმუშია.",
  },
  "Listen to a lawyer answering a question on the radio. For each question, pick the right answer: A, B or C. You'll hear the recording twice.": {
    uk: "Прослухайте, як юристка відповідає на запитання на радіо. До кожного запитання виберіть правильну відповідь: A, B або C. Запис ви почуєте двічі.",
    ru: "Прослушайте, как юрист отвечает на вопрос по радио. На каждый вопрос выберите правильный ответ: A, B или C. Запись вы услышите дважды.",
    uz: "Huquqshunos ayol radioda savolga qanday javob berishini tinglang. Har bir savolga toʻgʻri javobni tanlang: A, B yoki C. Yozuvni ikki marta eshitasiz.",
    ka: "მოისმინეთ, როგორ პასუხობს იურისტი რადიოში კითხვას. თითოეულ კითხვაზე აირჩიეთ სწორი პასუხი: A, B ან C. ჩანაწერს ორჯერ მოისმენთ.",
  },
  "Listen to five people's opinions on saying ty and vy. Pick a sentence A–I for each recording. Four of the sentences aren't needed. You'll hear each recording twice.": {
    uk: "Прослухайте, що п'ятеро людей думають про звертання на «ти» і на «ви». До кожного запису виберіть одне речення A–I. Чотири речення зайві. Кожен запис ви почуєте двічі.",
    ru: "Прослушайте, что пять человек думают об обращении на «ты» и на «вы». К каждой записи выберите одно предложение A–I. Четыре предложения лишние. Каждую запись вы услышите дважды.",
    uz: "Besh kishi “sen” va “siz” deb murojaat qilish haqida nima deb oʻylashini tinglang. Har bir yozuvga A–I gaplardan birini tanlang. Toʻrtta gap ortiqcha. Har bir yozuvni ikki marta eshitasiz.",
    ka: "მოისმინეთ, რას ფიქრობს ხუთი ადამიანი „შენობით“ და „თქვენობით“ მიმართვაზე. თითოეულ ჩანაწერს შეუსაბამეთ ერთი წინადადება A–I. ოთხი წინადადება ზედმეტია. თითოეულ ჩანაწერს ორჯერ მოისმენთ.",
  },
  "Listen to five short recordings. For each recording, pick the right answer: A, B or C. You'll hear each recording twice.": {
    uk: "Прослухайте п'ять коротких записів. До кожного запису виберіть правильну відповідь: A, B або C. Кожен запис ви почуєте двічі.",
    ru: "Прослушайте пять коротких записей. К каждой записи выберите правильный ответ: A, B или C. Каждую запись вы услышите дважды.",
    uz: "Beshta qisqa yozuvni tinglang. Har bir yozuvga toʻgʻri javobni tanlang: A, B yoki C. Har bir yozuvni ikki marta eshitasiz.",
    ka: "მოისმინეთ ხუთი მოკლე ჩანაწერი. თითოეულ ჩანაწერზე აირჩიეთ სწორი პასუხი: A, B ან C. თითოეულ ჩანაწერს ორჯერ მოისმენთ.",
  },
  "Write a blog post titled “Čo ma naučil život v zahraničí” (What living abroad has taught me) in 120–140 words, answering all three questions.": {
    uk: "Напишіть допис у блог під назвою «Čo ma naučil život v zahraničí» («Чого мене навчило життя за кордоном») обсягом 120–140 слів, відповівши на всі три запитання.",
    ru: "Напишите пост в блог под названием «Čo ma naučil život v zahraničí» («Чему меня научила жизнь за границей») в 120–140 словах, ответив на все три вопроса.",
    uz: "«Čo ma naučil život v zahraničí» («Chet eldagi hayot menga nimani oʻrgatdi») nomli blog yozuvini 120–140 soʻz bilan yozing va uchala savolga ham javob bering.",
    ka: "დაწერეთ ბლოგპოსტი სათაურით „Čo ma naučil život v zahraničí“ („რა მასწავლა საზღვარგარეთ ცხოვრებამ“) 120–140 სიტყვით და უპასუხეთ სამივე კითხვას.",
  },
  "A language school is starting a Slovak course in September for foreigners preparing for the B1 exam. Write the school a formal e-mail of at least 80 words, covering all three points.": {
    uk: "Мовна школа у вересні відкриває курс словацької для іноземців, які готуються до іспиту B1. Напишіть школі офіційного листа обсягом щонайменше 80 слів, розкривши всі три пункти.",
    ru: "Языковая школа в сентябре открывает курс словацкого для иностранцев, которые готовятся к экзамену B1. Напишите школе официальное письмо не меньше чем из 80 слов, раскрыв все три пункта.",
    uz: "Til maktabi sentyabrda B1 imtihoniga tayyorlanayotgan chet elliklar uchun slovak tili kursini ochmoqda. Maktabga kamida 80 soʻzdan iborat rasmiy elektron xat yozing va uchala bandni ham yoritib bering.",
    ka: "ენების სკოლა სექტემბერში ხსნის სლოვაკური ენის კურსს უცხოელებისთვის, რომლებიც B1 გამოცდისთვის ემზადებიან. მისწერეთ სკოლას ოფიციალური ელფოსტა მინიმუმ 80 სიტყვით და გაშალეთ სამივე პუნქტი.",
  },
  "Says why and when they left their country": {
    uk: "Сказано, чому і коли ви поїхали зі своєї країни",
    ru: "Сказано, почему и когда вы уехали из своей страны",
    uz: "Oʻz mamlakatingizdan nima uchun va qachon ketganingiz aytilgan",
    ka: "ნათქვამია, რატომ და როდის დატოვეთ თქვენი ქვეყანა",
  },
  "Says what their biggest problem was at first and how they coped": {
    uk: "Сказано, що спочатку було для вас найбільшою проблемою і як ви з нею впоралися",
    ru: "Сказано, что сначала было для вас самой большой проблемой и как вы с ней справились",
    uz: "Boshida eng katta muammongiz nima boʻlgani va uni qanday yengganingiz aytilgan",
    ka: "ნათქვამია, რა იყო თავიდან თქვენი ყველაზე დიდი პრობლემა და როგორ გაართვით მას თავი",
  },
  "Gives advice to someone about to live in another country": {
    uk: "Є порада тому, хто збирається жити в іншій країні",
    ru: "Есть совет тому, кто собирается жить в другой стране",
    uz: "Boshqa mamlakatda yashashga otlangan odamga maslahat berilgan",
    ka: "მოცემულია რჩევა მისთვის, ვინც სხვა ქვეყანაში ცხოვრებას აპირებს",
  },
  "Reads as a blog post: the title, a personal tone, an opening and an ending": {
    uk: "Текст схожий на допис у блозі: є назва, особистий тон, початок і кінець",
    ru: "Текст похож на пост в блоге: есть название, личный тон, начало и конец",
    uz: "Matn blog yozuviga oʻxshaydi: sarlavha, shaxsiy ohang, boshlanish va yakun bor",
    ka: "ტექსტი ბლოგპოსტს ჰგავს: აქვს სათაური, პირადი ტონი, დასაწყისი და დასასრული",
  },
  "Uses the past, the present and the conditional where each fits": {
    uk: "Минулий час, теперішній час і умовний спосіб ужито там, де кожен із них доречний",
    ru: "Прошедшее время, настоящее время и условное наклонение употреблены там, где каждое из них уместно",
    uz: "Oʻtgan zamon, hozirgi zamon va shart mayli har biri oʻz oʻrnida ishlatilgan",
    ka: "წარსული დრო, აწმყო დრო და პირობითი ფორმა თითოეული თავის ადგილზეა გამოყენებული",
  },
  "120–140 words, sentences linked (keď, hoci, lebo, preto…)": {
    uk: "120–140 слів, речення пов'язані між собою (keď, hoci, lebo, preto…)",
    ru: "120–140 слов, предложения связаны между собой (keď, hoci, lebo, preto…)",
    uz: "120–140 soʻz, gaplar oʻzaro bogʻlangan (keď, hoci, lebo, preto…)",
    ka: "120–140 სიტყვა, წინადადებები ერთმანეთთანაა დაკავშირებული (keď, hoci, lebo, preto…)",
  },
  "A subject line, a formal greeting and a formal closing (S pozdravom and the full name)": {
    uk: "Є тема листа, офіційне привітання й офіційне завершення (S pozdravom і повне ім'я)",
    ru: "Есть тема письма, официальное приветствие и официальное завершение (S pozdravom и полное имя)",
    uz: "Xat mavzusi, rasmiy salomlashish va rasmiy yakun (S pozdravom va toʻliq ism) bor",
    ka: "არის წერილის თემა, ოფიციალური მისალმება და ოფიციალური დასასრული (S pozdravom და სრული სახელი)",
  },
  "Says who they are and why they want the course": {
    uk: "Сказано, хто ви і чому хочете на курс",
    ru: "Сказано, кто вы и почему хотите на курс",
    uz: "Kim ekaningiz va nega kursga qatnashmoqchi ekaningiz aytilgan",
    ka: "ნათქვამია, ვინ ხართ და რატომ გსურთ კურსზე სიარული",
  },
  "Asks when and how often the lessons are, and what the course costs": {
    uk: "Є запитання, коли і як часто бувають заняття і скільки коштує курс",
    ru: "Есть вопрос, когда и как часто проходят занятия и сколько стоит курс",
    uz: "Darslar qachon va qanchalik tez-tez boʻlishi hamda kurs qancha turishi soʻralgan",
    ka: "დასმულია კითხვა, როდის და რამდენად ხშირად არის გაკვეთილები და რა ღირს კურსი",
  },
  "Asks whether they can try one lesson first": {
    uk: "Є запитання, чи можна спершу спробувати одне заняття",
    ru: "Есть вопрос, можно ли сначала попробовать одно занятие",
    uz: "Avval bitta darsni sinab koʻrish mumkinmi, soʻralgan",
    ka: "დასმულია კითხვა, შეიძლება თუ არა ჯერ ერთი გაკვეთილის ცდა",
  },
  "Formal throughout: vy, and polite requests (Chcel by som…, Mohli by ste…?)": {
    uk: "Офіційний тон від початку до кінця: звертання на «ви» і ввічливі прохання (Chcel by som…, Mohli by ste…?)",
    ru: "Официальный тон от начала до конца: обращение на «вы» и вежливые просьбы (Chcel by som…, Mohli by ste…?)",
    uz: "Boshidan oxirigacha rasmiy uslub: “siz” deb murojaat va xushmuomala iltimoslar (Chcel by som…, Mohli by ste…?)",
    ka: "ოფიციალური ტონი ბოლომდე: „თქვენობით“ მიმართვა და თავაზიანი თხოვნები (Chcel by som…, Mohli by ste…?)",
  },
  "At least 80 words, full sentences": {
    uk: "Щонайменше 80 слів, повні речення",
    ru: "Не меньше 80 слов, полные предложения",
    uz: "Kamida 80 soʻz, toʻliq gaplar",
    ka: "მინიმუმ 80 სიტყვა, სრული წინადადებები",
  },
  // A1 mock 1 (a1-mock-1.ts): its new tasks and writing criteria (the rest it shares with the A2 mocks).
  "Read the e-mail Tomáš wrote to Emma. For each question, pick the right answer: A, B or C. Question 0 is the example.": {
    uk: "Прочитайте листа, якого Томаш написав Еммі. До кожного запитання виберіть правильну відповідь: A, B або C. Запитання 0 — приклад.",
    ru: "Прочитайте письмо, которое Томаш написал Эмме. На каждый вопрос выберите правильный ответ: A, B или C. Вопрос 0 — пример.",
    uz: "Tomash Emmaga yozgan elektron xatni oʻqing. Har bir savolga toʻgʻri javobni tanlang: A, B yoki C. 0-savol — namuna.",
    ka: "წაიკითხეთ ელფოსტა, რომელიც ტომაშმა ემას მისწერა. თითოეულ კითხვაზე აირჩიეთ სწორი პასუხი: A, B ან C. კითხვა 0 ნიმუშია.",
  },
  "Emma and Lucia are at a café. Put the words in brackets into the right form.": {
    uk: "Емма й Луція в кав'ярні. Поставте слова в дужках у правильну форму.",
    ru: "Эмма и Луция в кафе. Поставьте слова в скобках в правильную форму.",
    uz: "Emma va Lusiya kafeda. Qavs ichidagi soʻzlarni toʻgʻri shaklga keltiring.",
    ka: "ემა და ლუცია კაფეში არიან. ფრჩხილებში მოცემული სიტყვები სწორ ფორმაში ჩასვით.",
  },
  "Read the text about Giulia Veselá and fill in the form for her.": {
    uk: "Прочитайте текст про Джулію Веселу й заповніть її анкету.",
    ru: "Прочитайте текст о Джулии Веселой и заполните её анкету.",
    uz: "Juliya Vesela haqidagi matnni oʻqing va uning anketasini toʻldiring.",
    ka: "წაიკითხეთ ტექსტი ჯულია ვესელაზე და შეავსეთ მისი ანკეტა.",
  },
  "Listen to six short recordings and pick a sentence A–I for each. Three of the sentences aren't needed. Recording 0 is the example. You'll hear each recording twice.": {
    uk: "Прослухайте шість коротких записів і до кожного виберіть речення A–I. Три речення зайві. Запис 0 — приклад. Кожен запис ви почуєте двічі.",
    ru: "Прослушайте шесть коротких записей и к каждой выберите предложение A–I. Три предложения лишние. Запись 0 — пример. Каждую запись вы услышите дважды.",
    uz: "Oltita qisqa yozuvni tinglang va har biriga A–I gaplardan birini tanlang. Uchta gap ortiqcha. 0-yozuv — namuna. Har bir yozuvni ikki marta eshitasiz.",
    ka: "მოისმინეთ ექვსი მოკლე ჩანაწერი და თითოეულს შეუსაბამეთ წინადადება A–I. სამი წინადადება ზედმეტია. ჩანაწერი 0 ნიმუშია. თითოეულ ჩანაწერს ორჯერ მოისმენთ.",
  },
  "Listen to three short recordings A–C. Answer the questions with one word or number in the right form. You'll hear each recording twice. Question 0 is the example.": {
    uk: "Прослухайте три короткі записи A–C. Дайте відповідь на запитання одним словом або числом у правильній формі. Кожен запис ви почуєте двічі. Запитання 0 — приклад.",
    ru: "Прослушайте три короткие записи A–C. Ответьте на вопросы одним словом или числом в правильной форме. Каждую запись вы услышите дважды. Вопрос 0 — пример.",
    uz: "A–C uchta qisqa yozuvni tinglang. Savollarga toʻgʻri shakldagi bitta soʻz yoki son bilan javob bering. Har bir yozuvni ikki marta eshitasiz. 0-savol — namuna.",
    ka: "მოისმინეთ სამი მოკლე ჩანაწერი A–C. კითხვებს უპასუხეთ ერთი სიტყვით ან რიცხვით, სწორი ფორმით. თითოეულ ჩანაწერს ორჯერ მოისმენთ. კითხვა 0 ნიმუშია.",
  },
  "Listen to Emma and Lucia talking. Is each sentence right (A) or wrong (B)? You'll hear the conversation twice. Sentence 0 is the example.": {
    uk: "Прослухайте розмову Емми й Луції. Кожне речення правильне (A) чи неправильне (B)? Розмову ви почуєте двічі. Речення 0 — приклад.",
    ru: "Прослушайте разговор Эммы и Луции. Каждое предложение верно (A) или неверно (B)? Разговор вы услышите дважды. Предложение 0 — пример.",
    uz: "Emma va Lusiyaning suhbatini tinglang. Har bir gap toʻgʻrimi (A) yoki notoʻgʻrimi (B)? Suhbatni ikki marta eshitasiz. 0-gap — namuna.",
    ka: "მოისმინეთ ემასა და ლუციას საუბარი. თითოეული წინადადება სწორია (A) თუ არასწორი (B)? საუბარს ორჯერ მოისმენთ. წინადადება 0 ნიმუშია.",
  },
  "Describe the picture in 20–30 words, in full sentences, answering the questions.": {
    uk: "Опишіть малюнок 20–30 словами, повними реченнями, відповідаючи на запитання.",
    ru: "Опишите картинку в 20–30 словах, полными предложениями, отвечая на вопросы.",
    uz: "Rasmni 20–30 soʻz bilan, toʻliq gaplarda, savollarga javob berib tasvirlang.",
    ka: "აღწერეთ სურათი 20–30 სიტყვით, სრული წინადადებებით, და უპასუხეთ კითხვებს.",
  },
  "Says who is in the picture": {
    uk: "Сказано, хто на малюнку",
    ru: "Сказано, кто на картинке",
    uz: "Rasmda kim borligi aytilgan",
    ka: "ნათქვამია, ვინ არის სურათზე",
  },
  "Says where they are": {
    uk: "Сказано, де вони",
    ru: "Сказано, где они",
    uz: "Ular qayerda ekani aytilgan",
    ka: "ნათქვამია, სად არიან",
  },
  "Says what they're doing": {
    uk: "Сказано, що вони роблять",
    ru: "Сказано, что они делают",
    uz: "Ular nima qilayotgani aytilgan",
    ka: "ნათქვამია, რას აკეთებენ",
  },
  "20–30 words, full sentences": {
    uk: "20–30 слів, повні речення",
    ru: "20–30 слов, полные предложения",
    uz: "20–30 soʻz, toʻliq gaplar",
    ka: "20–30 სიტყვა, სრული წინადადებები",
  },
  "Answer Lucia's e-mail in 30–40 words, answering all her questions.": {
    uk: "Напишіть відповідь на листа Луції обсягом 30–40 слів, відповівши на всі її запитання.",
    ru: "Напишите ответ на письмо Луции в 30–40 словах, ответив на все её вопросы.",
    uz: "Lusiyaning xatiga 30–40 soʻzdan iborat javob yozing va uning barcha savollariga javob bering.",
    ka: "დაწერეთ პასუხი ლუციას წერილზე 30–40 სიტყვით და უპასუხეთ მის ყველა კითხვას.",
  },
  "Says whether they work or study": {
    uk: "Сказано, чи ви працюєте, чи навчаєтеся",
    ru: "Сказано, работаете вы или учитесь",
    uz: "Ishlashingiz yoki oʻqishingiz aytilgan",
    ka: "ნათქვამია, მუშაობთ თუ სწავლობთ",
  },
  "Says where they live and who with": {
    uk: "Сказано, де ви живете і з ким",
    ru: "Сказано, где вы живёте и с кем",
    uz: "Qayerda va kim bilan yashashingiz aytilgan",
    ka: "ნათქვამია, სად და ვისთან ერთად ცხოვრობთ",
  },
  "Uses the right verb endings for “I” (pracujem, bývam…)": {
    uk: "Дієслова мають правильні закінчення для «я» (pracujem, bývam…)",
    ru: "У глаголов правильные окончания для «я» (pracujem, bývam…)",
    uz: "Feʼllar «men» uchun toʻgʻri qoʻshimchalar bilan ishlatilgan (pracujem, bývam…)",
    ka: "ზმნებს „მე“-სთვის სწორი დაბოლოებები აქვს (pracujem, bývam…)",
  },
  "30–40 words, full sentences": {
    uk: "30–40 слів, повні речення",
    ru: "30–40 слов, полные предложения",
    uz: "30–40 soʻz, toʻliq gaplar",
    ka: "30–40 სიტყვა, სრული წინადადებები",
  },
};

/** An instruction in the learner's language, or the English when it has no translation (yet). */
export const instruction = (en: string, locale: Locale): string =>
  (locale !== "en" && INSTRUCTIONS[en]?.[locale]) || en;

/** The English instructions without a translation in some language (for a check). */
export const untranslated = (texts: string[]): string[] =>
  texts.filter((en) => (["uk", "ru", "uz", "ka"] as const).some((l) => !INSTRUCTIONS[en]?.[l]));
