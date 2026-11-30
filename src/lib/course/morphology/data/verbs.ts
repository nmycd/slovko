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
niesť        nesiem       nesú         past=niesol pp=nesený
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
jesť         jem          jedia        past=jedol imp=jedz pp=jedený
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
dožiť        dožijem      dožijú       sa pp=dožitý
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
natrieť      natriem      natrú        pp=natretý
naučiť       naučím       naučia
navrhnúť     navrhnem     navrhnú
navštevovať  navštevujem  navštevujú
navštíviť    navštívim    navštívia
nájsť        nájdem       nájdu        imp=nájdi past=našiel pp=nájdený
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
obliecť      oblečiem     oblečú       past=obliekol pp=oblečený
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
doplniť      <plniť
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
priradiť     <radiť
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
nabiť        <biť
vybiť        <biť
tlačiť       tlačím       tlačia
tráviť       trávim       trávia
trvať        trvám        trvajú
týrať        týram        týrajú
ťahať        ťahám        ťahajú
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
užiť         užijem       užijú        sa pp=užitý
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
začať        začnem       začnú        pp=začatý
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
# B1.
absolvovať   absolvujem   absolvujú
baviť        bavím        bavia
zabaviť      <baviť
bojovať      bojujem      bojujú
brzdiť       brzdím       brzdia
budiť        budím        budia
budovať      budujem      budujú
vybudovať    <budovať
česať        češem        češú
čistiť       čistím       čistia
vyčistiť     <čistiť
čítavať      čítavam      čítavajú
čudovať      čudujem      čudujú       sa
začudovať    <čudovať
deliť        delím        delia
oddeliť      <deliť
rozdeliť     <deliť
diať         dejem        dejú         sa imp=-
dočítať      <čítať
dohodnúť     dohodnem     dohodnú      sa
dokázať      dokážem      dokážu
dopadnúť     dopadnem     dopadnú
dopísať      <písať
dopiť        <piť
doručiť      doručím      doručia
doručovať    doručujem    doručujú
dosahovať    dosahujem    dosahujú
dosiahnuť    dosiahnem    dosiahnu
dotýkať      dotýkam      dotýkajú     sa
dovolať      <volať
dôjsť        dôjdem       dôjdu        imp=dôjdi past=došiel
dôverovať    dôverujem    dôverujú
držať        držím        držia        imp=drž
dodržať      <držať
podržať      <držať
udržať       <držať
zadržať      <držať
emigrovať    emigrujem    emigrujú
evidovať     evidujem     evidujú
zaevidovať   <evidovať
existovať    existujem    existujú
farbiť       farbím       farbia
zafarbiť     <farbiť
fotiť        fotím        fotia
hádzať       hádžem       hádžu
hodnotiť     hodnotím     hodnotia
zhodnotiť    <hodnotiť
hrávať       hrávam       hrávajú
chatovať     chatujem     chatujú
chodievať    chodievam    chodievajú
chrániť      chránim      chránia
chudnúť      chudnem      chudnú
schudnúť     <chudnúť
chutnať      chutnám      chutnajú
chváliť      chválim      chvália
pochváliť    <chváliť
chystať      chystám      chystajú     sa
chytať       chytám       chytajú
chytiť       chytím       chytia
informovať   informujem   informujú
inšpirovať   inšpirujem   inšpirujú
investovať   investujem   investujú
jazdiť       jazdím       jazdia
kandidovať   kandidujem   kandidujú
klamať       klamem       klamú
oklamať      <klamať
sklamať      <klamať
klásť        kladiem      kladú        past=kládol pp=kladený
komentovať   komentujem   komentujú
komunikovať  komunikujem  komunikujú
konať        konám        konajú       sa
kradnúť      kradnem      kradnú
okradnúť     <kradnúť
ukradnúť     <kradnúť
vykradnúť    <kradnúť
kričať       kričím       kričia
zakričať     <kričať
kŕmiť        kŕmim        kŕmia
nakŕmiť      <kŕmiť
krvácať      krvácam      krvácajú
kúriť        kúrim        kúria
kvapkať      kvapkám      kvapkajú
kysnúť       kysnem       kysnú
vykysnúť     <kysnúť
lepiť        lepím        lepia
liečiť       liečim       liečia
vyliečiť     <liečiť
líšiť        líšim        líšia        sa
lúpiť        lúpim        lúpia
vylúpiť      <lúpiť
mailovať     mailujem     mailujú
maľovať      maľujem      maľujú
maturovať    maturujem    maturujú
mazať        mažem        mažú
vymazať      <mazať
zmazať       <mazať
míňať        míňam        míňajú
miznúť       miznem       miznú
mlčať        mlčím        mlčia        imp=mlč
montovať     montujem     montujú
namontovať   <montovať
mrzieť       mrzím        mrzia
mýliť        mýlim        mýlia        sa
nahlásiť     nahlásim     nahlásia
nahlasovať   nahlasujem   nahlasujú
nahradiť     nahradím     nahradia
nahrádzať    nahrádzam    nahrádzajú
nakrájať     <krájať
nakresliť    <kresliť
nakrútiť     nakrútim     nakrútia
nakupovať    <kupovať
napiť        <piť
nasledovať   nasledujem   nasledujú
natáčať      natáčam      natáčajú
natočiť      natočím      natočia
navigovať    navigujem    navigujú
navrhovať    navrhujem    navrhujú
nechávať     nechávam     nechávajú
obávať       obávam       obávajú      sa
obdivovať    obdivujem    obdivujú
obetovať     obetujem     obetujú
obhájiť      obhájim      obhája
obhajovať    obhajujem    obhajujú
obchádzať    obchádzam    obchádzajú
obísť        obídem       obídu        imp=obíď past=obišiel
objednávať   objednávam   objednávajú
obracať      obraciam     obracajú
obviniť      obviním      obvinia
oceniť       ocením       ocenia
oceňovať     oceňujem     oceňujú
očakávať     očakávam     očakávajú
očkovať      očkujem      očkujú
zaočkovať    <očkovať
odbočovať    odbočujem    odbočujú
odcudziť     odcudzím     odcudzia
oddeľovať    oddeľujem    oddeľujú
odhlásiť     odhlásim     odhlásia
odkázať      odkážem      odkážu
odkazovať    odkazujem    odkazujú
odkladať     odkladám     odkladajú
odletieť     <letieť
odložiť      odložím      odložia
odmeniť      <meniť
odnášať      odnášam      odnášajú
odniesť      <niesť
odoslať      odošlem      odošlú
odpustiť     odpustím     odpustia     imp=odpusť
odreagovať   odreagujem   odreagujú    sa
odstúpiť     odstúpim     odstúpia
odstupovať   odstupujem   odstupujú
odvážať      odvážam      odvážajú
okrádať      okrádam      okrádajú
opakovať     opakujem     opakujú
zopakovať    <opakovať
opáliť       opálim       opália       sa
opaľovať     opaľujem     opaľujú      sa
operovať     operujem     operujú
oprať        <prať
opravovať    opravujem    opravujú
opražiť      opražím      opražia
orientovať   orientujem   orientujú    sa
osláviť      oslávim      oslávia
ospravedlniť ospravedlním ospravedlnia sa imp=ospravedlň
ospravedlňovať ospravedlňujem ospravedlňujú sa
ošetriť      ošetrím      ošetria
ošúpať       ošúpem       ošúpu
oznámiť      oznámim      oznámia
oznamovať    oznamujem    oznamujú
ozývať       ozývam       ozývajú      sa
padať        padám        padajú
pariť        parím        paria
pátrať       pátram       pátrajú
vypátrať     <pátrať
pestovať     pestujem     pestujú
vypestovať   <pestovať
pískať       pískam       pískajú
zapískať     <pískať
plakať       plačem       plačú
poďakovať    <ďakovať
podať        <dať
podliehať    podlieham    podliehajú
podnikať     podnikám     podnikajú
podobať      podobám      podobajú     sa
podporiť     podporím     podporia
podporovať   podporujem   podporujú
pohádať      <hádať
pochádzať    pochádzam    pochádzajú
poistiť      poistím      poistia
poliať       polejem      polejú       pp=poliaty
polievať     polievam     polievajú
položiť      položím      položia
ponúknuť     ponúknem     ponúknu
poradiť      <radiť
porovnať     porovnám     porovnajú
porovnávať   porovnávam   porovnávajú
poskytnúť    poskytnem    poskytnú
poskytovať   poskytujem   poskytujú
poslúchať    poslúcham    poslúchajú
postiť       postím       postia       sa
postrúhať    <strúhať
posypať      posypem      posypú
poškodiť     poškodím     poškodia
potápať      potápam      potápajú     sa
potvrdiť     potvrdím     potvrdia     imp=potvrď
používať     používam     používajú
považovať    považujem    považujú
povýšiť      povýšim      povýšia
pozostávať   pozostávam   pozostávajú
predávať     predávam     predávajú
predbiehať   predbieham   predbiehajú
predchádzať  predchádzam  predchádzajú
predísť      predídem     predídu      imp=predíď past=predišiel
predstavovať predstavujem predstavujú
prehovárať   prehováram   prehovárajú
prehovoriť   prehovorím   prehovoria
prehrať      <hrať
prechádzať   prechádzam   prechádzajú
prejsť       prejdem      prejdú       imp=prejdi past=prešiel
prekážať     prekážam     prekážajú
prekladať    prekladám    prekladajú
preložiť     preložím     preložia
premýšľať    premýšľam    premýšľajú
prenajímať   prenajímam   prenajímajú
prepadnúť    prepadnem    prepadnú
prepísať     <písať
prepnúť      prepnem      prepnú
prepustiť    prepustím    prepustia
prerobiť     <robiť
prestať      prestanem    prestanú
prestávať    prestávam    prestávajú
prestavovať  prestavujem  prestavujú
prestúpiť    prestúpim    prestúpia
presvedčiť   presvedčím   presvedčia
presviedčať  presviedčam  presviedčajú
prezváňať    prezváňam    prezváňajú
prezvoniť    <zvoniť
prežiť       <žiť
pridávať     pridávam     pridávajú
prihlasovať  prihlasujem  prihlasujú
prikázať     prikážem     prikážu
priletieť    <letieť
prinášať     prinášam     prinášajú
pripáliť     pripálim     pripália
pripíjať     pripíjam     pripíjajú
pripiť       <piť
pripomenúť   pripomeniem  pripomenú
pripomínať   pripomínam   pripomínajú
pripravovať  pripravujem  pripravujú
pristať      pristanem    pristanú
privážať     privážam     privážajú
priznať      priznám      priznajú
priznávať    priznávam    priznávajú
promovať     promujem     promujú
recitovať    recitujem    recitujú
zarecitovať  <recitovať
recyklovať   recyklujem   recyklujú
reklamovať   reklamujem   reklamujú
rekonštruovať rekonštruujem rekonštruujú
reprezentovať reprezentujem reprezentujú
riadiť       riadim       riadia
riešiť       riešim       riešia
vyriešiť     <riešiť
robievať     robievam     robievajú
rozbaliť     <baliť
rozbehnúť    rozbehnem    rozbehnú     sa
rozbiť       <biť
rozdeľovať   rozdeľujem   rozdeľujú
rozhodovať   rozhodujem   rozhodujú
rozchádzať   rozchádzam   rozchádzajú  sa
rozmyslieť   <myslieť
rozmýšľať    rozmýšľam    rozmýšľajú
sánkovať     sánkujem     sánkujú      sa
scediť       scedím       scedia
schádzať     schádzam     schádzajú
schváliť     schválim     schvália
schvaľovať   schvaľujem   schvaľujú
skákať       skáčem       skáču
skladať      skladám      skladajú
skončiť      skončím      skončia
skryť        skryjem      skryjú
skrývať      skrývam      skrývajú
skúšať       skúšam       skúšajú
sledovať     sledujem     sledujú
sľubovať     sľubujem     sľubujú
slúžiť       slúžim       slúžia
snívať       snívam       snívajú
spáchať      spáchám      spáchajú
spáliť       spálim       spália
spievavať    spievavam    spievavajú
splácať      splácam      splácajú
splatiť      <platiť
splniť       <plniť
spoľahnúť    spoľahnem    spoľahnú     sa
spoliehať    spolieham    spoliehajú   sa
spomenúť     spomeniem    spomenú      si
spomínať     spomínam     spomínajú
sporiť       sporím       sporia
spoznať      <poznať
správať      správam      správajú     sa
sprevadiť    sprevadím    sprevadia
sprevádzať   sprevádzam   sprevádzajú
stačiť       stačím       stačia
sťahovať     sťahujem     sťahujú
stanovať     stanujem     stanujú
starať       starám       starajú      sa
postarať     <starať
stavať       staviam      stavajú
prestavať    <stavať
sťažovať     sťažujem     sťažujú      sa
posťažovať   <sťažovať
stiahnuť     stiahnem     stiahnu
stíšiť       stíšim       stíšia
stopovať     stopujem     stopujú
strácať      strácam      strácajú
strašiť      straším      strašia
stravovať    stravujem    stravujú     sa
striedať     striedam     striedajú
strihať      strihám      strihajú
ostrihať     <strihať
súdiť        súdim        súdia
odsúdiť      <súdiť
súhlasiť     súhlasím     súhlasia
sústrediť    sústredím    sústredia    sa
sústreďovať  sústreďujem  sústreďujú   sa
súvisieť     súvisím      súvisia
svedčiť      svedčím      svedčia
symbolizovať symbolizujem symbolizujú
šetriť       šetrím       šetria
našetriť     <šetriť
ušetriť      <šetriť
šibať        šibem        šibú
šiť          šijem        šijú         imp=šij
ušiť         <šiť
škodiť       škodím       škodia
šnorchlovať  šnorchlujem  šnorchlujú
tankovať     tankujem     tankujú
ťažiť        ťažím        ťažia
vyťažiť      <ťažiť
tlieskať     tlieskam     tlieskajú
zatlieskať   <tlieskať
tlmočiť      tlmočím      tlmočia
trafiť       trafím       trafia
trénovať     trénujem     trénujú
triediť      triedim      triedia
túžiť        túžim        túžia
tvoriť       tvorím       tvoria
vytvoriť     <tvoriť
tvrdiť       tvrdím       tvrdia       imp=tvrď
tykať        tykám        tykajú
týkať        týkam        týkajú       sa
udržiavať    udržiavam    udržiavajú
uhádnuť      uhádnem      uhádnu
uchádzať     uchádzam     uchádzajú    sa
uľaviť       uľavím       uľavia
unášať       unášam       unášajú
uniesť       <niesť
upchať       upchám       upchajú      pp=upchatý
upozorniť    upozorním    upozornia
upozorňovať  upozorňujem  upozorňujú
upratovať    upratujem    upratujú
uprednostniť uprednostním uprednostnia
uprednostňovať uprednostňujem uprednostňujú
uraziť       urazím       urazia
urážať       urážam       urážajú
určovať      určujem      určujú
usmievať     usmievam     usmievajú    sa
usvedčiť     usvedčím     usvedčia
usvedčovať   usvedčujem   usvedčujú
utierať      utieram      utierajú
útočiť       útočím       útočia
zaútočiť     <útočiť
utrieť       utriem       utrú         pp=utretý
uvedomiť     uvedomím     uvedomia     sa
uveriť       <veriť
uvoľniť      uvoľním      uvoľnia
uvoľňovať    uvoľňujem    uvoľňujú
uznať        uznám        uznajú
väzniť       väzním       väznia
uväzniť      <väzniť
vďačiť       vďačím       vďačia
venovať      venujem      venujú
vchádzať     vchádzam     vchádzajú
viesť        vediem       vedú         past=viedol pp=vedený
rozviesť     <viesť
uviesť       <viesť
viezť        veziem       vezú         past=viezol pp=vezený
odviezť      <viezť
priviezť     <viezť
vyviezť      <viezť
zaviezť      <viezť
visieť       visím        visia
vítať        vítam        vítajú
vkladať      vkladám      vkladajú
vládnuť      vládnem      vládnu
vlámať       vlámem       vlámu        sa
vlamovať     vlamujem     vlamujú      sa
vnímať       vnímam       vnímajú
vojsť        vojdem       vojdú        imp=vojdi past=vošiel
voliť        volím        volia
zvoliť       <voliť
vracať       vraciam      vracajú
vstúpiť      vstúpim      vstúpia
vstupovať    vstupujem    vstupujú
vybaviť      vybavím      vybavia
vybavovať    vybavujem    vybavujú
vyberať      vyberám      vyberajú
vyhadzovať   vyhadzujem   vyhadzujú
vyhľadať     <hľadať
vyhľadávať   vyhľadávam   vyhľadávajú
vyhnúť       vyhnem       vyhnú        sa
vyhodiť      <hodiť
vyhorieť     vyhorím      vyhoria
vyhrávať     vyhrávam     vyhrávajú
vyhrážať     vyhrážam     vyhrážajú    sa
vyhýbať      vyhýbam      vyhýbajú     sa
vychovať     vychovám     vychovajú
vyjadriť     vyjadrím     vyjadria
vyjadrovať   vyjadrujem   vyjadrujú
vyjasniť     vyjasním     vyjasnia
vyjsť        vyjdem       vyjdú        imp=vyjdi past=vyšiel
vykať        vykám        vykajú
vykrádať     vykrádam     vykrádajú
vylepšiť     vylepším     vylepšia
vyliať       vylejem      vylejú       pp=vyliaty
vymierať     vymieram     vymierajú
vynášať      vynášam      vynášajú
vynechať     <nechať
vynechávať   vynechávam   vynechávajú
vyniesť      <niesť
vypĺňať      vypĺňam      vypĺňajú
vypočuť      <počuť
vypočúvať    vypočúvam    vypočúvajú
vypýtať      <pýtať
vyraziť      vyrazím      vyrazia
vyrobiť      <robiť
vyrušiť      <rušiť
vysávať      vysávam      vysávajú
povysávať    <vysávať
vysielať     vysielam     vysielajú
vystaviť     vystavím     vystavia
vystavovať   vystavujem   vystavujú
vystresovať  vystresujem  vystresujú
vysvetľovať  vysvetľujem  vysvetľujú
vyšetriť     vyšetrím     vyšetria
vyšetrovať   vyšetrujem   vyšetrujú
vytiahnuť    vytiahnem    vytiahnu
vytopiť      vytopím      vytopia
vytvárať     vytváram     vytvárajú
využiť       <užiť
využívať     využívam     využívajú
vyvážať      vyvážam      vyvážajú
vyzdobiť     <zdobiť
vyzdvihnúť   vyzdvihnem   vyzdvihnú
vyzdvihovať  vyzdvihujem  vyzdvihujú
vyznať       vyznám       vyznajú      sa
vzdať        vzdám        vzdajú       sa
odovzdať     <vzdať
vzdávať      vzdávam      vzdávajú     sa
odovzdávať   <vzdávať
vzdelávať    vzdelávam    vzdelávajú
vznikať      vznikám      vznikajú
zabávať      zabávam      zabávajú
zabiť        <biť
zablokovať   zablokujem   zablokujú
zacítiť      <cítiť
začítať      <čítať
zahrmieť     <hrmieť
zahrnúť      zahrniem     zahrnú       past=zahrnul imp=zahrň
zachádzať    zachádzam    zachádzajú
zachovať     zachovám     zachovajú
zachovávať   zachovávam   zachovávajú
zájsť        zájdem       zájdu        imp=zájdi past=zašiel
zakázať      zakážem      zakážu
zakladať     zakladám     zakladajú
založiť      založím      založia
zamestnať    zamestnám    zamestnajú
zamestnávať  zamestnávam  zamestnávajú
zamknúť      zamknem      zamknú
zamyslieť    <myslieť
zaniesť      <niesť
zanikať      zanikám      zanikajú
zaniknúť     zaniknem     zaniknú
zaoberať     zaoberám     zaoberajú    sa
zapísať      <písať
zapisovať    zapisujem    zapisujú
zaplávať     <plávať
započúvať    <počúvať
zarábať      zarábam      zarábajú
zariaďovať   zariaďujem   zariaďujú
zarobiť      <robiť
zaspievať    <spievať
zatancovať   <tancovať
zatknúť      zatknem      zatknú
zatýkať      zatýkam      zatýkajú
zaujať       zaujmem      zaujmú       pp=zaujatý
zaujímať     zaujímam     zaujímajú
zavesiť      zavesím      zavesia
závidieť     závidím      závidia
závisieť     závisím      závisia
zažiť        <žiť
zažívať      zažívam      zažívajú
zdať         zdám         zdajú        sa
zdieľať      zdieľam      zdieľajú
zháňať       zháňam       zháňajú
zhrnúť       zhrniem      zhrnú        past=zhrnul imp=zhrň
získať       získam       získajú
získavať     získavam     získavajú
zísť         zídem        zídu         imp=zíď past=zišiel
zisťovať     zisťujem     zisťujú
zľaknúť      zľaknem      zľaknú       sa
zlepšovať    zlepšujem    zlepšujú
zmieriť      zmierim      zmieria      sa
zmiešať      <miešať
znečistiť    znečistím    znečistia
znervózňovať znervózňujem znervózňujú
zničiť       zničím       zničia
znížiť       znížim       znížia
zohnať       zoženiem     zoženú
zomrieť      zomriem      zomrú        pp=-
zostávať     zostávam     zostávajú
zozbierať    <zbierať
zraniť       zraním       zrania
zrýchliť     zrýchlim     zrýchlia
zúčastniť    zúčastním    zúčastnia    sa
zúčastňovať  zúčastňujem  zúčastňujú   sa
zverejniť    zverejním    zverejnia
zvykať       zvykám       zvykajú      si
zvyknúť      zvyknem      zvyknú
zvýšiť       zvýšim       zvýšia
zvyšovať     zvyšujem     zvyšujú
žehliť       žehlím       žehlia
vyžehliť     <žehliť
žiadať       žiadam       žiadajú
požiadať     <žiadať
označiť      označím      označia
zatvárať     zatváram     zatvárajú
`;
