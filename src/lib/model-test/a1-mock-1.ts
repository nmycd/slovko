import type { ModelTest } from "./types";

// A1 mock exam 1: a level check in the shape of the A2 exam (three timed parts, 50 points,
// 65 minutes), task by task as research/test-prep/a1-format-sheet.md describes it. There's
// no official A1 exam, so the result says it checks the level (`levelCheck`). Every text,
// scenario, item and recording is our own: Slovko's people and A1's words and grammar.
// Free for everyone, signed in or not (`free`): the sample test /learn points at.

const DAYS = "u8-l2#grammar-days-week";
const AT_ONE = "u7-l2#grammar-at-one-at";
const PRICES = "u4-l6#grammar-prices-euros";
const TRAVEL = "u6-l4#grammar-how-you-travel";
const DATES = "u8-l3#grammar-ordinal-numbers-dates";
const MONTHS = "u8-l3#grammar-months-date";
const BUDEM = "u10-budem#grammar-byt-future-budem";
const POJDEM = "u10-budem#grammar-budem-infinitive";
const HAVE = "u5-l6#lucia-ma-dnes";

export const a1Mock1: ModelTest = {
  id: "a1-mock-1",
  level: "A1",
  title: "Cvičný test A1 · 1",
  minutes: 65,
  levelCheck: true,
  free: true,
  parts: [
    { id: "R", title: "Čítanie s porozumením a gramatika", titleEn: "Reading and grammar", minutes: 25, sections: ["R1", "R2", "R3", "R4"] },
    { id: "L", title: "Počúvanie s porozumením", titleEn: "Listening", minutes: 20, sections: ["L1", "L2", "L3", "L4"] },
    { id: "W", title: "Písanie", titleEn: "Writing", minutes: 20, sections: ["W1", "W2"] },
  ],
  sections: [
    // ---------------------------------------------------------------- Part R
    {
      id: "R1",
      label: "1",
      name: "Opening hours",
      kind: "notices",
      task: "Prečítajte si oznamy A – D a vety 1 – 5. Ku každej vete vyberte oznam, ku ktorému patrí. Jeden oznam patrí k dvom vetám. Veta 0 je príklad.",
      taskEn: "Read notices A–D and sentences 1–5. For each sentence, pick the notice it belongs to. One notice goes with two sentences. Sentence 0 is the example.",
      notices: [
        { letter: "A", title: "KNIŽNICA", lines: ["pondelok – piatok: 10.00 – 19.00", "sobota: 9.00 – 12.00"] },
        { letter: "B", title: "MÚZEUM", lines: ["utorok – nedeľa: 10.00 – 17.00", "cena: 6 €", "študenti: 3 €"] },
        { letter: "C", title: "KAVIAREŇ NA NÁMESTÍ", lines: ["pondelok – nedeľa: 7.00 – 22.00", "káva, čaj, torty"] },
        { letter: "D", title: "POŠTA", lines: ["pri stanici", "pondelok – piatok: 8.00 – 18.00"] },
      ],
      items: [
        { sk: "Tu si môžete dať kávu.", en: "Here you can have a coffee.", answer: "C", example: true },
        { sk: "V pondelok je tu zatvorené.", en: "It's closed here on Monday.", answer: "B" },
        { sk: "V sobotu tu môžete byť doobeda, ale nie poobede.", en: "On Saturday you can be here in the morning, but not in the afternoon.", answer: "A" },
        { sk: "Cez víkend je tu zatvorené.", en: "It's closed here at the weekend.", answer: "D" },
        { sk: "Tu môžete byť ešte o deviatej večer.", en: "You can still be here at nine in the evening.", answer: "C" },
        { sk: "Študent tu platí tri eurá.", en: "A student pays three euros here.", answer: "B" },
      ],
    },
    {
      id: "R2",
      label: "2",
      name: "An e-mail",
      kind: "read",
      task: "Prečítajte si e-mail, ktorý Tomáš napísal Emme. Ku každej otázke vyberte správnu odpoveď: A, B alebo C. Otázka 0 je príklad.",
      taskEn: "Read the e-mail Tomáš wrote to Emma. For each question, pick the right answer: A, B or C. Question 0 is the example.",
      header: [
        ["Od", "Tomáš"],
        ["Komu", "Emma"],
        ["Predmet", "Ahoj z Košíc"],
      ],
      text: [
        "Ahoj, Emma, ako sa máš?",
        "Ja sa mám dobre.",
        "Bývam v Košiciach, v malom byte pri námestí, na treťom poschodí.",
        "Nie je veľký, ale je svetlý a má balkón.",
        "Moji rodičia bývajú tiež v Košiciach.",
        "V nedeľu vždy obedujem s rodičmi.",
        "V pondelok, v stredu a v piatok pracujem doma pri počítači.",
        "V utorok a vo štvrtok som vo firme v Bratislave, cestujem tam vlakom.",
        "Večer som unavený, tak čítam alebo počúvam hudbu.",
        "V sobotu budem hrať futbal s kamarátmi.",
        "V máji ťa pozývam do Košíc, mesto je veľmi pekné!",
        "Tomáš",
      ],
      items: [
        {
          stem: "Kde býva Tomáš?",
          options: ["v Bratislave", "v Košiciach", "pri stanici"],
          answer: 1,
          sentence: 2,
          example: true,
        },
        { stem: "Aký byt má Tomáš?", options: ["veľký a svetlý", "malý a tmavý", "malý, ale svetlý"], answer: 2, sentence: 3 },
        { stem: "S kým obeduje Tomáš v nedeľu?", options: ["s kamarátmi", "s rodičmi", "s Emmou"], answer: 1, sentence: 5 },
        {
          stem: "Kedy je Tomáš vo firme?",
          options: ["v pondelok a v stredu", "v sobotu a v nedeľu", "v utorok a vo štvrtok"],
          answer: 2,
          sentence: 7,
        },
        { stem: "Čo bude Tomáš robiť v sobotu?", options: ["obedovať s rodičmi", "hrať futbal", "pracovať doma"], answer: 1, sentence: 9 },
        { stem: "Kam pozýva Tomáš Emmu?", options: ["do Košíc", "do Bratislavy", "na futbal"], answer: 0, sentence: 10 },
      ],
    },
    {
      id: "R3",
      label: "3",
      name: "At the café",
      kind: "story",
      task: "Emma a Lucia sú v kaviarni. Doplňte slová v zátvorkách v správnom tvare.",
      taskEn: "Emma and Lucia are at a café. Put the words in brackets into the right form.",
      items: [
        { who: "Čašník", before: "Dobrý deň, čo si", base: "dať", after: "?", answers: ["dáte"], example: true },
        {
          who: "Emma",
          before: "Ja si dám kávu s",
          base: "mlieko",
          after: ", prosím.",
          answers: ["mliekom"],
          rule: "u6-l3#grammar-s-instrumental",
        },
        {
          who: "Lucia",
          before: "A ja chcem",
          base: "veľká minerálka",
          after: ".",
          answers: ["veľkú minerálku"],
          rule: "u5-l2#grammar-adjectives-change-too",
        },
        {
          who: "Čašník",
          before: "Dnes máme aj výborné",
          base: "torta",
          after: ". Dáte si?",
          answers: ["torty"],
          rule: "u5-mnozne#grammar-plural-objects-things",
        },
        {
          who: "Lucia",
          before: "Nie, ďakujeme. Večer budeme na",
          base: "oslava",
          after: ", tam bude torta.",
          answers: ["oslave"],
          rule: "u8-l5#grammar-where-locative-case",
        },
        {
          who: "Emma",
          before: "Káva",
          base: "byť",
          after: "výborná. Koľko platíme?",
          answers: ["bola"],
          rule: "u7-l5#grammar-past-tense-l",
        },
      ],
    },
    {
      id: "R4",
      label: "4",
      name: "A form",
      kind: "form",
      task: "Prečítajte si text o Giulii Veselej a vyplňte za ňu dotazník.",
      taskEn: "Read the text about Giulia Veselá and fill in the form for her.",
      text: [
        "Dobrý deň, volám sa Giulia Veselá.",
        "Som z Talianska, ale môj manžel je Slovák.",
        "Narodila som sa dvadsiateho júna 1990.",
        "S rodinou bývam v Bratislave na Zelenej ulici číslo osem.",
        "Pracujem ako predavačka v obchode na námestí.",
        "Moje telefónne číslo je 0915 482 736.",
        "Teraz sa učím slovenčinu, lebo chcem dobre hovoriť po slovensky.",
      ],
      fields: [
        { label: "Meno a priezvisko", answers: ["Giulia Veselá"], sentence: 0, given: true },
        { label: "Národnosť", answers: ["talianska", "Talianka"], sentence: 1, rule: "u2-l3#grammar-people-he-she" },
        {
          label: "Dátum narodenia",
          answers: ["20. 6. 1990", "20. 06. 1990", "20. júna 1990"],
          loose: true,
          sentence: 2,
          rule: DATES,
        },
        {
          label: "Ulica a číslo",
          answers: ["Zelená 8", "Zelená ulica 8", "Zelená ulica číslo 8", "Zelená č. 8", "Zelená ul. 8"],
          loose: true,
          sentence: 3,
          rule: "u8-l5#grammar-adjectives-locative",
        },
        { label: "Zamestnanie", answers: ["predavačka"], sentence: 4, rule: "u4-l3#grammar-jobs-he-she" },
        { label: "Telefónne číslo", answers: ["0915 482 736"], loose: true, sentence: 5 },
      ],
    },

    // ---------------------------------------------------------------- Part L
    {
      id: "L1",
      label: "1",
      name: "Short recordings",
      kind: "listen-match",
      task: "Vypočujte si šesť krátkych nahrávok. Ku každej nahrávke vyberte jednu vetu A – I. Tri vety nepotrebujete. Nahrávka 0 je príklad. Každú nahrávku počujete dvakrát.",
      taskEn: "Listen to six short recordings and pick a sentence A–I for each. Three of the sentences aren't needed. Recording 0 is the example. You'll hear each recording twice.",
      options: [
        { letter: "A", text: "Seminár dnes nebude." },
        { letter: "B", text: "Pani si kúpi ovocie." },
        { letter: "C", text: "Zajtra bude pekné počasie." },
        { letter: "D", text: "Kamarátka už je doma." },
        { letter: "E", text: "Autobus mešká." },
        { letter: "F", text: "Pán chce platiť." },
        { letter: "G", text: "Kamarátka je ešte v knižnici." },
        { letter: "H", text: "Autobus dnes nepôjde." },
        { letter: "I", text: "Seminár je dnes na druhom poschodí." },
      ],
      items: [
        {
          recording: [
            { sk: "Dobrý deň, čo si prosíte?", who: "Predavač" },
            { sk: "Prosím si dve jablká a štyri banány.", who: "Pani", voice: "second" },
            { sk: "Nech sa páči. Ešte niečo?", who: "Predavač" },
          ],
          answer: "B",
          example: true,
        },
        {
          recording: [{ sk: "Autobus do Nitry dnes mešká." }, { sk: "Príde o pätnásť minút." }],
          answer: "E",
        },
        {
          recording: [
            { sk: "Ahoj, Emma, tu je Lucia.", who: "Lucia", voice: "third" },
            { sk: "Som ešte v knižnici, učím sa na skúšku.", who: "Lucia", voice: "third" },
            { sk: "Domov prídem o ôsmej. Ahoj!", who: "Lucia", voice: "third" },
          ],
          answer: "G",
        },
        {
          recording: [
            { sk: "Prepáčte, účet, prosím.", who: "Pán" },
            { sk: "Spolu alebo osobitne?", who: "Čašníčka", voice: "second" },
            { sk: "Spolu. Platím kartou.", who: "Pán" },
          ],
          answer: "F",
        },
        {
          recording: [
            { sk: "Dobrý deň, študenti." },
            { sk: "Seminár je dnes o deviatej na druhom poschodí, nie na prvom." },
          ],
          answer: "I",
        },
        {
          recording: [{ sk: "A teraz počasie." }, { sk: "Dnes je oblačno a večer bude pršať." }, { sk: "Zajtra bude slnečno a teplo." }],
          answer: "C",
        },
      ],
    },
    {
      id: "L2",
      label: "2",
      name: "Messages",
      kind: "listen-gaps",
      task: "Vypočujte si tri krátke nahrávky A – C. Na otázky odpovedzte jedným slovom alebo číslom v správnom tvare. Každú nahrávku počujete dvakrát. Otázka 0 je príklad.",
      taskEn: "Listen to three short recordings A–C. Answer the questions with one word or number in the right form. You'll hear each recording twice. Question 0 is the example.",
      clips: [
        {
          letter: "A",
          recording: [
            { sk: "Ahoj, Emma, tu je Marek.", who: "Marek" },
            { sk: "V sobotu varím večeru pre kamarátov.", who: "Marek" },
            { sk: "Prídeš? Začíname o siedmej.", who: "Marek" },
            { sk: "Lucia a Tomáš prídu tiež. Ahoj!", who: "Marek" },
          ],
          items: [
            { sentence: "V ktorý deň varí Marek večeru?", before: "V", after: ".", answers: ["sobotu"], example: true },
            {
              sentence: "O koľkej sa začína večera?",
              before: "O",
              after: ".",
              answers: ["siedmej", "7", "7.00", "7:00", "19.00", "19:00"],
              rule: AT_ONE,
            },
          ],
        },
        {
          letter: "B",
          recording: [
            { sk: "Dobrý deň, vitajte v našom obchode." },
            { sk: "Dnes máme lacné ovocie a zeleninu." },
            { sk: "Banány stoja dve eurá a čerstvý chlieb stojí jedno euro." },
            { sk: "Obchod je dnes otvorený do deviatej večer." },
          ],
          items: [
            { sentence: "Koľko stojí chlieb?", before: "", after: "euro.", answers: ["1", "jedno"], rule: PRICES },
            {
              sentence: "Do koľkej je dnes obchod otvorený?",
              before: "Do",
              after: "večer.",
              answers: ["deviatej", "9", "9.00", "9:00", "21.00", "21:00"],
              rule: AT_ONE,
            },
          ],
        },
        {
          letter: "C",
          recording: [
            { sk: "Dobrý deň, milí študenti.", who: "Pani Horváthová", voice: "second" },
            { sk: "Skúška zo slovenčiny nebude v pondelok, ale v stredu.", who: "Pani Horváthová", voice: "second" },
            { sk: "Je o desiatej na treťom poschodí.", who: "Pani Horváthová", voice: "second" },
            { sk: "Teším sa na vás.", who: "Pani Horváthová", voice: "second" },
          ],
          items: [
            { sentence: "V ktorý deň bude skúška?", before: "V", after: ".", answers: ["stredu"], rule: DAYS },
            { sentence: "Na ktorom poschodí je skúška?", before: "Na", after: "poschodí.", answers: ["treťom", "3."], rule: DATES },
          ],
        },
      ],
    },
    {
      id: "L3",
      label: "3",
      name: "What comes next",
      kind: "listen-choice",
      task: "Vypočujte si päť krátkych rozhovorov. Vyberte, čo človek povie potom: A, B alebo C. Každý rozhovor počujete dvakrát.",
      taskEn: "Listen to five short conversations. Pick what the person says next: A, B or C. You'll hear each conversation twice.",
      items: [
        {
          recording: [
            { sk: "Dobrý deň, pán Kováč! Ako sa máte?", who: "Lucia", voice: "third" },
            { sk: "Ďakujem, dobre. A vy?", who: "Pán Kováč" },
          ],
          options: ["Mám sa výborne, ďakujem.", "Volám sa Lucia.", "Nič sa nestalo."],
          answer: 0,
          nudge: "He's asked her the same question back.",
        },
        {
          recording: [
            { sk: "Dobrý deň, čo si dáte?", who: "Čašník" },
            { sk: "Dám si čaj, prosím.", who: "Emma", voice: "second" },
          ],
          options: ["A na pitie?", "Čierny alebo zelený?", "Účet, prosím."],
          answer: 1,
          nudge: "She's ordered tea. What might the waiter ask about it?",
        },
        {
          recording: [{ sk: "Prepáčte, koľko stojí ten modrý sveter?", who: "Tomáš" }],
          options: ["Je veľký.", "Áno, máme aj modrý.", "Dvadsať eur."],
          answer: 2,
          nudge: "He's asked about the price.",
        },
        {
          recording: [{ sk: "Marek, koľko je hodín?", who: "Lucia", voice: "third" }],
          options: ["Je pol deviatej.", "O deviatej.", "Mám dvadsaťosem rokov."],
          answer: 0,
          nudge: "She asks what time it is now, not when something starts.",
        },
        {
          recording: [
            { sk: "Prepáčte, kde je tu pošta?", who: "Emma", voice: "second" },
            { sk: "Choďte rovno, potom doprava.", who: "Pán Kováč" },
          ],
          options: ["Nech sa páči.", "Dobrú chuť!", "Ďakujem pekne."],
          answer: 2,
          nudge: "He's shown her the way.",
        },
      ],
    },
    {
      id: "L4",
      label: "4",
      name: "A conversation",
      kind: "listen-truth",
      task: "Vypočujte si rozhovor Emmy a Lucie. Sú vety správne (A), alebo nesprávne (B)? Rozhovor počujete dvakrát. Veta 0 je príklad.",
      taskEn: "Listen to Emma and Lucia talking. Is each sentence right (A) or wrong (B)? You'll hear the conversation twice. Sentence 0 is the example.",
      recording: [
        { sk: "Ahoj, Emma! Čo budeš robiť cez víkend?", who: "Lucia", voice: "third" },
        { sk: "V sobotu ráno prídu moji rodičia z Írska.", who: "Emma", voice: "second" },
        { sk: "Výborne! A kedy idú domov?", who: "Lucia", voice: "third" },
        { sk: "V utorok ráno. Budú tu tri dni.", who: "Emma", voice: "second" },
        { sk: "A kde budú bývať? Na internáte?", who: "Lucia", voice: "third" },
        { sk: "Nie, na internáte nemôžu spať. Budú bývať v hoteli pri hrade.", who: "Emma", voice: "second" },
        { sk: "A kam pôjdete v sobotu?", who: "Lucia", voice: "third" },
        { sk: "Najprv na hrad a potom do múzea. Mama má rada múzeá.", who: "Emma", voice: "second" },
        { sk: "V nedeľu Marek varí v reštaurácii pri rieke. Chcete tam ísť na obed?", who: "Lucia", voice: "third" },
        { sk: "To je dobrý nápad! Otec má rád ryby.", who: "Emma", voice: "second" },
        { sk: "Tak v nedeľu o jednej? Môžem ísť s vami?", who: "Lucia", voice: "third" },
        { sk: "Áno, dobre! Mama ťa chce vidieť.", who: "Emma", voice: "second" },
      ],
      items: [
        { sk: "Rodičia prídu v sobotu.", answer: 0, line: 1, example: true },
        { sk: "Rodičia budú v Bratislave týždeň.", answer: 1, line: 3 },
        { sk: "Rodičia budú bývať na internáte.", answer: 1, line: 5 },
        { sk: "V sobotu pôjdu na hrad.", answer: 0, line: 7 },
        { sk: "Marek v nedeľu pracuje.", answer: 0, line: 8 },
        { sk: "Obed bude o druhej.", answer: 1, line: 10 },
      ],
    },

    // ---------------------------------------------------------------- Part W
    {
      id: "W1",
      label: "1",
      name: "A picture",
      kind: "write",
      task: "Opíšte obrázok. Napíšte 20 – 30 slov v celých vetách a odpovedzte na otázky.",
      taskEn: "Describe the picture in 20–30 words, in full sentences, answering the questions.",
      words: [20, 30],
      picture: "u6-l2#co-si-date",
      prompts: ["Kto je na obrázku?", "Kde sú?", "Čo robia?"],
      start: "Na obrázku",
      criteria: [
        { en: "Says who is in the picture", points: 1 },
        { en: "Says where they are", points: 1 },
        { en: "Says what they're doing", points: 1 },
        { en: "20–30 words, full sentences", points: 1 },
      ],
      model: [
        "Na obrázku sú Emma, Lucia, Tomáš a čašník.",
        "Sú v reštaurácii.",
        "Emma, Lucia a Tomáš sedia pri stole.",
        "Čítajú jedálny lístok.",
        "Čašník stojí a čaká, čo si dajú.",
      ],
      glosses: [{ sk: "obrázku", en: "the picture (na obrázku: in the picture)" }],
    },
    {
      id: "W2",
      label: "2",
      name: "An e-mail to Lucia",
      kind: "write",
      task: "Odpovedzte na e-mail od Lucie. Napíšte 30 – 40 slov a odpovedzte na všetky jej otázky.",
      taskEn: "Answer Lucia's e-mail in 30–40 words, answering all her questions.",
      words: [30, 40],
      mail: {
        header: [
          ["Od", "Lucia"],
          ["Predmet", "Sobota"],
        ],
        text: [
          "Ahoj!",
          "Ako sa máš?",
          "Čo teraz robíš? Pracuješ, alebo študuješ?",
          "Kde bývaš a s kým?",
          "V sobotu večer ideme s Emmou do kina. Ideš s nami?",
          "Lucia",
        ],
      },
      prompts: ["Čo teraz robíte? Pracujete, alebo študujete?", "Kde bývate a s kým?", "Idete v sobotu večer do kina?"],
      criteria: [
        { en: "Greets Lucia and signs off", points: 1 },
        { en: "Says whether they work or study", points: 1 },
        { en: "Says where they live and who with", points: 1 },
        { en: "Says whether they'll go to the cinema on Saturday", points: 1 },
        { en: "Uses the right verb endings for “I” (pracujem, bývam…)", points: 1 },
        { en: "30–40 words, full sentences", points: 1 },
      ],
      model: [
        "Ahoj, Lucia!",
        "Ďakujem, mám sa dobre.",
        "Teraz pracujem v kaviarni a večer študujem slovenčinu.",
        "Bývam v malom byte pri stanici s kamarátkou.",
        "V sobotu večer mám čas, rada pôjdem s vami do kina.",
        "Teším sa na sobotu!",
        "Anna",
      ],
    },
  ],
  pointers: {
    // Days, hours, dates and numbers: their own cards (the look-up finds other senses,
    // v strede, pol ôsmej, jeden, or nothing for a form only a table or note has).
    sobota: DAYS,
    sobotu: DAYS,
    stredu: DAYS,
    ôsmej: AT_ONE,
    jednej: AT_ONE,
    druhej: AT_ONE,
    dvadsiateho: DATES,
    júna: MONTHS,
    pätnásť: "u2-l6#jedenast-dvanast-trinast",
    // Taught in an A1 grammar card's table, which the look-up doesn't read, or in its text:
    // cena on prices, vlak on how you travel, predavačka on jobs, na stanici as a
    // set phrase of the locative, v hoteli, na ulici and v kancelárii (reštaurácii) on the
    // locative's tables, ulica a číslo in a form's note, lebo in pretože's note, do and z
    // in phrases (do kina, z Írska).
    cena: PRICES,
    vlakom: TRAVEL,
    predavačka: "u4-l3#grammar-jobs-he-she",
    stanici: "u8-l5#grammar-masculine-nouns-v",
    hoteli: "u8-l5#grammar-masculine-nouns-v",
    ulica: "u9-l5#trvale-bydlisko",
    ulici: "u8-l5#grammar-where-locative-case",
    reštaurácii: "u8-l5#grammar-where-locative-case",
    lebo: "u7-l4#pretoze",
    do: "u10-l3#grammar-prepositions-choose-case",
    z: "u2-l1#som-z-irska",
    // Another sense than the word's first card: dinner (not evening), having (not Mám sa
    // dobre), the future of byť and ísť (not Odkiaľ si?, not Choďte), going (not Choďte),
    // liking (mať rád, not a colour), Slovak the language (not a Slovak paper), s kým (not
    // Kto je to?), coffee (not a coffee break); a town, a table and a friend on the card
    // that teaches the word, not on a grammar card's example of another point.
    večera: "u6-l6#grammar-pozvat-pit-niest",
    večeru: "u6-l6#grammar-pozvat-pit-niest",
    mám: HAVE,
    máme: HAVE,
    bude: BUDEM,
    budem: BUDEM,
    budeš: BUDEM,
    budeme: BUDEM,
    budú: BUDEM,
    nebude: BUDEM,
    pôjdem: POJDEM,
    pôjdete: POJDEM,
    pôjdu: POJDEM,
    nepôjde: POJDEM,
    ísť: "u5-l5#grammar-ist-go",
    rád: "u5-mam-rad#grammar-mat-rad-like",
    rada: "u5-mam-rad#grammar-mat-rad-like",
    slovensky: "u2-l4#grammar-verbs-ending-each",
    kým: "u10-l3#grammar-four-cases-one",
    kávu: "u5-l1#kava-a-mineralka",
    mesto: "u4-l1#mesto",
    stole: "u3-l3#stol",
    kamarátka: "u2-l3#grammar-people-he-she",
    kamarátkou: "u2-l3#grammar-people-he-she",
    // Glossed: the course's card is B1's.
    obrázku: null,
  },
  names: ["anna"],
};
