// Verbs, one per line: the infinitive, the first person singular and third person plural
// present (they decide the whole present), then what the rules (../verbs.ts) get wrong:
//   imp=…   the imperative (2sg), or "-" for none (môcť)
//   past=…  the masculine past (niesol, mohol, prišiel)
//   pp=…    the passive participle, or "-" for none
// A prefixed verb can borrow every form of its base: "zavolať <volať".
// "sa" or "si" after the forms marks a reflexive verb (the pronoun is a word of its own).

export const VERBS = String.raw`
volať        volám        volajú
zavolať      <volať
robiť        robím        robia
vidieť       vidím        vidia
písať        píšem        píšu
pracovať     pracujem     pracujú
cestovať     cestujem     cestujú
niesť        nesiem       nesú         past=niesol
stretnúť     stretnem     stretnú
minúť        miniem       minú
piť          pijem        pijú
spať         spím         spia
vziať        vezmem       vezmú        imp=vezmi past=vzal
rozumieť     rozumiem     rozumejú
pokaziť      pokazím      pokazia      sa
mať          mám          majú
chcieť       chcem        chcú
môcť         môžem        môžu         past=mohol imp=-
vedieť       viem         vedia        imp=vedz
jesť         jem          jedia        past=jedol imp=jedz
prísť        prídem       prídu        imp=príď past=prišiel
`;
