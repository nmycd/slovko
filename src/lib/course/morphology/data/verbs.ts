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
naliať       nalejem      nalejú       pp=naliaty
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
# o–pre
objednať     objednám     objednajú
obliecť      oblečiem     oblečú       past=obliekol
obliekať     obliekam     obliekajú
obuť         obujem       obujú
ochutnať     ochutnám     ochutnajú
odbočiť      odbočím      odbočia
odcestovať   <cestovať
odchádzať    odchádzam    odchádzajú
oddychovať   oddychujem   oddychujú
oddýchnuť    oddýchnem    oddýchnu     sa
odfotografovať <fotografovať
odísť        odídem       odídu        imp=odíď past=odišiel
odporučiť    odporučím    odporučia
odporúčať    odporúčam    odporúčajú
odpovedať    odpovedám    odpovedajú
opekať       opekám       opekajú
opraviť      opravím      opravia
opýtať       opýtam       opýtajú      sa
oslavovať    oslavujem    oslavujú
otvoriť      otvorím      otvoria
otvárať      otváram      otvárajú
overiť       overím       overia
ovládať      ovládam      ovládajú
ozdobiť      ozdobím      ozdobia
oženiť       ožením       oženia       sa
pamätať      pamätám      pamätajú     sa
parkovať     parkujem     parkujú
patriť       patrím       patria
piecť        pečiem       pečú         past=piekol imp=peč pp=pečený
platiť       platím       platia
plniť        plním        plnia        imp=plň
plynúť       plyniem      plynú
plávať       plávam       plávajú
podariť      podarím      podaria      sa
podpísať     <písať
podávať      podávam      podávajú
pokrájať     <krájať
pomáhať      pomáham      pomáhajú
pomôcť       pomôžem      pomôžu       past=pomohol imp=pomôž
pomýliť      pomýlim      pomýlia      sa
ponúkať      ponúkam      ponúkajú
prosiť       prosím       prosia
poprosiť     <prosiť
poslať       pošlem       pošlú
postaviť     postavím     postavia
potrebovať   potrebujem   potrebujú
poukladať    poukladám    poukladajú
povedať      poviem       povedia      imp=povedz
pozdravovať  pozdravujem  pozdravujú
pozdraviť    pozdravím    pozdravia
pozerať      pozerám      pozerajú     sa
pozrieť      pozriem      pozrú
pozvať       pozvem       pozvú
pozývať      pozývam      pozývajú
počkať       počkám       počkajú
požičať      požičiam     požičajú
počítať      počítam      počítajú
prať         periem       perú
prechladnúť  prechladnem  prechladnú
predstaviť   predstavím   predstavia   sa
predĺžiť     predĺžim     predĺžia
preferovať   preferujem   preferujú
premyslieť   premyslím    premyslia
prenajať     prenajmem    prenajmú     past=prenajal imp=prenajmi
prepojiť     prepojím     prepoja
prepáčiť     prepáčim     prepáčia
prerušiť     preruším     prerušia     sa
prestrieť    prestriem    prestrú      pp=prestretý
prestupovať  prestupujem  prestupujú
priať        prajem       prajú
# pre–te
presťahovať  presťahujem  presťahujú   sa
prečítať     <čítať
pricestovať  <cestovať
prichádzať   prichádzam   prichádzajú
pridať       pridám       pridajú
prihlásiť    prihlásim    prihlásia    sa
prijať       prijmem      prijmú       past=prijal imp=prijmi
priniesť     <niesť
pripraviť    pripravím    pripravia
pýtať        pýtam        pýtajú       sa
radiť        radím        radia
relaxovať    relaxujem    relaxujú
rezervovať   rezervujem   rezervujú
rozhodnúť    rozhodnem    rozhodnú     sa
rozísť       rozídem      rozídu       imp=rozíď past=rozišiel
rozlúčiť     rozlúčim     rozlúčia     sa
rozprávať    rozprávam    rozprávajú
sadnúť       sadnem       sadnú        sa
sedieť       sedím        sedia
skúsiť       skúsim       skúsia
smiať        smejem       smejú        sa
smieť        smiem        smú          imp=-
snažiť       snažím       snažia       sa
snežiť       snežím       snežia
snowboardovať snowboardujem snowboardujú
spadnúť      spadnem      spadnú
spievať      spievam      spievajú
sprchovať    sprchujem    sprchujú     sa
osprchovať   <sprchovať
spýtať       spýtam       spýtajú      sa
stratiť      stratím      stratia
stretávať    stretávam    stretávajú   sa
stráviť      strávim      strávia
strúhať      strúham      strúhajú
stáť         stojím       stoja
stávať       stávam       stávajú      sa
surfovať     surfujem     surfujú
susediť      susedím      susedia
svietiť      svietim      svietia
sľúbiť       sľúbim       sľúbia
súťažiť      súťažím      súťažia
tancovať     tancujem     tancujú
telefonovať  telefonujem  telefonujú
tešiť        teším        tešia        sa
tiecť        tečiem       tečú         past=tiekol
# te–ž
biť          bijem        bijú
vybiť        <biť
tráviť       trávim       trávia
trvať        trvám        trvajú
týrať        týram        týrajú
ubytovať     ubytujem     ubytujú
ukladať      ukladám      ukladajú
ukázať       ukážem       ukážu
uložiť       uložím       uložia
umývať       umývam       umývajú
upiecť       <piecť
upratať      upracem      upracú
uvariť       <variť
uvidieť      <vidieť
unaviť       unavím       unavia
uzdraviť     uzdravím     uzdravia     sa
uznávať      uznávam      uznávajú
učesať       učešem       učešú        sa
učiť         učím         učia         sa
užiť         užijem       užijú        sa
užívať       užívam       užívajú
vitať        vitám        vitajú
vrátiť       vrátim       vrátia       sa
vstať        vstanem      vstanú
vstávať      vstávam      vstávajú
vybrať       <brať
vychladnúť   vychladnem   vychladnú
vychádzať    vychádzam    vychádzajú
vydať        vydám        vydajú       sa
vydávať      vydávam      vydávajú     sa
vyhovovať    vyhovujem    vyhovujú
vyhrať       vyhrám       vyhrajú
vymeniť      <meniť
vymiešať     <miešať
vypiť        <piť
vyplniť      <plniť
vypnúť       vypnem       vypnú
vypísať      <písať
predať       predám       predajú
vypredať     <predať
vyrastať     vyrastám     vyrastajú
vyskúšať     vyskúšam     vyskúšajú
vystupovať   vystupujem   vystupujú
vystúpiť     vystúpim     vystúpia
vysvetliť    vysvetlím    vysvetlia
vytlačiť     vytlačím     vytlačia
vyvrtnúť     vyvrtnem     vyvrtnú
vyzerať      vyzerám      vyzerajú
vyzliecť     vyzlečiem    vyzlečú      past=vyzliekol
vyštudovať   <študovať
šľahať       šľahám       šľahajú
vyšľahať     <šľahať
vložiť       vložím       vložia
vážiť        vážim        vážia
zabaliť      <baliť
zablúdiť     <blúdiť
zaplatiť     <platiť
zapnúť       zapnem       zapnú
zapáliť      zapálim      zapália
zaregistrovať zaregistrujem zaregistrujú
zarezervovať <rezervovať
zariadiť     zariadim     zariadia
zastaviť     zastavím     zastavia     sa
zatelefonovať <telefonovať
zatvoriť     zatvorím     zatvoria
začať        začnem       začnú
začínať      začínam      začínajú
zaľúbiť      zaľúbim      zaľúbia      sa
zamračiť     zamračím     zamračia     sa
zbaliť       <baliť
zbierať      zbieram      zbierajú
zdobiť       zdobím       zdobia
zdraviť      zdravím      zdravia
zistiť       zistím       zistia
zjesť        <jesť
zlepšiť      zlepším      zlepšia
zlomiť       zlomím       zlomia
zmeniť       <meniť
zmeškať      <meškať
zmiznúť      zmiznem      zmiznú
znamenať     znamenám     znamenajú
znieť        zniem        znejú
zobrať       <brať
zobudiť      zobudím      zobudia      sa
zohriať      zohrejem     zohrejú      pp=zohriaty
zostať       zostanem     zostanú
zoznámiť     zoznámim     zoznámia     sa
zrušiť       zruším       zrušia
zvládnuť     zvládnem     zvládnu
záležať      záležím      záležia
ďakovať      ďakujem      ďakujú
žartovať     žartujem     žartujú
želať        želám        želajú
ženiť        žením        ženia        sa
žiť          žijem        žijú
žonglovať    žonglujem    žonglujú
šoférovať    šoférujem    šoférujú
športovať    športujem    športujú
ľúbiť        ľúbim        ľúbia
ľutovať      ľutujem      ľutujú
# Stragglers.
prekvapiť    prekvapím    prekvapia
vzniknúť     vzniknem     vzniknú
nudiť        nudím        nudia        sa
všimnúť      všimnem      všimnú       sa
kúpať        kúpem        kúpu         sa
`;
