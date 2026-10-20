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
# a–e
baliť        balím        balia
behať        behám        behajú
brať         beriem       berú
bicyklovať   bicyklujem   bicyklujú    sa
blahoželať   blahoželám   blahoželajú
blúdiť       blúdim       blúdia
blýskať      blýskam      blýskajú     sa
bolieť       bolím        bolia
báť          bojím        boja         sa
bývať        bývam        bývajú
chodiť       chodím       chodia
chovať       chovám       chovajú
chutiť       chutím       chutia
chýbať       chýbam       chýbajú
cvičiť       cvičím       cvičia
cítiť        cítim        cítia        sa
dať          dám          dajú
darovať      darujem      darujú
dariť        darím        daria        sa
dochádzať    dochádzam    dochádzajú
dostať       dostanem     dostanú
dostávať     dostávam     dostávajú
dovoliť      dovolím      dovolia
dožiť        dožijem      dožijú       sa
dočkať       dočkám       dočkajú      sa
dávať        dávam        dávajú
dúfať        dúfam        dúfajú
dýchať       dýcham       dýchajú
esemeskovať  esemeskujem  esemeskujú
# f–l
fajčiť       fajčím       fajčia
fotografovať fotografujem fotografujú
fúkať        fúkam        fúkajú
gratulovať   gratulujem   gratulujú
grilovať     grilujem     grilujú
hlasovať     hlasujem     hlasujú
hnevať       hnevám       hnevajú      sa
hodiť        hodím        hodia
hovoriť      hovorím      hovoria
hrať         hrám         hrajú
hrmieť       hrmím        hrmia
hádať        hádam        hádajú
hľadať       hľadám       hľadajú
kašľať       kašlem       kašľú
kliknúť      kliknem      kliknú
koncentrovať koncentrujem koncentrujú  sa
kontrolovať  kontrolujem  kontrolujú
kopírovať    kopírujem    kopírujú
korčuľovať   korčuľujem   korčuľujú    sa
kresliť      kreslím      kreslia
krájať       krájam       krájajú
kupovať      kupujem      kupujú
kúpiť        kúpim        kúpia
ladiť        ladím        ladia
# l–n
letieť       letím        letia
ležať        ležím        ležia
liezť        leziem       lezú         past=liezol
lyžovať      lyžujem      lyžujú
meniť        mením        menia
meškať       meškám       meškajú
miešať       miešam       miešajú
milovať      milujem      milujú
moderovať    moderujem    moderujú
mrznúť       mrznem       mrznú
musieť       musím        musia
myslieť      myslím       myslia
nachádzať    nachádzam    nachádzajú   sa
nahnevať     nahnevám     nahnevajú    sa
najesť       <jesť
naliať       nalejem      nalejú
obedovať     obedujem     obedujú
naobedovať   <obedovať
napísať      <písať
raňajkovať   raňajkujem   raňajkujú
naraňajkovať <raňajkovať
narodiť      narodím      narodia      sa
nastrúhať    nastrúham    nastrúhajú
nastúpiť     nastúpim     nastúpia
natierať     natieram     natierajú
natrieť      natriem      natrú
naučiť       naučím       naučia
navrhnúť     navrhnem     navrhnú
navštevovať  navštevujem  navštevujú
navštíviť    navštívim    navštívia
nájsť        nájdem       nájdu        imp=nájdi past=našiel
nechať       nechám       nechajú
nenávidieť   nenávidím    nenávidia
nosiť        nosím        nosia
fungovať     fungujem     fungujú
ozvať        ozvem        ozvú         sa
ponáhľať     ponáhľam     ponáhľajú    sa
posielať     posielam     posielajú
poznať       poznám       poznajú
počuť        počujem      počujú
počúvať      počúvam      počúvajú
pršať        prším        pršia
páčiť        páčim        páčia        sa
rušiť        ruším        rušia
stať         stanem       stanú        sa
stihnúť      stihnem      stihnú
stíhať       stíham       stíhajú
urobiť       <robiť
utiecť       utečiem      utečú        past=utiekol
variť        varím        varia
veriť        verím        veria
váhať        váham        váhajú
zabudnúť     zabudnem     zabudnú
zaspať       zaspím       zaspia
zvoniť       zvoním       zvonia
čakať        čakám        čakajú
študovať     študujem     študujú
čítať        čítam        čítajú
ordinovať    ordinujem    ordinujú
vadiť        vadím        vadia
umyť         umyjem       umyjú        sa
oholiť       oholím       oholia       sa
večerať      večeriam     večerajú
navečerať    <večerať
`;
