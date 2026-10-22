// What B1 must cover (CONTENT-PIPELINE.md, stages 1, 3 and 4). Checked by
// `npm run course:coverage -- b1`, which also verifies every "in" below: the named
// lessons must exist and match the probe. B1 knows A1 and A2: their words and points count.
//
// Until the B1 units are written each item is placed in a unit (`in: ["u5"]`);
// `--planned` checks a probe against its whole unit. Once a unit's lessons are written,
// replace the unit with the lessons that teach the item. Each unit's items, its field
// words, and why an item the book lesson doesn't teach landed there:
// research/b1-plan/checklist-uN.md (local only).
//
// The checklist is from outside the book, from four sources (full references in
// `sources`):
// - CEFR grid: the self-assessment grid's B1 column, CEFR 2001 Table 2, read as
//   reprinted in the 2018 Companion Volume, Appendix 2 (pp. 167–170).
// - CEFR scales: the 2001 illustrative scales at B1, CEFR ch. 4.4 and 5.2; cited from
//   the published text, not re-read (coe.int refused the fetch).
// - CEFR CV: the 2018 Companion Volume's online interaction and mediation rows, the
//   same Appendix 2, column B1 (the 2020 edition has the same rows).
// - SAS B1: the Comenius University programme (Studia Academica Slovaca, FiF UK, 2007),
//   stage III B1: the profile p. 9, the ten blocks pp. 31–37, the sample tests
//   pp. 68–73. A2's checklist used its stage II.
//
// What A1's and A2's checklists require, or their lessons teach, was left out unless
// B1 goes further (the item then says what A1 and A2 have): the vocative (neither
// standard asks for it at B1); sentences with a dative subject (Je mi zima, Chce sa
// mi spať); the imperative, the irregular verbs, the cases one by one, the comparison
// of adjectives and adverbs, the present conditional and the simple time clauses,
// which SAS revises at B1; and from A2's lessons, reported speech with že, či and
// aby, chcieť, aby and aby for purpose, -anie nouns for hobbies, the stative passive
// (Večera je uvarená), mal by si, and pronouns after prepositions. No probe below
// matches A1's and A2's Slovak.
//
// Textbook lessons 1–10 are units 1–10. The printed book binds lesson 6 (PDF 88–105)
// before lesson 5 (PDF 106–127); the course keeps the contents page's order, since
// lesson 6 uses the genitive plural that lesson 5 teaches.

import { units } from "../b1";
import { a1 } from "./a1";
import { a2 } from "./a2";
import type { Level } from "./types";

const GRID = "CEFR grid";
const SCALES = "CEFR scales";
const CV = "CEFR CV";
const SAS = "SAS B1";

export const b1: Level = {
  key: "b1",
  name: "B1",
  units,
  knows: [a1, a2],
  textbook: {
    title: "Krížom-krážom Slovenčina B1 (Kamenárová et al., 2011)",
    inventory: "research/inventory/b1",
    lessons: Array.from({ length: 10 }, (_, i) => ({ lesson: i + 1, unit: i + 1 })),
  },
  sources: {
    [GRID]:
      "Council of Europe (2001), Common European Framework of Reference for Languages, Table 2: the self-assessment grid, column B1; read as reprinted in Council of Europe (2018), CEFR Companion Volume with New Descriptors, Appendix 2 (pp. 167–170), whose B1 column keeps the 2001 wording for listening, reading, spoken interaction and spoken production",
    [SCALES]:
      "Council of Europe (2001), CEFR ch. 4.4 and 5.2, the illustrative scales at B1 (Conversation, Informal discussion, Goal-oriented co-operation, Transactions to obtain goods and services, Information exchange, Reading correspondence, Reading for information and argument, Listening to audio media and recordings, Sustained monologue, Correspondence, Coherence and cohesion)",
    [CV]:
      "Council of Europe (2018), CEFR Companion Volume with New Descriptors, Appendix 2: the self-assessment grid with online interaction and mediation (pp. 167–170), column B1: Written and online interaction, Mediating a text, Mediating concepts, Mediating communication. The same rows are in the 2020 Companion volume",
    [SAS]:
      "J. Pekarovičová, Ľ. Žigová, M. Mošaťová (2007), Vzdelávací program Slovenčina ako cudzí jazyk, Studia Academica Slovaca, FiF UK Bratislava, III. stupeň B1 mierne pokročilý: the B1 profile (p. 9), the aims, skills, text work and the ten blocks with their topics and grammar (pp. 31–37), and the B1 sample tests (pp. 68–73). The standard A2's checklist used, one stage on",
  },

  // Core words by everyday field, beyond A1's and A2's fields and, as far as a check
  // of the exact dictionary form in A1 + A2 shows, not taught there yet (B1 knows both,
  // so their words would count as covered anyway). The fields the B1 standards' topics
  // and situations need. The last four are controls, topics a B1 textbook keeps anyway
  // (SAS blocks 4, 5, 6 and 10). The comment on each says which units carry its words;
  // checklist-uN.md splits them word by word.
  fields: [
    {
      // u1 (looking for work), u6 (at work)
      name: "work and the workplace",
      words: "nadriadený výpoveď nezamestnaný nezamestnanosť podnikateľ živnostník prax skúsenosť uchádzač žiadosť mzda nadčas dôchodok kvalifikácia povýšenie prepustiť zručnosť kolektív".split(" "),
    },
    {
      // u2
      name: "housing and moving",
      words: "sťahovať nájom nájomník prenajímateľ majiteľ vlastník nehnuteľnosť výťah pivnica garáž strecha kúrenie plyn elektrina hypotéka sídlisko rekonštrukcia opraviť".split(" "),
    },
    {
      // u5 (complaints, trips), u6 (warranty, receipts), u8 (poškodený)
      name: "complaints and travel problems",
      words: "reklamácia reklamovať sťažnosť sťažovať záruka poškodený chybný účtenka náhrada odškodnenie prípoj colnica clo zájazd".split(" "),
    },
    {
      // u6 (the driving school)
      name: "driving and the roads",
      words: "vodič riadiť križovatka semafor chodec priechod parkovisko tankovať benzín nehoda rýchlosť pneumatika brzda brzdiť predbiehať pruh".split(" "),
    },
    {
      // u4
      name: "health and the body beyond A2",
      words: "pľúca pečeň oblička kosť sval krv mozog chrbtica kĺb úraz rana operácia očkovanie injekcia príznak cukrovka obväz náplasť ošetriť vyliečiť".split(" "),
    },
    {
      // u4 (diet), u10 (taste)
      name: "food, taste and diet",
      words: "chutný kyslý horký štipľavý mastný pikantný výživa výživný strava diéta vegetarián korenie tuk bielkovina surovina".split(" "),
    },
    {
      // u4 (online), u9 (the news)
      name: "media and the internet",
      words: "spravodajstvo rozhlas vysielať divák poslucháč čitateľ reklama médium komentár zdieľať zverejniť stiahnuť aplikácia súkromie".split(" "),
    },
    {
      // u3 (feelings), u4 (character)
      name: "feelings and character",
      words: "spoľahlivý zodpovedný úprimný čestný sebecký tolerantný trpezlivý žiarlivý skromný zvedavý sklamaný nadšený zúfalý závidieť obava radosť strach".split(" "),
    },
    {
      // u4
      name: "relationships",
      words: "vzťah priateľstvo manželstvo nevesta ženích rozvod rozviesť rozchod hádka verný dôverovať odpustiť podporovať".split(" "),
    },
    {
      // u1
      name: "education",
      words: "škôlka gymnázium maturita vysvedčenie žiak učivo vyučovanie odbor absolvent bakalár magister".split(" "),
    },
    {
      // u1 (offices), u6 (services)
      name: "services and offices",
      words: "úrad úradník žiadateľ tlačivo doklad potvrdenie kópia pečiatka lehota vybaviť povolenie poistka prevod pobočka kaderník servis čistiareň".split(" "),
    },
    {
      // u2 (saving, paying off), u6 (banks and shops), u9 (taxes, the budget)
      name: "money and spending",
      words: "výpredaj úver pôžička splátka dlh sporiť úspora investovať rozpočet daň poistenie".split(" "),
    },
    {
      // u7, u10 (pieseň, tradícia, zvyk)
      name: "culture and the arts",
      words: "umenie umelec dielo literatúra spisovateľ básnik báseň poviedka rozprávka maliar socha opera orchester herec režisér dej pieseň tradícia zvyk".split(" "),
    },
    {
      // u9
      name: "society and politics",
      words: "štát vláda parlament prezident minister voľby voliť volič strana politika politik občan demokracia cudzinec menšina".split(" "),
    },
    {
      // u8
      name: "crime and the law",
      words: "polícia policajt krádež ukradnúť zločin páchateľ podvod obeť zatknúť súd sudca právnik zákon vinný trest väzenie".split(" "),
    },
    {
      // u5
      name: "the environment",
      words: "prostredie klíma ekologický odpad smeti recyklovať triediť znečistenie ovzdušie energia šetriť plast chrániť ochrana povodeň sucho".split(" "),
    },
    {
      // u10
      name: "Slovak cuisine",
      control: true,
      words: "bryndza haluška piroh lokša oštiepok parenica slanina klobása žinčica korbáčik".split(" "),
    },
    {
      // u10, u2 (drevenica), u7 (kroj)
      name: "folk culture",
      control: true,
      words: "kroj folklór ľudový fujara jarmok salaš valach drevenica výšivka čipka".split(" "),
    },
    {
      // u3
      name: "competitive sport",
      control: true,
      words: "olympiáda medaila majstrovstvá finále pretek rekord gól rozhodca tréning trénovať".split(" "),
    },
    {
      // u7
      name: "fashion",
      control: true,
      words: "móda trend kolekcia návrhár elegantný šperk doplnok látka vzor obliekať".split(" "),
    },
  ],

  checklist: [
    // ── Grammar: SAS B1 (pp. 35–37, and the sample tests pp. 68–73), and what B1
    //    adds to A2's grammar. Each says what A1/A2 already have.
    {
      id: "conditional-past", kind: "grammar", source: SAS, item: "The past conditional, for what would have happened (Bol by som prišiel. Keby sme boli vedeli, boli by sme zostali doma), and where by goes in it (SAS block 9). A2 has the present conditional and keby with it",
      in: ["u3"], probe: "\\b(ke)?by\\s+(som|si|sme|ste)\\s+(bol|bola|boli)\\s+\\p{L}+(l|la|li|lo)\\b|\\b(bol|bola|bolo|boli)\\s+by\\s+(som\\s+|si\\s+|sme\\s+|ste\\s+)?\\p{L}+(l|la|li|lo)\\b",
    },
    {
      id: "passive", kind: "grammar", source: SAS, item: "The passive of events: byť + the passive participle, with when and by whom (Hrad bol postavený v 13. storočí. Kniha bola preložená do angličtiny), and the reflexive passive (Hrad sa staval sto rokov. Lístky sa predávajú pri vchode). Turning active sentences into passive ones is a B1 test task (p. 73). A2 has the passive of a state (Večera je uvarená)",
      in: ["u8", "u10"], probe: "\\b(bol|bola|bolo|boli|bude|budú|je|sú)\\s+(\\p{L}+\\s+)?(postaven|založen|vybudovan|zničen|preložen|namaľovan|vynájden|objaven|zvolen|zbúran|vydan|nakrúten|zrekonštruovan|zatknut|odsúden)\\p{L}* ; \\b(stavia|stavajú|predáva|predávajú|vyrába|vyrábajú|pestuje|pestujú|používa|používajú|oslavuje|oslavujú|vyučuje|vyučujú)\\s+sa\\b|\\bsa\\s+(stavia|stavala|staval|stavali|predáva|predávajú|predávali|vyrába|vyrábajú|vyrábal|pestuje|pestujú|používa|používajú|oslavuje|oslavujú|vyučuje|vyučujú)\\b",
    },
    {
      id: "passive-participles", kind: "grammar", source: SAS, item: "The passive participle made from any verb (-ný, -tý: rozbiť → rozbitý, zabudnúť → zabudnutý, poškodiť → poškodený) and used before a noun (rozbité okno, zabudnutý dáždnik, ukradnutá peňaženka). A2 has a few after byť, and zrušený let and zlomená ruka as phrases",
      in: ["u8"], probe: "\\b(rozbit|zabudnut|ukradnut|poškoden|straten|zamknut|odcudzen)(ý|á|é|í|ého|ej|ú|om|ou|ých|ým|ými)\\s+\\p{L}{3,}",
    },
    {
      id: "verbal-nouns", kind: "grammar", source: SAS, item: "Verbal nouns in a written style (SAS blocks 6 and 7, deverbatíva): after prepositions (po prečítaní, pri varení, počas čakania), on notices (Fajčenie zakázané), and from perfective and -tie verbs (prečítanie, umytie). A2 has -anie, -enie nouns for hobbies (lyžovanie)",
      in: ["u6"], probe: "\\b(po|pri|počas|pred)\\s+\\p{L}+(aní|ení|tí|ania|enia|tia|aním|ením|tím)\\b",
    },
    {
      id: "relative-ktory-all", kind: "grammar", source: SAS, item: "ktorý in every case, singular and plural, after prepositions (ľudia, s ktorými pracujem; mesto, v ktorom som vyrástol; kolegovia, ktorých si vážim). A2 has ktorý in the nominative and a few singular cases",
      in: ["u9"], probe: "\\b(ktorých|ktorými)\\b ; ,\\s*(s|so|o|v|vo|na|pri|po|k|ku|od|do|z|zo|za|pre|bez|u)\\s+(ktorým|ktorými|ktorom|ktorej|ktorého|ktorú|ktorých|ktorému)\\b",
    },
    {
      id: "relative-co-kde", kind: "grammar", source: SAS, item: "Relative clauses with čo, kto, kde, kam, odkiaľ (to, čo potrebuješ; ten, kto príde prvý; mesto, kde som sa narodila; dedina, odkiaľ pochádza)",
      in: ["u1"], probe: "\\b(to|všetko|niečo|nič|ten|tá|tí|toho|tomu|tým),\\s+(čo|kto)\\b ; \\b(mesto|meste|miesto|mieste|dom|krajina|krajine|dedina|dedine|tam|ulica|ulici|izba|izbe|reštaurácia|reštaurácii|krajiny|mesta|dediny),\\s+(kde|kam|odkiaľ)\\b",
    },
    {
      id: "cause", kind: "grammar", source: SAS, item: "Cause and consequence beyond pretože, lebo and preto (A2): keďže, totiž, vďaka tomu, že, kvôli tomu, že; takže, a preto",
      in: ["u7"], probe: "\\bkeďže\\b ; \\btakže\\b|\\btotiž\\b|\\bvďaka tomu, že\\b|\\bkvôli tomu, že\\b",
    },
    {
      id: "concession", kind: "grammar", source: SAS, item: "Concession and contrast: hoci, aj keď, napriek tomu (, že), predsa, zatiaľ čo, avšak (Hoci pršalo, išli sme von)",
      in: ["u7"], probe: "\\b(hoci|aj keď|i keď)\\b ; \\bnapriek tomu\\b|\\bzatiaľ čo\\b|\\bavšak\\b|\\bpredsa\\b",
    },
    {
      id: "condition", kind: "grammar", source: SAS, item: "Conditions (SAS block 8, vyjadrovanie podmienky): pokiaľ and v prípade, že beside ak, and the unreal condition in the past (Keby som bol vedel, …). A2 has ak + the future and keby + the present conditional",
      in: ["u9"], probe: "\\bpokiaľ\\b|\\bv prípade, že\\b ; \\bkeby\\s+(som|si|sme|ste)?\\s*(bol|bola|boli|bolo)\\s+\\p{L}+(l|la|li|lo)\\b",
    },
    {
      id: "aby-more", kind: "grammar", source: SAS, item: "aby after impersonal phrases (Je dôležité, aby si prišiel včas. Treba, aby…) and namiesto toho, aby. A2 has chcieť, aby, aby for purpose and for passing on a request",
      in: ["u9"], probe: "\\b(dôležité|potrebné|nutné|treba|lepšie),\\s*aby\\b|\\bnamiesto toho,?\\s*aby\\b",
    },
    {
      id: "reporting", kind: "grammar", source: `${SAS}; ${GRID}`, item: "Retelling what others said, asked and wanted, with reporting verbs beyond povedať and pýtať sa (tvrdiť, oznámiť, vysvetliť, priznať, požiadať, aby…, poprosiť, aby…). A2 has povedal, že and pýtal sa, či",
      in: ["u8"], probe: "\\b(tvrdil|tvrdila|tvrdili|oznámil|oznámila|oznámili|vysvetlil|vysvetlila|vysvetlili|priznal|priznala|priznali|zdôraznil|zdôraznila|uviedol|uviedla)\\p{L}*(\\s+\\p{L}+)?,\\s+že\\b ; \\b(požiada|poprosi|odporuči)\\p{L}*(\\s+\\p{L}+)?,\\s*aby\\b",
    },
    {
      id: "indirect-questions", kind: "grammar", source: SAS, item: "Indirect questions in polite requests (Mohli by ste mi povedať, kedy odchádza vlak? Viete, či je tu niekde lekáreň?), with every question word. A2 has neviem, či and pýtal sa, či",
      in: ["u1"], probe: "\\b(mohli by ste mi povedať|môžete mi povedať|viete mi povedať|nevedeli by ste mi povedať|neviete|viete),?\\s+(kde|kedy|ako|koľko|či|kto|čo|prečo|odkiaľ|kam|ktorý|ktorá|ktoré)\\b",
    },
    {
      id: "aspect-all", kind: "grammar", source: SAS, item: "Aspect in every tense and mood (SAS block 4, vidové dvojice): the imperfective after začať and prestať, iteratives for past habits (chodievali sme, hrával), and the perfective for a result. A2 has the frequent pairs, their meaning and the future",
      in: ["u3"], probe: "\\b(začal|začala|začali|začnem|začneš|začne|začneme|začnite|začni|prestal|prestala|prestali|prestaň|prestaňte|prestanem|prestane)\\s+(\\p{L}+\\s+)?\\p{L}+ť\\b ; \\b(chodieva|robieva|hrával|hrávala|hrávali|čítava|pozeráva)\\p{L}*",
    },
    {
      id: "motion-prefixes", kind: "grammar", source: SAS, item: "Verbs of motion with prefixes, in both aspects (vojsť / vchádzať, vyjsť / vychádzať, obísť, zísť, dôjsť, vyniesť, odniesť, zaviezť), and what each prefix means (SAS block 7). A2 has prísť and odísť",
      in: ["u5"], probe: "\\b(vojsť|vojdem|vojde|vojdite|vošiel|vošla|vošli|vchádza|vchádzam|vchádzajú|obísť|obišiel|obišla|obišli|zísť|zišiel|zišla|zišli|zíďte|dôjsť|dôjdem|došiel|došla|došli) ; \\b(vyniesť|vyniesol|vyniesla|vynes|vynesie|odniesť|odniesol|odniesla|odnes|odnesie|zaniesť|zaniesol|zaniesla|zanes|zanesie|odviezť|odviezol|odviezla|odvezie|zaviezť|zaviezol|zaviezla|zavez|zavezie|priviezť|priviezol|priviezla|privezie)\\b",
    },
    {
      id: "prefix-meanings", kind: "grammar", source: SAS, item: "Verbal prefixes as word-building (SAS block 1, odvodzovanie): what do-, pre-, roz-, vy-, za-, od- add beyond the perfective (dopísať, prepísať, rozbaliť, dočítať, prerobiť, odložiť). A2 has prefixes for the perfective (písať → napísať)",
      in: ["u8"], probe: "\\b(dopísal|dopísala|dopíšem|dopísať|prepísať|prepíšem|prepísal|prepísala|rozbaliť|rozbalil|rozbalila|rozbaľ|dočítať|dočítal|dočítala|dopiť|dopil|dopila|dojesť|dojedol|dojedla|prerobiť|prerobil|prerobila|odložiť|odložil|odložila|rozdeliť|rozdelil|rozdelila)\\b",
    },
    {
      id: "comparison-more", kind: "grammar", source: SAS, item: "Comparison beyond A2 (SAS block 8 revises it): oveľa / omnoho + comparative, čo naj- (čo najskôr), čím …, tým …, rovnako ako, taký istý ako",
      in: ["u2"], probe: "\\b(oveľa|omnoho)\\s+\\p{L}+(ejší|ejšia|ejšie|ší|šia|šie|ej)\\b|\\bčo\\s+naj\\p{L}+ ; \\bčím\\s+\\p{L}+,\\s*tým\\b|\\brovnako\\s+(\\p{L}+\\s+)?ako\\b|\\btak(ý|á|é)\\s+ist(ý|á|é)\\b",
    },
    {
      id: "numerals-cases", kind: "grammar", source: SAS, item: "Numerals in every case (s dvoma kolegami, k trom, od piatich do siedmich) and numerical facts: years and centuries (v 14. storočí), fractions (polovica, tretina, štvrtina). SAS blocks 5 and 8. A1 has numerals to 100 and dvoch in the accusative, A2 numbers from five with the genitive",
      in: ["u10"], probe: "\\b(dvoma|dvom|troma|trom|štyrmi|štyrom|piatimi|piatim|piatich|šiestich|siedmich|ôsmich|deviatich|desiatich|dvadsiatich)\\b ; \\bstoroč|\\b(polovic|tretin|štvrtin)",
    },
    {
      id: "possessives-cases", kind: "grammar", source: SAS, item: "Possession (SAS block 10, posesívne vzťahy): possessive adjectives in every case (v otcovom aute, z Emminho mobilu, k bratovmu domu). A1 has otcov and Emmin in the nominative, A2 meets s Luciinou rodinou as a phrase",
      in: ["u5"], probe: "\\b(otcov|bratov|dedkov|ujov|synov|Tomášov|Marekov|Petrov|Samkov|mamin|sestrin|babkin|tetin|Emmin|Luciin|Zuzanin)(ho|mu|om|ým|ých|ými)\\b",
    },
    {
      id: "plural-persons", kind: "grammar", source: SAS, item: "People in the plural: the nominative of nationalities and professions (-ia, -ovia, -i: Angličania, Rakúšania, sudcovia, politici, úradníci; SAS block 3), and these people in every plural case (o slovenských politikoch, s cudzincami, k obyvateľom). A1–A2 have the plural cases with students, friends and family",
      in: ["u1"], probe: "\\b(Angličania|Rakúšania|Američania|Taliani|Francúzi|Maďari|Poliaci|politici|sudcovia|úradníci|podnikatelia|občania|cudzinci|obyvatelia|policajti|vodiči) ; \\b(o|po|pri|s|so|k|ku|od|pre|medzi)\\s+(\\p{L}+\\s+){0,2}(politik|sudc|úradník|cudzinc|obyvateľ|zamestnanc|podnikateľ|občan|Angličan|Rakúšan)(och|om|ov|mi|ami)\\b",
    },
    {
      id: "clitics", kind: "grammar", source: SAS, item: "The order of the short words (SAS block 9, postavenie enklitík): the auxiliary or by first, then sa / si, then the dative, then the accusative (Včera som si ho kúpil. Rád by som sa vás niečo opýtal. Bol by som ti to povedal). A2 has the dative before the accusative (Pošlem ti ho)",
      in: ["u7"], probe: "\\b(som|si|sme|ste)\\s+si\\s+(ho|ju|ich|to)\\b ; \\bby\\s+(som|si|sme|ste)\\s+(sa|si)\\s+(\\p{L}+\\s+)?(ťa|vás|nás|ho|ju|ich|to|mu|jej|im|ti|vám|nám)\\b|\\bby\\s+(som|si|sme|ste)\\s+(ti|mu|jej|vám|nám|im|mi)\\s+(ho|ju|ich|to)\\b",
    },
    {
      id: "pronoun-forms", kind: "grammar", source: SAS, item: "Pronoun forms (SAS block 9, krátke tvary zámen): the contracted forms after prepositions (preňho, naňho, doňho, oň, zaň) and the long forms for contrast (Jeho poznám, ju nie). A1 has pre neho, o ňom, A2 the dative short and long forms",
      in: ["u7"], probe: "\\b(preňho|naňho|oňho|zaňho|doňho|poňho|preň|naň|zaň|doň|oň)\\b ; \\b(jeho|jej|teba|mňa|ju|nás)\\s+(poznám|nepoznám|vidím|nevidím|ľúbim|pozývam|pozvem)\\b",
    },
    {
      id: "reflexive-si-reciprocal", kind: "grammar", source: SAS, item: "Reflexive verbs whose si changes the meaning (uvedomiť si, vážiť si, zvyknúť si na), and the reciprocal sa / si (rozumejú si, pomáhame si, poznáme sa). A1–A2 have the everyday ones and všimnúť si",
      in: ["u4"], probe: "\\b(všimol|všimla|všimli|všimnúť|všimni|všimnite|uvedomil|uvedomila|uvedomiť|uvedomujem|vážim|vážiť|vážia|zvykol|zvykla|zvyknúť|zvykám|zvykáš)\\s+si\\b|\\bsi\\s+(všimol|všimla|všimli|všimnúť|uvedomil|uvedomila|uvedomiť|uvedomujem|vážim|vážia|zvykol|zvykla|zvyknúť|zvykám)\\b ; \\b(rozumejú|pomáhajú|pomáhame|rozumieme|telefonujú|dôverujú)\\s+si\\b|\\bsi\\s+(rozumejú|pomáhajú|pomáhame|rozumieme|dôverujú)\\b",
    },
    {
      id: "verb-prepositions", kind: "grammar", source: SAS, item: "Verbs with a preposition and its case (SAS 3.3.1, väzba predikátov): zaujímať sa o, starať sa o, sťažovať sa na, rozhodnúť sa pre, spoliehať sa na, závisieť od",
      in: ["u2"], probe: "\\b(zaujíma\\p{L}*|stará\\p{L}*|staral\\p{L}*|staraj\\p{L}*|sťažuj\\p{L}*|sťažoval\\p{L}*|rozhodol|rozhodla|rozhodli|rozhodnem|rozhodnúť|spolieha\\p{L}*)\\s+sa\\s+(o|na|pre)\\b|\\bsa\\s+(zaujíma\\p{L}*|stará\\p{L}*|staral\\p{L}*|sťažuj\\p{L}*|sťažoval\\p{L}*|rozhodol|rozhodla|rozhodli|spolieha\\p{L}*)\\s+(o|na|pre)\\b ; \\bzávis(í|ia|ieť|elo|el)\\s+(od|na)\\b",
    },
    {
      id: "place-direction", kind: "grammar", source: SAS, item: "Place and direction (SAS block 2, lokálne a priestorové vzťahy): pod, nad, pred, za, medzi + the accusative for where to and + the instrumental for where (Daj to pod stôl / Je to pod stolom), and spod, spoza, spred for where from",
      in: ["u3"], probe: "\\b(pod|nad|pred|za|medzi)\\s+(stôl|posteľ|skriňu|stoličku|okno|strom|gauč|pohovku|lampu|obraz|dvere|dom)\\b ; \\b(spod|spoza|sponad|spred|spomedzi)\\b",
    },
    {
      id: "time-relations", kind: "grammar", source: SAS, item: "Time relations (SAS block 4, časové vzťahy): len čo, hneď ako, zatiaľ čo, až kým, odkedy / odvtedy, and za + time for how long it took (Za hodinu som to mal hotové). A2 has keď, kým, až, potom ako, predtým ako",
      in: ["u6"], probe: "\\b(len čo|hneď ako|zatiaľ čo|až kým|odvtedy|dovtedy, kým|odkedy) ; \\bza\\s+(hodinu|dve hodiny|tri hodiny|týždeň|dva týždne|mesiac|rok|päť minút|pol hodiny|desať minút)\\s+(\\p{L}+\\s+)?(som|sme|si|ste)\\b",
    },
    {
      id: "modality", kind: "grammar", source: SAS, item: "Necessity and permission without a modal verb (SAS block 6, modálne vzťahy): treba / netreba, je potrebné, je nutné, je zakázané, je dovolené; and musieť in the conditional (Musel by si to vrátiť). A1 has smieť, A2 mal by si",
      in: ["u4"], probe: "\\b(treba|netreba|je potrebné|je nutné|je zakázané|je dovolené|nie je potrebné|nie je nutné)\\b ; \\b(musel|musela|museli)\\s+by\\b|\\bby\\s+(som|si|sme|ste)\\s+(musel|musela|museli)\\b",
    },
    {
      id: "people-names", kind: "grammar", source: SAS, item: "Names of people made from places and verbs, and their feminine forms (SAS block 3, tvorenie názvov osôb, prechyľovanie): Bratislava → Bratislavčan, Bratislavčanka; Košice → Košičan; obyvateľ, obyvateľka; vodič, vodička",
      in: ["u10"], probe: "\\b(Bratislavčan|Košičan|Pražan|Viedenčan|Londýnčan|Parížan|Prešovčan|Žilinčan|Trnavčan|Nitrian|obyvateľ)\\p{L}*",
    },
    {
      id: "adjectives-from-nouns", kind: "grammar", source: SAS, item: "Adjectives made from nouns (SAS block 6; sample test p. 73): -ský, -cký, -ový, -ný, -ený for origin and material (mesto → mestský, gotika → gotický, drevo → drevený, kameň → kamenný, koža → kožený)",
      in: ["u10"], probe: "\\b(dreven|kamenn|gotick|barokov|tehlov|meden|sklenen|vlnen|bavlnen|kožen|dedinsk|plastov|papierov|hlinen)(ý|á|é|í|ého|ej|ú|om|ou|ých|ým|ými)\\b",
    },
    {
      id: "diminutives", kind: "grammar", source: SAS, item: "Diminutives and the sound changes they bring (SAS block 6, alternácie pri tvorení substantív): stôl → stolík, dom → domček, kniha → knižka, ruka → rúčka, slnko → slniečko",
      in: ["u2"], probe: "\\b(stolík|stolíku|domček|domčeku|knižka|knižku|knižky|rúčka|rúčky|slniečko|vodička|mačička|vtáčik|chlebík|kvietok|kvietky|hrnček|hrnčeka|okienko|uško|očko)\\b",
    },

    // ── Situations: SAS B1's blocks, and the CEFR scales at B1.
    {
      id: "job-application", kind: "situation", source: SAS, item: "Applying for a job: a job ad, a structured CV, a cover letter, the interview (experience, strengths, what you expect). SAS blocks 1 and 2",
      in: ["u1"], probe: "\\b(uchádzač|výberov(é|ého|om) konan|pracovn(á|ú|ej|é|ých) ponuk|voľn(é|ého|ých) (pracovn(é|ého|ých) )?miest|motivačn)\\p{L}* ; \\bžiados(ť|ti)\\b",
    },
    {
      id: "workplace", kind: "situation", source: SAS, item: "At work: describing what your job involves, your working day and conditions (pracovná doba, nadčasy, zmluva), colleagues and the boss. SAS blocks 2 and 4",
      in: ["u6"], probe: "\\bpracovn(é|ých|ými) podmien|\\bpracovn(á|ú|ej) dob|\\bnadčas ; \\bpracovn(á|ú|ej) zmluv|\\bvýpove(ď|de)\\b",
    },
    {
      id: "housing-problems", kind: "situation", source: SAS, item: "Housing beyond renting a room (SAS block 2, bytové problémy): moving, a lease and its deposit, bills, things that break and getting them repaired, owning a flat (hypotéka, stavebné sporenie). A2 has the flat ad and renting",
      in: ["u2"], probe: "\\b(nájomn(á|ú|ej) zmluv|kauci|prenajímateľ|hypoték|stavebn(é|ého|om) sporen) ; \\b(opravár|inštalatér|elektrikár|vytopil|vytopila|vytopili|upchat|kvapká)",
    },
    {
      id: "complaints", kind: "situation", source: SCALES, item: "Complaining and returning things (Transactions, B1: making a complaint, returning an unsatisfactory purchase): a faulty product under warranty, a complaint at a hotel or restaurant, explaining what's wrong and asking for a solution",
      in: ["u5"], probe: "\\breklamác|\\breklamova ; \\bsťažnos|\\bsťažova|\\bzáruk",
    },
    {
      id: "authorities", kind: "situation", source: `${SCALES}; ${SAS}`, item: "Dealing with the authorities (Transactions, B1; SAS block 1, osobné dokumenty): a residence permit, the foreign police, an application, a certificate, your documents",
      in: ["u1"], probe: "\\búrad ; \\b(povoleni(e|a|ím) na pobyt|cudzineck|potvrdeni|tlačiv|žiados(ť|ti))",
    },
    {
      id: "services", kind: "situation", source: SCALES, item: "Services beyond A2 (less routine situations in banks and shops): opening an account and making a transfer, insurance and a claim, the hairdresser, a repair shop or dry cleaner's",
      in: ["u6"], probe: "\\b(prevod|poistk|poistn(á|ú|ej) udalos|účet si otvor|otvoriť (si )?účet) ; \\b(kaderní|servis|čistiar)",
    },
    {
      id: "health-more", kind: "situation", source: SAS, item: "Health in more detail (SAS block 9, and block 5's healthy eating): an illness and its course, an injury, treatment, an operation, vaccination, prevention and a healthy lifestyle. A2 has the doctor, the pharmacy and the insurance card",
      in: ["u4"], probe: "\\b(operáci|očkovan|vyšetren|úraz|zlomen|prevenci|liečb|diagnóz|injekci|pacient) ; \\bzdrav(ý|ého|om|ým) životn|\\bzdrav(á|ej|ú|ou) výživ|\\bzdravo (žiť|žijem|jesť|sa stravovať)",
    },
    {
      id: "travel-problems", kind: "situation", source: `${GRID}; ${SCALES}`, item: "When something goes wrong on a trip (most situations likely to arise whilst travelling): a missed connection, a cancelled flight, lost or stolen luggage or documents, reporting it to the police. A2 has a missed bus, a lost passport and a cancelled flight",
      in: ["u8"], probe: "\\b(zmeškal|zmeškala|zmeškali|zmeškať|ukradli|ukradol|ukradla|ukradnut|zrušili|zrušený let|let (bol |je )?zrušený) ; \\bpolíci|\\bpolicajt",
    },
    {
      id: "driving", kind: "situation", source: SAS, item: "Driving and the roads (SAS block 7, pravidlá cestnej premávky, doklady): the driving licence, rules of the road, crossroads and lights, pedestrians, refuelling, an accident. A2 has a traffic jam on the motorway",
      in: ["u6"], probe: "\\bvodičsk(ý|ého|om|ým) preukaz|\\bvodičák|\\bautoškol ; \\b(križovatk|semafor|tankova|benzínk|čerpac|chodc)",
    },
    {
      id: "opinions", kind: "situation", source: `${SAS}; ${SCALES}`, item: "Discussing (SAS block 4, súhlas, nesúhlas; Informal discussion, B1): giving and asking for opinions, agreeing and disagreeing, weighing advantages and disadvantages (Súhlasím s tebou. Na jednej strane…, na druhej strane…)",
      in: ["u2"], probe: "\\b(súhlasím|nesúhlasím|súhlasíte|nesúhlasíte|súhlasíš|nesúhlasíš)\\b ; \\b(výhod|nevýhod)",
    },
    {
      id: "culture-event", kind: "situation", source: SAS, item: "A cultural event and talking about it afterwards (SAS block 6, návšteva kultúrneho podujatia, referovanie): the plot, the main character, the director and actors, what you thought; etiquette (čo sa patrí a čo nie)",
      in: ["u7"], probe: "\\b(dej|deja|deji|dejom)\\b|\\bhlavn(ý|á|ou|ého|ej|ú) (hrdin|postav) ; \\b(réži|režisér|herc|herečk)",
    },
    {
      id: "food-diet", kind: "situation", source: SAS, item: "Food and diet (SAS block 5): Slovak national cuisine and festive dishes, healthy eating, special diets (vegetarián, bez lepku), presenting your own country's cuisine. A2 has cooking and a recipe",
      in: ["u10"], probe: "\\b(vegetarián|vegán|bezlepkov|bez lepku|zdrav(á|ej|ú|ou) výživ|kalóri|diét) ; \\b(bryndz|halušk|pirohy|pirohov|lokš|oštiepok|národn(á|ej|ú|ou) kuchyň)",
    },
    {
      id: "formal-letters", kind: "situation", source: SAS, item: "Formal letters and e-mails (SAS 3.3.3, osobný / formálny list; block 7, list zo študijnej / pracovnej cesty): an application, a complaint, an enquiry (Obraciam sa na Vás…, Vopred ďakujem za odpoveď, S úctou). A2 has the openings and closings",
      in: ["u5"], probe: "\\b(obraciam sa na (vás|vaš)|v nadväznosti na|vopred ďakujem|dovoľujem si) ; \\bs úctou\\b|\\bs pozdravom\\b",
    },
    {
      id: "sport", kind: "situation", source: SAS, item: "Sport and competitions (SAS block 4, šport rekreačný a závodný, olympijské hry): winter and summer sports, a match and its result, the Olympics. A2 has vyhrať and víťaz from a quiz",
      in: ["u3"], probe: "\\b(olympi|medail|remíz|rekord) ; \\b(zápas|prehral|prehrala|prehrali|pretek)",
    },

    // ── Topics: SAS B1's blocks, and the CEFR grid's "current events".
    {
      id: "education", kind: "topic", source: SAS, item: "Education and its stages (SAS block 1, etapy v živote jednotlivca): kindergarten, school, secondary school and the maturita, university, learning as an adult",
      in: ["u1"], probe: "\\b(škôlk|materskej škol|materská škola|gymnázi|maturit|stredn(á|ej|ú|ou) škol) ; \\b(celoživotn|vzdelávan|absolvent|rekvalifik)",
    },
    {
      id: "work-society", kind: "topic", source: SAS, item: "Work in society (SAS block 1): why people study and work, unemployment, equal chances for women and men",
      in: ["u6"], probe: "\\bnezamestnan ; \\brovnos(ť|ti) (šancí|príležitostí)|\\brovnoprávn|\\brovnak(ý|ú) plat",
    },
    {
      id: "relationships", kind: "topic", source: SAS, item: "Relationships (SAS block 3): the traditional and the modern family, marriage and divorce, friendship, relations at work",
      in: ["u4"], probe: "\\b(manželstv|tradičn(á|ej|ú|ou) rodin|modern(á|ej|ú|ou) rodin|medziľudsk|priateľstv) ; \\bvzťah",
    },
    {
      id: "personality", kind: "topic", source: SAS, item: "Character and personality types, as opposites (SAS block 3: spoľahlivý / nespoľahlivý, skromný, sebecký, trpezlivý, úprimný), describing a friend or a famous person. A2 has the simple character words",
      in: ["u4"], probe: "\\b(nespoľahliv|spoľahliv|úprimn|sebeck|tolerantn|trpezliv|netrpezliv|skromn|zodpovedn|žiarliv|ctižiadostiv)",
    },
    {
      id: "stereotypes", kind: "topic", source: SAS, item: "What is a typical Slovak or European (SAS block 3): myths, prejudices and reality, compared with your own country",
      in: ["u10"], probe: "\\b(stereotyp|predsud|mýt(us|y|ov|mi)|typick(ý|ého|om|í) Slovák)",
    },
    {
      id: "culture-arts", kind: "topic", source: SAS, item: "Culture and the arts (SAS block 6): film, theatre, music, literature and painting; folk culture and folklore; culture in young people's lives",
      in: ["u7"], probe: "\\b(umeni|umelc|umelec|spisovateľ|básn|maliar|román|poviedk) ; \\bfolklór|\\bľudov(á|ej|ú|é|ých) (kultúr|piese|tanc|tanec|kroj|zvyk|tradíci|umeni)",
    },
    {
      id: "media-internet", kind: "topic", source: `${GRID}; ${CV}`, item: "The news and the internet: TV and radio news, programmes, social networks, advertising, where you get your news. A2 has magazines, a column and a horoscope",
      in: ["u4"], probe: "\\b(spravodajstv|rozhlas|reláci|vysiela|moderátor) ; \\bsociáln(e|ych|ej|ou|ymi) siet|\\bsociálnych sieťach|\\breklam",
    },
    {
      id: "environment", kind: "topic", source: SAS, item: "Nature and the environment (SAS block 8, vplyv počasia, ročný cyklus a zmeny): how the weather affects health and mood, a changing climate, waste and recycling, saving energy",
      in: ["u5"], probe: "\\b(životn(é|ého|om) prostred|klimatick|klím|recykl|odpad|znečisten|ovzduš|otepľovan)",
    },
    {
      id: "fashion", kind: "topic", source: SAS, item: "Fashion and lifestyle (SAS block 10): clothes for a purpose (sports, formal, work), the folk costume (kroj), trends, money and fashion. A2 has the everyday clothes",
      in: ["u7"], probe: "\\b(módn|móda|módu|módy|módou|kroj|krojoch|kroje) ; \\b(štýl|elegantn|formáln)",
    },
    {
      id: "society-politics", kind: "topic", source: GRID, item: "Current events in simple terms (B1 interaction: current events; listening: current affairs): the state, elections, the government and the president, citizens and foreigners, the EU",
      in: ["u9"], probe: "\\b(voľb|vlád|parlament|prezident|minister|politik|európsk(a|ej|u|ou) úni)",
    },
    {
      id: "crime-law", kind: "topic", source: GRID, item: "Crime and the law as the news reports it (listening: current affairs): a theft, the police, a court, a fine and a punishment. A2 has a thief in a detective game",
      in: ["u8"], probe: "\\b(zločin|súd|sudc|väzen|trest|krádež)",
    },
    {
      id: "mobility", kind: "topic", source: SAS, item: "Slovakia and the world (SAS block 7, spojenie, možnosti, mobility): studying and working abroad, exchange programmes. A2 has the business trip",
      in: ["u1"], probe: "\\b(mobilit|erasm|výmenn(ý|ého|om) pobyt|študijn(ý|ého|om) pobyt|pracovať v zahraničí)",
    },
    {
      id: "sayings", kind: "topic", source: SAS, item: "Sayings, proverbs and weather lore (SAS block 10, frazeologizmy; block 8, pranostiky; the blocks' own titles: V núdzi poznáš priateľa, Šaty robia človeka)",
      in: ["u2"], probe: "\\b(príslov|porekadl|pranostik|frazeolog|idiom|proverb)",
    },

    // ── Can-do statements: CEFR self-assessment grid, B1 (paraphrased), its scales,
    //    and the Companion Volume's online interaction and mediation rows.
    {
      id: "cefr-listening-work", kind: "can-do", source: GRID, item: "Listening: the main points of clear standard speech on familiar matters at work, school and leisure (a meeting, instructions at work, a talk)",
      in: ["u6"], probe: "\\bnadčas|\\bpracovn(á|ú|ej) dob|\\bpracovn(é|ých) podmien",
    },
    {
      id: "cefr-listening-media", kind: "can-do", source: `${GRID}; ${SCALES}`, item: "Listening: the main point of radio and TV programmes on current affairs or familiar topics, when the speech is fairly slow and clear (the news, an interview). A2 has a TV quiz",
      in: ["u9"], probe: "\\b(spravodajstv|rozhlas|v správach)",
    },
    {
      id: "cefr-reading-everyday", kind: "can-do", source: GRID, item: "Reading: texts in high-frequency everyday or job-related language (a job ad, instructions, a contract, a notice at work)",
      in: ["u1"], probe: "\\bpracovn(á|ú|ej|é|ých) ponuk ; \\b(návod|pokyn)",
    },
    {
      id: "cefr-reading-letters", kind: "can-do", source: `${GRID}; ${SCALES}`, item: "Reading: the description of events, feelings and wishes in personal letters and e-mails",
      in: ["u3"], probe: "\\bmil(ý|á|í)\\b ; \\b(sklaman|nadšen|uľavil)",
    },
    {
      id: "cefr-reading-articles", kind: "can-do", source: SCALES, item: "Reading: the significant points of a straightforward newspaper article on a familiar subject (Reading for information and argument, B1)",
      in: ["u8"], probe: "\\bčlán(ok|ku|ky|koch) ; \\b(podľa (prieskumu|štatistík|odborníkov|vedcov)|prieskum|vyplýva)",
    },
    {
      id: "cefr-interaction-travel", kind: "can-do", source: GRID, item: "Interaction: most situations that can arise when travelling, the unexpected ones too (something stolen, a complaint). A2 has a missed bus and a lost passport",
      in: ["u5"], probe: "\\b(ukradli|ukradol|ukradla|reklamác|sťažnos)",
    },
    {
      id: "cefr-interaction-unprepared", kind: "can-do", source: `${GRID}; ${SCALES}`, item: "Interaction: joining a conversation unprepared on familiar topics (family, hobbies, work, travel, current events); giving opinions, agreeing and disagreeing",
      in: ["u9"], probe: "\\b(súhlasím|nesúhlasím) ; \\bpodľa (teba|vás)\\b|\\bčo si o tom myslíš\\b|\\bčo si o tom myslíte\\b|\\baký (máš|máte) názor\\b",
    },
    {
      id: "cefr-feelings", kind: "can-do", source: SCALES, item: "Interaction: expressing and responding to feelings: surprise, happiness, sadness, interest and indifference (To ma mrzí. Je mi to jedno. To ma vôbec nezaujíma). Conversation, B1. A2 has the simple ones (Teším sa. To je škoda!)",
      in: ["u9"], probe: "\\b(je mi to jedno|nezáleží mi na tom|to ma mrzí|mrzí ma|to ma (vôbec )?nezaujíma) ; \\b(sklaman|nadšen|uľavil)",
    },
    {
      id: "cv-online", kind: "can-do", source: CV, item: "Online: writing posts and comments about experiences, events, impressions and feelings; asking for and giving clarifications in a chat or forum. A2 has a príspevok on a social network",
      in: ["u4"], probe: "\\b(komentár|komentova|diskusi|fóre|fórum|zdieľa)",
    },
    {
      id: "cefr-production-experiences", kind: "can-do", source: GRID, item: "Production: describing experiences and events, your dreams, hopes and ambitions (Mojím snom je…, Túžim…)",
      in: ["u2"], probe: "\\b(mojím snom|môj sen|snívam o|sníva o|túžim|túži)",
    },
    {
      id: "cefr-production-reasons", kind: "can-do", source: GRID, item: "Production: briefly giving reasons and explanations for opinions and plans",
      in: ["u7"], probe: "\\bkeďže\\b ; \\bpodľa mňa\\b|\\bmyslím si, že\\b",
    },
    {
      id: "cefr-production-story", kind: "can-do", source: GRID, item: "Production: telling a story; relating the plot of a book or film and how you reacted",
      in: ["u8"], probe: "\\b(dej|deja|deji|dejom)\\b ; \\bhlavn(ý|á|ou|ého|ej|ú) (hrdin|postav)",
    },
    {
      id: "cefr-writing-connected", kind: "can-do", source: `${GRID}; ${SCALES}; ${SAS}`, item: "Writing: straightforward connected text on a familiar topic, linked into a sequence (po prvé, okrem toho, na jednej strane, na záver): an essay like SAS's Keby som mal milión, a description of how a job is done",
      in: ["u6"], probe: "\\b(po prvé|po druhé|na jednej strane|na druhej strane) ; \\b(okrem toho|navyše|na záver|predovšetkým|čiže)\\b",
    },
    {
      id: "cefr-writing-letters", kind: "can-do", source: `${GRID}; ${SAS}`, item: "Writing: a personal letter describing experiences and impressions, and a simple formal letter (an application, a complaint)",
      in: ["u5"], probe: "\\b(zážit|dojm) ; \\b(obraciam sa na (vás|vaš)|vopred ďakujem|s úctou)",
    },
    {
      id: "cv-mediation-text", kind: "can-do", source: `${CV}; ${SAS}`, item: "Mediation: passing on the main points of a clear informational text, notice or announcement, and summing up what you read or heard (SAS 3.3.2: zhrnutie, hlavná myšlienka)",
      in: ["u10"], probe: "\\b(zhrň|zhrňte|zhrnúť|zhrnutie|v skratke|hlavn(á|ú|ej|ou) myšlienk)",
    },
    {
      id: "cv-mediation-communication", kind: "can-do", source: CV, item: "Mediation: helping a conversation along: inviting someone to explain, checking understanding, repeating back what was said (Chceš povedať, že…? Ak tomu dobre rozumiem, … Inými slovami…)",
      in: ["u3"], probe: "\\b(chceš povedať|chcete povedať|myslíš tým|myslíte tým|tým myslíš|tým myslíte|ak (tomu |vám |ti )?dobre rozumiem|inými slovami)",
    },
    {
      id: "cefr-cooperation", kind: "can-do", source: `${SCALES}; ${SAS}`, item: "Interaction: sorting out a problem together: saying why something is a problem, suggesting what to do, comparing options (Navrhujem, aby sme…). Goal-oriented co-operation, B1; SAS block 9, problémové úlohy. A2 has Čo keby sme…? and Najlepšie by bolo, keby…",
      in: ["u4"], probe: "\\b(navrhujem|navrhujeme|navrhol by som|navrhla by som|navrhnúť riešenie|riešenie problému)",
    },
  ],
};
