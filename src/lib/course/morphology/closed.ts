// Words whose forms no pattern gives, listed in full: pronouns, byť and ísť, numerals,
// a few irregular nouns. One word per line: the lemma, its part of speech, then every form.

export const CLOSED = String.raw`
# Byť and ísť (nejdem, not *neidem; šiel beside išiel for nešiel).
byť verb: byť som si je sme ste sú bol bola bolo boli budem budeš bude budeme budete budú buď buďme buďte
ísť verb: ísť idem ideš ide ideme idete idú nejdem nejdeš nejde nejdeme nejdete nejdú išiel išla išlo išli šiel šla šlo šli choď choďme choďte pôjdem pôjdeš pôjde pôjdeme pôjdete pôjdu idúci

# Personal and reflexive pronouns.
ja pronoun: ja ma mňa mi mne mnou
ty pronoun: ty ťa teba ti tebe tebou
on pronoun: on ho jeho neho mu jemu nemu ňom ním ňho naň naňho poň poňho oň oňho zaň zaňho preň preňho cezeň
ona pronoun: ona jej nej ju ňu ňou
ono pronoun: ono
my pronoun: my nás nám nami
vy pronoun: vy vás vám vami
oni pronoun: oni ony ich nich im nim nimi
sa pronoun: sa seba sebe si sebou

# Demonstratives and possessives.
ten pronoun: ten toho tomu tom tým tá tej tú tou to tí tie tých tými
tento pronoun: tento tohto tomuto tomto týmto táto tejto túto touto toto títo tieto týchto týmito
môj pronoun: môj môjho môjmu mojom mojím moja mojej moju mojou moje moji mojich mojim mojimi
tvoj pronoun: tvoj tvojho tvojmu tvojom tvojím tvoja tvojej tvoju tvojou tvoje tvoji tvojich tvojim tvojimi
svoj pronoun: svoj svojho svojmu svojom svojím svoja svojej svoju svojou svoje svoji svojich svojim svojimi
náš pronoun: náš nášho nášmu našom naším naša našej našu našou naše naši našich našim našimi
váš pronoun: váš vášho vášmu vašom vaším vaša vašej vašu vašou vaše vaši vašich vašim vašimi

# Question and indefinite words.
kto pronoun: kto koho komu kom kým
čo pronoun: čo čoho čomu čom čím
niekto pronoun: niekto niekoho niekomu niekom niekým
nikto pronoun: nikto nikoho nikomu nikom nikým
niečo pronoun: niečo niečoho niečomu niečom niečím
nič pronoun: nič ničoho ničomu ničom ničím
ktokoľvek pronoun: ktokoľvek kohokoľvek komukoľvek komkoľvek kýmkoľvek
čokoľvek pronoun: čokoľvek čohokoľvek čomukoľvek čomkoľvek čímkoľvek
hocikto pronoun: hocikto hocikoho hocikomu hocikom hocikým
hocičo pronoun: hocičo hocičoho hocičomu hocičom hocičím
akýkoľvek pronoun: akýkoľvek akákoľvek akékoľvek akéhokoľvek akémukoľvek akomkoľvek akýmkoľvek akejkoľvek akúkoľvek akoukoľvek akíkoľvek akýchkoľvek akýmikoľvek
ktorýkoľvek pronoun: ktorýkoľvek ktorákoľvek ktorékoľvek ktoréhokoľvek ktorémukoľvek ktoromkoľvek ktorýmkoľvek ktorejkoľvek ktorúkoľvek ktoroukoľvek ktoríkoľvek ktorýchkoľvek ktorýmikoľvek
všetok pronoun: všetok všetka všetko všetci všetky všetkého všetkému všetkom všetkým všetkej všetku všetkou všetkých všetkými
sám pronoun: sám sama samo sami samy samého samému samom samým samej samú samou samých samými
rád adjective: rád rada rado radi rady

# Numerals (the ordinals are adjectives, in the data).
jeden numeral: jeden jedného jednému jednom jedným jedna jednej jednu jednou jedno jedni jedny jedných jednými
dva numeral: dva dve dvaja dvoch dvom dvoma dvomi
tri numeral: tri traja troch trom troma tromi
štyri numeral: štyri štyria štyroch štyrom štyrmi
päť numeral: päť piati piatich piatim piatimi
šesť numeral: šesť šiesti šiestich šiestim šiestimi
sedem numeral: sedem siedmi siedmich siedmim siedmimi
osem numeral: osem ôsmi ôsmich ôsmim ôsmimi
deväť numeral: deväť deviati deviatich deviatim deviatimi
desať numeral: desať desiati desiatich desiatim desiatimi

# Nouns no pattern gives.
človek noun: človek človeka človeku človekom ľudia ľudí ľuďom ľuďoch ľuďmi
dieťa noun: dieťa dieťaťa dieťaťu dieťati dieťaťom deti detí deťom deťoch deťmi
oko noun: oko oka oku okom oči očí očiam očiach očami
ucho noun: ucho ucha uchu uchom uši uší ušiam ušiach ušami
pani noun: pani panie paní paniam paniach paniami
deň noun: deň dňa dňu dni dňom dní dňoch dňami dne
peniaze noun: peniaze peňazí peniazom peniazoch peniazmi
čí pronoun: čí čia čie čieho čiemu čom čím čej čiu čou čích čími
poď verb: poď poďme poďte
`;
