// Nouns, one per line: the citation form, its pattern (../nouns.ts), then the principal
// parts the pattern can't tell, "·" where it can:
//   genitive singular   always for dub and stroj (-a or -u), and wherever a vowel drops (otca, pondelka)
//   nominative plural   for people whose plural isn't -i (učitelia, otcovia)
// then any slot given outright (Gpl=sestier, Lsg=hoteli; "/" between two forms), and flags:
//   pl     used only in the plural (noviny): the citation form is the nominative plural
//   p      a person: also gets a possessive (mama → mamin); every chlap and hrdina noun does
//   pl=dub the plural follows another pattern (pes, psy)

export const NOUNS = String.raw`
chlap        chlap
študent      chlap
slovák       chlap
otec         chlap        otca       otcovia
učiteľ       chlap        učiteľa    učitelia
kolega       hrdina
pes          chlap        psa        ·          pl=dub
dub          dub          duba
stôl         dub          stola
vlak         dub          vlaku
pondelok     dub          pondelka
byt          dub          bytu
hotel        dub          hotela     ·          Lsg=hoteli
stroj        stroj        stroja
počítač      stroj        počítača
žena         žena         ·          ·          p
mama         žena         ·          ·          p
ruka         žena
izba         žena         ·          ·          Gpl=izieb
škola        žena
minúta       žena
sestra       žena         ·          ·          Gpl=sestier p
ulica        ulica
kancelária   ulica
kuchyňa      ulica
dlaň         dlaň
kaviareň     dlaň         kaviarne
kosť         kosť
mesto        mesto
miesto       mesto
jablko       mesto
okno         mesto        ·          ·          Gpl=okien
srdce        srdce
vysvedčenie  vysvedčenie
dievča       dievča
múzeum       múzeum
noviny       žena         ·          ·          Gpl=novín pl
# a–e
absolvent    chlap
absolventka  žena         ·          ·          p
administratíva žena
adresa       žena
adresár      stroj        adresára
adresát      chlap
advent       dub          adventu
advokát      chlap
agentúra     žena
akcia        ulica
akrobat      chlap
akvárium     múzeum
alergia      ulica
alkohol      dub          alkoholu
amatér       chlap
amfiteáter   stroj        amfiteátra
angličtina   žena
angína       žena
anjel        chlap
anketa       žena
antibiotikum múzeum
apartmán     dub          apartmánu
aplikácia    ulica
architekt    chlap
architektúra žena
artistka     žena         ·          ·          p
asistent     chlap
asistentka   žena         ·          ·          p
atmosféra    žena
atrakcia     ulica
aula         žena
auto         mesto        ·          ·          Gpl=áut
autobus      dub          autobusu
automat      dub          automatu
autor        chlap
autorita     žena
autoškola    žena
babka        žena         ·          ·          Gpl=babiek p
bakalár      chlap
balet        dub          baletu
balík        dub          balíka
balkón       dub          balkóna
balíček      dub          balíčka
banka        žena         ·          ·          Gpl=bánk
banking      dub          bankingu
bankomat     dub          bankomatu
bankovníctvo mesto
banán        dub          banánu
bar          dub          baru
baroko       mesto
basketbal    dub          basketbalu
batožina     žena
bazén        dub          bazéna
baňa         ulica
benzín       dub          benzínu
benzínka     žena
betlehem     dub          betlehemu
bezpečnosť   kosť
bicykel      stroj        bicykla
bielkovina   žena
bistro       mesto        ·          ·          Gpl=bistier
biznis       dub          biznisu
blesk        dub          blesku
blog         dub          blogu
blúzka       žena
bod          dub          bodu
bodka        žena
bolesť       kosť
borievka     žena
borovička    žena
brada        žena
brat         chlap        ·          bratia
bratranec    chlap        bratranca
brigáda      žena
brožúrka     žena
brucho       mesto
bryndza      ulica
brzda        žena
brána        žena
bubon        dub          bubna
buchta       žena
budova       žena
budík        dub          budíka
budúcnosť    kosť
buk          dub          buka
bulvár       dub          bulváru
bunda        žena
bydlisko     mesto
bytie        vysvedčenie
bytovka      žena
bábka        žena
báseň        dlaň         básne
básnik       chlap
básnička     žena
búrka        žena
celebrita    žena
centimeter   stroj        centimetra
centrum      múzeum       ·          ·          Lsg=centre
cena         žena
ceruzka      žena
cesta        žena
cesto        mesto
cestoviny    žena         ·          ·          pl
cestovka     žena
chata        žena
chirurgia    ulica
chladnička   žena
chlapec      chlap        chlapca
chlieb       dub          chleba
chodba       žena
chodec       chlap        chodca
chodník      dub          chodníka
cholerik     chlap
choroba      žena
chrbtica     ulica
chrbát       dub          chrbta
chrípka      žena
chuť         kosť
chvíľa       ulica
chyba        žena
cibuľa       ulica
cieľ         stroj        cieľa
cintorín     dub          cintorína
cirkev       kosť         cirkvi     ·          Dpl=cirkvám Lpl=cirkvách
cirkus       dub          cirkusu
citrón       dub          citróna
clo          mesto        ·          ·          Gpl=ciel
colnica      ulica
cudzinec     chlap        cudzinca
cudzinka     žena         ·          ·          p
cukor        dub          cukru
cukrovka     žena
darček       dub          darčeka
daň          dlaň         dane
dcéra        žena         ·          ·          p
dedina       žena
dedko        chlap        dedka      dedkovia
dej          stroj        deja
dejstvo      mesto
dekan        chlap
dekanka      žena         ·          ·          p
delegátka    žena         ·          ·          p
demokracia   ulica
denník       dub          denníka
desiatka     žena
detektív     chlap
detektívka   žena
detstvo      mesto
deviatka     žena
dezert       dub          dezertu
diaľka       žena
diaľnica     ulica
dielo        mesto        ·          ·          Gpl=diel
dielňa       ulica
diktatúra    žena
dilema       žena         ·          ·          Gpl=dilem
diplom       dub          diplomu
dirigent     chlap
dirigentka   žena         ·          ·          p
disciplína   žena
diskusia     ulica
divadlo      mesto        ·          ·          Gpl=divadiel
divák        chlap
diéta        žena
dlh          dub          dlhu
dlážka       žena
doba         žena
dobrodružstvo mesto        ·          ·          Gpl=dobrodružstiev
docent       chlap
dohoda       žena
dojem        dub          dojmu
doklad       dub          dokladu
dolina       žena
dom          dub          domu       ·          Ipl=domami
doktor       chlap
doktorka     žena         ·          ·          p
domácnosť    kosť
domček       dub          domčeka
domov        dub          domova
doplnok      dub          doplnku
dopoludnie   vysvedčenie
doprava      žena
dostatok     dub          dostatku
dotazník     dub          dotazníka
dovolenka    žena         ·          ·          Gpl=dovoleniek
drevenica    ulica
drevo        mesto
drez         dub          drezu
drogéria     ulica
dvadsaťpäťka žena
dvadsiatka   žena
dvanástka    žena         ·          ·          Gpl=dvanástok
dvere        kosť         ·          ·          pl Gpl=dverí Dpl=dverám Lpl=dverách Ipl=dverami
dvojka       žena
dvojkríž     stroj        dvojkríža
dych         dub          dychu
dym          dub          dymu
dáma         žena         ·          ·          p
dátum        dub          dátumu
dávka        žena
dáždnik      dub          dáždnika
dážď         stroj        dažďa
dôchodca     hrdina
dôchodok     dub          dôchodku
dôvera       žena
dôvod        dub          dôvodu
dĺžka        žena
džem         dub          džemu
džez         dub          džezu
džús         dub          džúsu
dĺžeň        stroj        dĺžňa
ekonómia     ulica
elektrikár   chlap
elektrina    žena
električka   žena
energia      ulica
erasmus      dub          erasmu
esemeska     žena
euro         mesto        ·          ·          Gpl=eur
exponát      dub          exponátu
expozícia    ulica
extrovert    chlap
# Months: stroj, but august (dub).
január       stroj        januára
február      stroj        februára
marec        stroj        marca
apríl        stroj        apríla
máj          stroj        mája
jún          stroj        júna
júl          stroj        júla
august       dub          augusta
september    stroj        septembra
október      stroj        októbra
november     stroj        novembra
december     stroj        decembra
chvíľka      žena
# The zodiac signs (A2 u10).
baran        chlap
blíženec     chlap        blíženca
# f–l
fakulta      žena
fanúšik      chlap        fanúšika   fanúšikovia
farba        žena
farma        žena
fastfood     dub          fastfoodu
fašiangy     dub          ·          ·          pl
festival     dub          festivalu
figúrka      žena
film         dub          filmu
financie     ulica        ·          ·          pl Gpl=financií Dpl=financiám Lpl=financiách
firma        žena
flegmatik    chlap
flegmatička  žena         ·          ·          Gpl=flegmatičiek p
folk         dub          folku
folklór      dub          folklóru
formulár     stroj        formulára
fotka        žena         ·          ·          Gpl=fotiek
fotoaparát   dub          fotoaparátu
fotografia   ulica
fotografka   žena         ·          ·          p
frazeologizmus dub          frazeologizmu
fujara       žena
funkcia      ulica
futbal       dub          futbalu
fúzy         dub          ·          ·          pl
fľaša        ulica
galéria      ulica
garsónka     žena
garáž        dlaň         garáže
gauč         stroj        gauča
generácia    ulica
gitara       žena
globalizácia ulica
gorila       žena
gotika       žena
gram         dub          gramu
gróf         chlap
guláš        stroj        guláša
gymnázium    múzeum
gól          dub          gólu
had          chlap        ·          ·          pl=dub
hala         žena
halušky      žena         ·          ·          pl Gpl=halušiek
havária      ulica
herec        chlap        herca
herečka      žena         ·          ·          Gpl=herečiek p
heslo        mesto        ·          ·          Gpl=hesiel
história     ulica
hlas         dub          hlasu
hlava        žena
hluk         dub          hluku
hodina       žena
hodinky      žena         ·          ·          pl Gpl=hodiniek
hokej        stroj        hokeja
hokejista    hrdina       ·          hokejisti
hora         žena
horor        dub          hororu
horoskop     dub          horoskopu
horúčka      žena
hostiteľ     chlap        hostiteľa  hostitelia
hostiteľka   žena         ·          ·          p
hosť         chlap        hosťa      hostia     Gpl=hostí Ipl=hosťami
hotovosť     kosť
hovor        dub          hovoru
hra          žena         ·          ·          Gpl=hier
hrad         dub          hradu
hranica      ulica
hranolky     dub          ·          ·          pl Gpl=hranoliek
hrdina       hrdina
hrdlo        mesto        ·          ·          Gpl=hrdiel
hrob         dub          hrobu
hrom         dub          hromu
hruď         dlaň
hruška       žena
huba         žena
hudba        žena
hudobník     chlap
hudobníčka   žena         ·          ·          p
humor        dub          humoru
husle        dlaň         ·          ·          pl
huslista     hrdina       ·          huslisti
huslistka    žena         ·          ·          Gpl=huslistiek p
hviezda      žena
hviezdička   žena
hymna        žena
hypotéka     žena
hádka        žena
hľadisko     mesto
ideál        dub          ideálu
ihrisko      mesto
ikona        žena
ilustrátor   chlap
informácia   ulica
injekcia     ulica
inkaso       mesto
internát     dub          internátu
introvert    chlap
investícia   ulica
inzerát      dub          inzerátu
inštalatér   chlap
inštruktor   chlap
inžinier     chlap        ·          inžinieri
inžinierka   žena         ·          ·          p
irónia       ulica
istota       žena
jahoda       žena
jar          kosť
jarmok       dub          jarmoku
jaskyňa      ulica
javisko      mesto
jazda        žena
jazero       mesto
jazva        žena
jazyk        dub          jazyka
jedenástka   žena         ·          ·          Gpl=jedenástok
jedlo        mesto        ·          ·          Gpl=jedál
jednotka     žena
jeseň        dlaň
joga         žena
juh          dub          juhu
kabelka      žena
kabát        dub          kabáta
kaderníctvo  mesto        ·          ·          Gpl=kaderníctiev
kaderníčka   žena         ·          ·          p
kamarát      chlap
kamarátka    žena         ·          ·          Gpl=kamarátok p
kamera       žena
kameraman    chlap
kameramanka  žena         ·          ·          p
kameň        stroj        kameňa
kampaň       dlaň         kampane
kandidát     chlap
kandidátka   žena         ·          ·          p
kapela       žena
kapor        dub          kapra
kapucňa      ulica
kapustnica   ulica
karikatúra   žena
karimatka    žena
kariéra      žena
karta        žena
katalóg      dub          katalógu
katastrofa   žena
kaucia       ulica
kačka        žena
kaňon        dub          kaňonu
kašeľ        stroj        kašľa
kaštieľ      stroj        kaštieľa
kel          dub          kelu
kemping      dub          kempingu
kilo         mesto        ·          ·          Gpl=kíl
kilometer    stroj        kilometra
kino         mesto
klasicizmus  dub          klasicizmu
klaun        chlap
klavirista   hrdina       ·          klaviristi
klaviristka  žena         ·          ·          Gpl=klaviristiek p
klavír       stroj        klavíra
klietka      žena
klimatizácia ulica
klobása      žena
klub         dub          klubu
klíma        žena
kniha        žena
knižka       žena
knižnica     ulica
koalícia     ulica
koberec      stroj        koberca
kocka        žena
kohútik      dub          kohútika
koleda       žena
koledník     chlap
kolegyňa     ulica        ·          ·          p
kolekcia     ulica
kolektív     dub          kolektívu
koleno       mesto
kolo         mesto
koláč        stroj        koláča
komentár     stroj        komentára
kominár      chlap
komisia      ulica
kompromis    dub          kompromisu
komunikácia  ulica
komédia      ulica
koncert      dub          koncertu
konflikt     dub          konfliktu
koniec       stroj        konca
kondícia     ulica
konkurencia  ulica
kontajner    dub          kontajnera
kontinent    dub          kontinentu
kopec        stroj        kopca
korbáč       stroj        korbáča
korbáčik     dub          korbáčika
korenie      vysvedčenie
korytnačka   žena
kostolík     dub          kostolíka
kostým       dub          kostýmu
krajčírka    žena         ·          ·          p
kraslica     ulica
krava        žena
križovatka   žena
kroj         stroj        kroja
kruh         dub          kruhu
krv          kosť
krádež       dlaň         krádeže
krása        žena
kráľovná     žena         ·          ·          Nsg=kráľovná Gsg=kráľovnej Dsg=kráľovnej Asg=kráľovnú Lsg=kráľovnej Isg=kráľovnou Npl=kráľovné Gpl=kráľovien Dpl=kráľovnám Apl=kráľovné Lpl=kráľovnách Ipl=kráľovnami
krém         dub          krému
kulisa       žena
kuriér       chlap
kvalifikácia ulica
kávovar      dub          kávovaru
kód          dub          kódu
kópia        ulica
kôň          chlap        koňa       ·          pl=stroj Lsg=koni/koňovi Gpl=koní
konferencia  ulica
kontakt      dub          kontaktu
kontrola     žena
konzerva     žena
koníček      dub          koníčka
korčuľa      ulica
kosa         žena
kostol       dub          kostola
koza         žena
kozorožec    chlap        kozorožca
koža         ulica
košeľa       ulica
kraj         stroj        kraja
krajec       stroj        krajca
krajina      žena
kravata      žena
kredit       dub          kreditu
krk          dub          krku
krokodíl     chlap        ·          ·          pl=dub
kráľ         chlap
kuchár       chlap
kuchárka     žena         ·          ·          p
kufor        stroj        kufra
kultúra      žena
kurz         dub          kurzu
kvapka       žena
kvet         dub          kvetu
kvíz         dub          kvízu
kytica       ulica
káva         žena
kôš          stroj        koša
kúpa         žena
kúpalisko    mesto
kúpele       stroj        ·          ·          pl Gpl=kúpeľov Dpl=kúpeľom Lpl=kúpeľoch Ipl=kúpeľmi
kúpeľňa      ulica
kúsok        dub          kúska
kĺb          dub          kĺbu
kľúč         stroj        kľúča
kŕč          stroj        kŕča
lakeť        stroj        lakťa
lampa        žena
lano         mesto
lanovka      žena
legenda      žena
legíny       žena         ·          ·          pl
lehota       žena
lekár        chlap
lekáreň      dlaň         lekárne
lekárka      žena         ·          ·          p
lekárnička   žena
lepok        dub          lepku
# l–n
les          dub          lesa
let          dub          letu
letenka      žena
letisko      mesto
leto         mesto
letovisko    mesto
letuška      žena         ·          ·          p
leták        dub          letáka
lev          chlap        leva       ·          Npl=levi/levy
ležadlo      mesto        ·          ·          Gpl=ležadiel
libra        žena
liek         dub          lieku
lietadlo     mesto        ·          ·          Gpl=lietadiel
liečba       žena
linka        žena
list         dub          listu
literatúra   žena
lodžia       ulica
lokša        ulica
lupič        chlap
luxus        dub          luxusu
lyža         ulica
lyžiar       chlap
lyžiarka     žena         ·          ·          p
lyžica       ulica
lyžička      žena
lyžovačka    žena
láska        žena
látka        žena
lístok       dub          lístka
lôžko        mesto        ·          ·          Gpl=lôžok
lúka         žena
lúpež        dlaň         lúpeže
magister     chlap        magistra
mail         dub          mailu
majiteľ      chlap        majiteľa   majitelia
majiteľka    žena         ·          ·          p
majstrovstvá mesto        ·          ·          pl Gpl=majstrovstiev
mak          dub          maku
maklér       chlap
maliar       chlap
malíček      dub          malíčka
mamka        žena         ·          ·          p
manažér      chlap
manžel       chlap        ·          manželia
manželka     žena         ·          ·          p
manželstvo   mesto
mapa         žena
maslo        mesto
masáž        dlaň         masáže
matka        žena         ·          ·          Gpl=matiek p
maturita     žena
mačka        žena
med          dub          medu
medaila      žena
medicína     žena
medveď       chlap        medveďa    ·          pl=stroj
melancholik  chlap
meniny       žena         ·          ·          pl
meno         mesto        ·          ·          Gpl=mien
menšina      žena
mesiac       stroj        mesiaca
metal        dub          metalu
meter        stroj        metra
mier         dub          mieru
miestenka    žena
miestnosť    kosť
mikina       žena
mikrofón     dub          mikrofónu
milión       dub          milióna
miláčik      chlap
minerálka    žena
minister     chlap        ministra
ministerstvo mesto
minulosť     kosť
množstvo     mesto
mobil        dub          mobilu
moc          kosť
moderátor    chlap
moderátorka  žena         ·          ·          p
modrina      žena
moment       dub          momentu
monarchia    ulica
more         srdce
morka        žena
morča        dievča
most         dub          mostu
motív        dub          motívu
mozog        dub          mozgu
mrakodrap    dub          mrakodrapu
mráz         dub          mrazu
muzikál      dub          muzikálu
muž          chlap
myšlienka    žena
mzda         žena         ·          ·          Gpl=miezd
mäkčeň       stroj        mäkčeňa
mäso         mesto
médium       múzeum
móda         žena
múka         žena
mýtus        dub          mýtu
nadchod      dub          nadchodu
nadčas       dub          nadčasu
nebo         mesto
nedeľa       ulica
nedostatok   dub          nedostatku
nehnuteľnosť kosť
nehoda       žena
nemčina      žena
nemocnica    ulica
neporiadok   dub          neporiadku
neprítomnosť kosť
nerv         dub          nervu
nespokojnosť kosť
neter        dlaň
nevesta      žena
nevýhoda     žena         ·          ·          Gpl=nevýhod
nezamestnanosť kosť
nezávislosť  kosť
noc          kosť
noha         žena
nohavice     ulica        ·          ·          pl
nominácia    ulica
nos          dub          nosa
notebook     dub          notebooku
novinár      chlap
novinárka    žena         ·          ·          p
novinka      žena         ·          ·          Gpl=noviniek
novostavba   žena
nuda         žena
nula         žena
nábrežie     vysvedčenie
nádcha       žena
nádrž        dlaň         nádrže
náhrada      žena         ·          ·          Gpl=náhrad
náhrdelník   dub          náhrdelníka
nájomník     chlap
nájomníčka   žena         ·          ·          p
náklad       dub          nákladu
nákup        dub          nákupu
nálada       žena
námestie     vysvedčenie
nápad        dub          nápadu
náplasť      kosť
nápoj        stroj        nápoja
náramok      dub          náramku
národ        dub          národa
národnosť    kosť
nástupište   srdce        nástupišťa
náušnica     ulica
návrh        dub          návrhu
návrhár      chlap
návrhárka    žena         ·          ·          p
návšteva     žena
návštevnosť  kosť
názor        dub          názoru
názov        dub          názvu
obava        žena
# o–pre
obchod       dub          obchodu
obchádzka    žena
obdobie      vysvedčenie
obec         dlaň         obce
obed         dub          obeda
obeť         dlaň         obete
obhajca      hrdina
obhajoba     žena
obhliadka    žena
oblasť       kosť
oblek        dub          obleku
oblečenie    vysvedčenie
oblievačka   žena
oblička      žena
obrana       žena
obraz        dub          obrazu
obrazovka    žena
obrázok      dub          obrázka
obväz        dub          obväzu
obyvateľ     chlap        obyvateľa  obyvatelia
obyvateľka   žena         ·          ·          p
obálka       žena
obývačka     žena
občan        chlap        ·          občania
občerstvenie vysvedčenie
občianka     žena         ·          ·          p
oceán        dub          oceánu
ochota       žena
ochrana      žena
ocko         chlap        ocka       ockovia
odbor        dub          odboru
odchod       dub          odchodu
oddelenie    vysvedčenie
odkaz        dub          odkazu
odlet        dub          odletu
odmena       žena
odosielateľ  chlap        ·          odosielatelia
odpad        dub          odpadu
odporca      hrdina
odpoveď      dlaň
odtok        dub          odtoku
odvoz        dub          odvozu
odškodnenie  vysvedčenie
oheň         stroj        ohňa
ohňostroj    stroj        ohňostroja
okienko      mesto        ·          ·          Gpl=okienok
okraj        stroj        okraja
okuliare     stroj        ·          ·          pl
olej         stroj        oleja
oltár        stroj        oltára
olympiáda    žena
omyl         dub          omylu
omša         ulica
opak         dub          opaku
opera        žena
operácia     ulica
opica        ulica
oplátka      žena
opona        žena
opozícia     ulica
oprava       žena
opravár      chlap
optimista    hrdina       ·          optimisti
orchester    stroj        orchestra
ordinácia    ulica
orech        dub          orecha
originál     dub          originálu
osamelosť    kosť
oslava       žena
osmička      žena
osoba        žena
osobnosť     kosť
ostrov       dub          ostrova
osvetlenie   vysvedčenie
otázka       žena
ovca         ulica        ·          ·          Gpl=oviec
ovocie       vysvedčenie
ovzdušie     vysvedčenie
ozdoba       žena
oznam        dub          oznamu
oštiepok     dub          oštiepka
pacient      chlap
paintball    dub          paintballu
palec        stroj        palca
palác        stroj        paláca
pamiatka     žena         ·          ·          Gpl=pamiatok
panelák      dub          paneláka
panika       žena
panna        žena
papagáj      chlap        papagája   ·          pl=stroj
papier       stroj        papiera
paprika      žena
papuča       ulica
paradajka    žena
paradox      dub          paradoxu
parenica     ulica
park         dub          parku
parkovisko   mesto
parlament    dub          parlamentu
parochňa     ulica
partia       ulica
partner      chlap
partnerka    žena         ·          ·          p
pas          dub          pasu
pavúk        chlap        ·          ·          pl=dub
pekáreň      dlaň         pekárne
penzia       ulica
penzión      dub          penziónu
percento     mesto        ·          ·          Gpl=percent
pero         mesto
pera         žena
personál     dub          personálu
pečať        dlaň         pečate
pečeň        dlaň         pečene
pečiatka     žena
pečivo       mesto
peňaženka    žena
piatok       dub          piatku
pieseň       dlaň         piesne
piknik       dub          pikniku
pilot        chlap
piroh        dub          pirohu
pivnica      ulica
pivo         mesto
pizza        ulica
pizzeria     ulica
pištoľ       dlaň         pištole
plagát       dub          plagátu
planéta      žena
plast        dub          plastu
plat         dub          platu
platba       žena
plavec       chlap        plavca
plavky       žena         ·          ·          pl Gpl=plaviek
plavkyňa     ulica        ·          ·          p
plaváreň     dlaň         plavárne
plece        srdce
plech        dub          plechu
ples         dub          plesu
pleso        mesto
plnka        žena         ·          ·          Gpl=plniek
plocha       žena
plyn         dub          plynu
plátno       mesto
pláž         dlaň         pláže
pneumatika   žena
pobočka      žena
pobyt        dub          pobytu
podchod      dub          podchodu
podlaha      žena
podmienka    žena
podnikateľ   chlap        podnikateľa podnikatelia
podnájom     dub          podnájmu
podpis       dub          podpisu
podpora      žena
podujatie    vysvedčenie
podvod       dub          podvodu
podvodník    chlap
pohodlie     vysvedčenie
pohorie      vysvedčenie
pohotovosť   kosť
pohovor      dub          pohovoru
pohyb        dub          pohybu
pohár        stroj        pohára
pohľad       dub          pohľadu
pohľadnica   ulica
poistenec    chlap        poistenca
poistenie    vysvedčenie
poistka      žena         ·          ·          Gpl=poistiek
poisťovňa    ulica
poklad       dub          pokladu
pokladňa     ulica
pokoj        stroj        pokoja
pokrok       dub          pokroku
pokuta       žena
pokyn        dub          pokynu
pole         srdce        poľa       ·          Gpl=polí
policajt     chlap
policajtka   žena         ·          ·          p
polievka     žena
politik      chlap
politika     žena
polnoc       kosť
polostrov    dub          polostrova
polovica     ulica
polpenzia    ulica
polícia      ulica
políčko      mesto
pomaranč     stroj        pomaranča
pomoc        kosť
ponožka      žena
ponuka       žena
pop          dub          popu
popis        dub          popisu
poplatok     dub          poplatku
popoludnie   vysvedčenie
popredie     vysvedčenie
popularita   žena
porada       žena
porcia       ulica
poriadok     dub          poriadku
portrét      dub          portrétu
poschodie    vysvedčenie
poslanec     chlap        poslanca
poslucháč    chlap
posteľ       dlaň
postava      žena
postup       dub          postupu
potraviny    žena         ·          ·          pl
potvrdenka   žena
používateľ   chlap        používateľa používatelia
povaha       žena
povesť       kosť
poviedka     žena         ·          ·          Gpl=poviedok
povinnosť    kosť
povodeň      dlaň         povodne
povolanie    vysvedčenie
povolenie    vysvedčenie
povrch       dub          povrchu
pozadie      vysvedčenie
pozdrav      dub          pozdravu
poznámka     žena
pozvánka     žena
počasie      vysvedčenie
počet        dub          počtu
požiadavka   žena
požičovňa    ulica
pošta        žena         ·          ·          Gpl=pôšt
prach        dub          prachu
pracovník    chlap
pracovníčka  žena         ·          ·          p
praktickosť  kosť
prales       dub          pralesa
prameň       stroj        prameňa
pranostika   žena
prasa        dievča
pravda       žena
nepravda     žena
pravidlo     mesto
prax         dlaň         praxe
prechádzka   žena
predaj       stroj        predaja
predavač     chlap
predavačka   žena         ·          ·          p
predloha     žena
predmet      dub          predmetu
prednosť     kosť
prednáška    žena         ·          ·          Gpl=prednášok
predpoveď    dlaň
predseda     hrdina
predstava    žena
predstavenie vysvedčenie
predsudok    dub          predsudku
prehliadka   žena
prehánka     žena
preklad      dub          prekladu
prekladateľ  chlap        prekladateľa prekladatelia
prekvapenie  vysvedčenie
premiér      chlap
premiéra     žena
prenajímateľ chlap        prenajímateľa prenajímatelia
prenajímateľka žena         ·          ·          p
prenájom     dub          prenájmu
prestavba    žena
prestup      dub          prestupu
prestávka    žena
preteky      dub          ·          ·          pl
# pre–te
preukaz      dub          preukazu
prevencia    ulica
prevod       dub          prevodu
prezentácia  ulica
prezident    chlap
priateľ      chlap        ·          priatelia
priateľka    žena         ·          ·          p
priateľstvo  mesto
priechod     dub          priechodu
priehrada    žena
priestor     dub          priestoru
priezvisko   mesto
prihláška    žena
prijímačky   žena         ·          ·          pl Gpl=prijímačiek
primátor     chlap
priorita     žena
problém      dub          problému
prodekan     chlap
producent    chlap
producentka  žena         ·          ·          p
produkcia    ulica
profesia     ulica
profesor     chlap
profil       dub          profilu
program      dub          programu
programátor  chlap
programátorka žena        ·          ·          p
projekt      dub          projektu
prokurátor   chlap
promócia     ulica
prosba       žena
prostredie   vysvedčenie
prst         dub          prsta
pruh         dub          pruhu
prváčka      žena         ·          ·          p
práca        ulica
právnik      chlap
právnička    žena         ·          ·          p
právo        mesto
prázdniny    žena         ·          ·          pl Gpl=prázdnin
práčka       žena
prášok       dub          prášku
príchod      dub          príchodu
príhovor     dub          príhovoru
príkaz       dub          príkazu
prílet       dub          príletu
príležitosť  kosť
príloha      žena
prípad       dub          prípadu
príplatok    dub          príplatku
prípoj       stroj        prípoja
príprava     žena         ·          ·          Gpl=príprav
príroda      žena
príslovie    vysvedčenie
príslušnosť  kosť
príspevok    dub          príspevku
prívrženec   chlap        prívrženca
prízemie     vysvedčenie
príznak      dub          príznaku
pršiplášť    stroj        pršiplášťa
psychológ    chlap        ·          psychológovia
psychológia  ulica
psík         chlap        psíka      ·          pl=dub
pukance      stroj        ·          ·          pl
pulóver      stroj        pulóvra
punk         dub          punku
pyramída     žena
páchateľ     chlap        páchateľa  páchatelia
pád          dub          pádu
pálenka      žena
pán          chlap
pás          dub          pása
päta         žena
päťka        žena
pódium       múzeum
pól          dub          pólu
pôst         dub          pôstu
pôžička      žena
púšť         dlaň         púšte
pľúca        mesto        ·          ·          pl Gpl=pľúc Apl=pľúca Dpl=pľúcam Lpl=pľúcach Ipl=pľúcami
rad          dub          radu
radnica      ulica
radosť       kosť
raj          stroj        raja
rak          chlap
rameno       mesto
rana         žena
raňajky      žena         ·          ·          pl Gpl=raňajok
realita      žena
realitka     žena
recenzia     ulica
recepcia     ulica
recept       dub          receptu
redakcia     ulica
redaktor     chlap
redaktorka   žena         ·          ·          p
referát      dub          referátu
reforma      žena
registrácia  ulica
región       dub          regiónu
reklama      žena
reklamácia   ulica
rekonštrukcia ulica
rekord       dub          rekordu
rektor       chlap
relácia      ulica
remeslo      mesto        ·          ·          Gpl=remesiel
remíza       žena
renesancia   ulica
reportérka   žena         ·          ·          p
republika    žena
rezervácia   ulica
reč          kosť
rešpekt      dub          rešpektu
reštaurácia  ulica
režim        dub          režimu
režisér      chlap
režisérka    žena         ·          ·          p
riad         dub          riadu
riaditeľ     chlap        ·          riaditelia
riaditeľka   žena         ·          ·          p
rieka        žena
riziko       mesto
rock         dub          rocku
rod          dub          rodu
rodina       žena
rodič        chlap        ·          rodičia
roh          dub          rohu
rok          dub          roka
rolák        dub          roláka
román        dub          románu
rovník       dub          rovníka
rozchod      dub          rozchodu
rozdiel      dub          rozdielu
rozhlas      dub          rozhlasu
rozhodca     hrdina
rozhovor     dub          rozhovoru
rozlúčka     žena
rozpočet     dub          rozpočtu
rozprávka    žena
rozsudok     dub          rozsudku
rozvod       dub          rozvodu
rozvrh       dub          rozvrhu
ročník       dub          ročníka
rožok        dub          rožka
rukavica     ulica
ruksak       dub          ruksaku
ryba         žena
rybička      žena
ryža         ulica
rádio        mesto        ·          ·          Lsg=rádiu Gpl=rádií
ráno         mesto
réžia        ulica
rúra         žena
rúčka        žena
rýchlik      dub          rýchlika
rýchlosť     kosť
sad          dub          sadu
sadra        žena
sako         mesto
salaš        stroj        salaša
salónka      žena
samostatnosť kosť
samota       žena
sandál       stroj        sandála
sangvinik    chlap
sangvinička  žena         ·          ·          p
sanitka      žena
sauna        žena
scenár       stroj        scenára
scenárista   hrdina       ·          scenáristi
scenáristka  žena         ·          ·          Gpl=scenáristiek p
schod        dub          schodu
schránka     žena
schôdzka     žena
sebavedomie  vysvedčenie
secesia      ulica
sedadlo      mesto        ·          ·          Gpl=sedadiel
sedmička     žena
sekunda      žena
semafor      dub          semaforu
semester     stroj        semestra
seminár      stroj        seminára
sen          dub          snu
servis       dub          servisu
segra        žena         ·          ·          p
sesternica   ulica        ·          ·          p
sestrička    žena         ·          ·          p
sever        dub          severu
shop         dub          shopu
sieť         dlaň
signál       dub          signálu
sirup        dub          sirupu
situácia     ulica
skanzen      dub          skanzenu
skladateľ    chlap        skladateľa skladatelia
skladateľka  žena         ·          ·          p
skladba      žena
sklo         mesto        ·          ·          Gpl=skiel
skratka      žena
skriňa       ulica
skromnosť    kosť
skupina      žena
skutočnosť   kosť
skúsenosť    kosť
skúška       žena
sladkosť     kosť
slanina      žena
sliepka      žena         ·          ·          Gpl=sliepok
slivka       žena         ·          ·          Gpl=sliviek
slivovica    ulica
slnečník     dub          slnečníka
slniečko     mesto
slnko        mesto
sloh         dub          slohu
slon         chlap        ·          ·          pl=dub
slovenčina   žena
slovo        mesto
sloboda      žena
služba       žena
slúchadlo    mesto
smer         dub          smeru
smeti        kosť         ·          ·          pl
smiech       dub          smiechu
smola        žena
sneh         dub          snehu
snímka       žena
sobota       žena
socha        žena
sochár       chlap
socializmus  dub          socializmu
sopka        žena
soľ          kosť
spacák       dub          spacáka
spev         dub          spevu
spevák       chlap
speváčka     žena         ·          ·          p
spisovateľ   chlap        spisovateľa spisovatelia
splátka      žena
spokojnosť   kosť
spoločnosť   kosť
spolužiak    chlap
spolužiačka  žena         ·          ·          p
spravodajstvo mesto
spravodlivosť kosť
sprievodca   hrdina
sprievodkyňa ulica        ·          ·          p
správa       žena
spálňa       ulica
spánok       dub          spánku
sranda       žena
stan         dub          stanu
stanica      ulica
starosta     hrdina
starosť      kosť
stav         dub          stavu
stavba       žena
stereotyp    dub          stereotypu
steward      chlap
stolička     žena
stolík       dub          stolíka
storočie     vysvedčenie
strach       dub          strachu
strana       žena
strava       žena
strecha      žena
stred        dub          stredu
stredisko    mesto
strelec      chlap        strelca
stres        dub          stresu
striebro     mesto
strih        dub          strihu
strihač      chlap
strihačka    žena         ·          ·          p
strom        dub          stromu     ·          Ipl=stromami
stromček     dub          stromčeka
stránka      žena
strýko       chlap        strýka     strýkovia
stupeň       stroj        stupňa
státie       vysvedčenie
stáž         dlaň
stážistka    žena         ·          ·          p
sudca        hrdina
sukňa        ulica
surovina     žena
sused        chlap        ·          susedia
susedka      žena         ·          ·          p
suterén      dub          suterénu
svadba       žena
sval         dub          svalu
svedkyňa     ulica        ·          ·          p
svedok       chlap        svedka     svedkovia
svet         dub          sveta
svetadiel    dub          svetadiela
sveter       stroj        svetra
sviatok      dub          sviatku
sviečka      žena
symbol       dub          symbolu
syn          chlap        ·          synovia
synovec      chlap        synovca
synček       chlap        synčeka
syr          dub          syra
sídlisko     mesto        ·          ·          Gpl=sídlisk
sídlo        mesto
sólista      hrdina       ·          sólisti
sólistka     žena         ·          ·          Gpl=sólistiek p
súbor        dub          súboru
súd          dub          súdu
súkromie     vysvedčenie
súper        chlap
súrodenec    chlap        súrodenca
súčasnosť    kosť
súťaž        dlaň
sľub         dub          sľubu
sťažnosť     kosť
tablet       dub          tabletu
tabletka     žena         ·          ·          Gpl=tabletiek
tajch        dub          tajchu
tajomstvo    mesto
talian       chlap
talizman     dub          talizmanu
tanec        stroj        tanca
tanečník     chlap
tanečníčka   žena         ·          ·          p
taxikár      chlap
taxík        dub          taxíka
taška        žena
teambuilding dub          teambuildingu
technológia  ulica
tehla        žena
tekutina     žena
telefonát    dub          telefonátu
telefón      dub          telefónu
televízia    ulica
temperament  dub          temperamentu
tenis        dub          tenisu
teniska      žena
tenista      hrdina       ·          tenisti
tenistka     žena         ·          ·          p
teplomer     dub          teplomera
teplota      žena
terasa       žena
termín       dub          termínu
teta         žena         ·          ·          p
text         dub          textu
# te–ž
tiger        chlap        tigra      ·          pl=stroj
titul        dub          titulu
titulok      dub          titulku
tlak         dub          tlaku
tlačenica    ulica
tlačiareň    dlaň         tlačiarne
tlačivo      mesto
tlmočník     chlap
tlmočníčka   žena         ·          ·          p
tma          žena         ·          ·          Gpl=tiem
topánka      žena         ·          ·          Gpl=topánok
torta        žena
tovar        dub          tovaru
tradícia     ulica
tragédia     ulica
trasa        žena
trend        dub          trendu
trest        dub          trestu
tretina      žena
trh          dub          trhu
tridsiatka   žena
trieda       žena
triler       dub          trileru
tričko       mesto
trojka       žena
trpezlivosť  kosť
tréner       chlap
tréning      dub          tréningu
tuk          dub          tuku
turista      hrdina       ·          turisti
turistika    žena
turistka     žena         ·          ·          Gpl=turistiek p
turizmus     dub          turizmu
tvar         dub          tvaru
tvaroh       dub          tvarohu
tvár         dlaň
typ          dub          typu
téma         žena
tím          dub          tímu
tínedžer     chlap
túra         žena
týždenník    dub          týždenníka
týždeň       stroj        týždňa
uchádzač     chlap
uchádzačka   žena         ·          ·          p
udalosť      kosť
ujo          chlap        uja        ujovia
umelec       chlap        umelca
umenie       vysvedčenie
univerzita   žena
utorok       dub          utorka
uzávierka    žena
učivo        mesto
vajce        srdce        ·          ·          Gpl=vajec
vajíčko      mesto
vak          dub          vaku
valach       chlap
vchod        dub          vchodu
vec          kosť
vedomosť     kosť
vegetariánka žena         ·          ·          p
vek          dub          veku
veniec       stroj        venca
verejnosť    kosť
vernisáž     dlaň         vernisáže
ves          kosť         vsi
večera       ulica
večer        dub          večera
večierok     dub          večierka
veľkosť      kosť
veža         ulica
vidiek       dub          vidieka
viera        žena
vietor       dub          vetra
vina         žena
visačka      žena
vitamín      dub          vitamínu
vizitka      žena
vklad        dub          vkladu
vlajka       žena
vlas         dub          vlasu
vlastnosť    kosť
vlastník     chlap
vláda        žena
vnuk         chlap
vnučka       žena         ·          ·          p
vnúča        dievča
voda         žena
vodca        hrdina
vodič        chlap
vodička      žena         ·          ·          p
vodičák      dub          vodičáka
vodnár       chlap
vodopád      dub          vodopádu
vodovod      dub          vodovodu
vojna        žena
volejbal     dub          volejbalu
volič        chlap
vozeň        stroj        vozňa
voľby        žena         ·          ·          pl Gpl=volieb
voľno        mesto
voľnosť      kosť
vrah         chlap        ·          vrahovia
vražda       žena
vrch         dub          vrchu
vrecko       mesto
vreckár      chlap
vrátnica     ulica
vrátnik      chlap
vstup        dub          vstupu
vstupenka    žena         ·          ·          Gpl=vstupeniek
vtip         dub          vtipu
vysávač      stroj        vysávača
vyučovanie   vysvedčenie
vyžitie      vysvedčenie
vzdelanie    vysvedčenie
vzduch       dub          vzduchu
vznik        dub          vzniku
vzor         dub          vzoru
vzťah        dub          vzťahu
väzenie      vysvedčenie
väčšina      žena
víkend       dub          víkendu
víno         mesto
víťaz        chlap
výber        dub          výberu
výhoda       žena         ·          ·          Gpl=výhod
výhľad       dub          výhľadu
výkon        dub          výkonu
výlet        dub          výletu
východ       dub          východu
výplata      žena         ·          ·          Gpl=výplat
výpoveď      dlaň         výpovede
výpredaj     stroj        výpredaja
výročie      vysvedčenie
výskum       dub          výskumu
výsledok     dub          výsledku
výstava      žena
výzdoba      žena         ·          ·          Gpl=výzdob
výšivka      žena
výťah        dub          výťahu
výška        žena
výživa       žena         ·          ·          Gpl=výživ
web          dub          webu
zahraničie   vysvedčenie
zamestnanec  chlap        zamestnanca
zamestnanie  vysvedčenie
zamestnankyňa ulica       ·          ·          p
zamestnávateľ chlap       ·          zamestnávatelia
zastávka     žena
zavináč      stroj        zavináča
začiatok     dub          začiatku
začiatočník  chlap
zbierka      žena
zbojník      chlap
zbraň        dlaň         zbrane
zdravie      vysvedčenie
zdravotníctvo mesto
zdravotník   chlap
zdravotníčka žena         ·          ·          p
zelenina     žena
zeleň        dlaň         zelene
zem          dlaň         zeme
zemeguľa     ulica
zemiak       dub          zemiaka
zima         žena
zisk         dub          zisku
zlato        mesto
zlodej       chlap
zlomenina    žena
zločin       dub          zločinu
zločinec     chlap        zločinca
zmena        žena
zmenáreň     dlaň         zmenárne
zmluva       žena
zmysel       dub          zmyslu
znak         dub          znaku
znamenie     vysvedčenie
znamienko    mesto
známka       žena         ·          ·          Gpl=známok
zodpovednosť kosť
zostatok     dub          zostatku
zošit        dub          zošita
zoznam       dub          zoznamu
zručnosť     kosť
zrúcanina    žena
zub          dub          zuba
zubár        chlap
zviera       dievča
zvuk         dub          zvuku
zvyk         dub          zvyku
zábava       žena
záchod       dub          záchoda
záhrada      žena         ·          ·          Gpl=záhrad
záhradka     žena
zájazd       dub          zájazdu
zákaz        dub          zákazu
zákazník     chlap
základ       dub          základu
zákon        dub          zákona
zákulisie    vysvedčenie
zákusok      dub          zákuska
zámok        dub          zámku
západ        dub          západu
zápal        dub          zápalu
zápas        dub          zápasu
zápcha       žena
zápis        dub          zápisu
zápočet      dub          zápočtu
zápästie     vysvedčenie
záruka       žena         ·          ·          Gpl=záruk
zástava      žena         ·          ·          Gpl=zástav
záujem       dub          záujmu
záver        dub          záveru
závislosť    kosť
zážitok      dub          zážitku
zľava        žena
úcta         žena
údaj         stroj        údaju
úloha        žena
únia         ulica
únos         dub          únosu
únosca       hrdina
úpal         dub          úpalu
úrad         dub          úradu
úradník      chlap
úradníčka    žena         ·          ·          p
úraz         dub          úrazu
úroveň       dlaň         úrovne
úsmev        dub          úsmevu
úspech       dub          úspechu
úspora       žena         ·          ·          Gpl=úspor
ústa         mesto        ·          ·          pl Gpl=úst Apl=ústa Dpl=ústam Lpl=ústach Ipl=ústami
úver         dub          úveru
úväzok       dub          úväzku
účasť        kosť
účet         dub          účtu
ír           chlap
účtenka      žena
časť         kosť
čert         chlap
čin          dub          činu
činohra      žena
čipka        žena
čistiareň    dlaň         čistiarne
člen         chlap        ·          členovia
šach         dub          šachu
ľad          dub          ľadu
čaj          stroj        čaju
čakáreň      dlaň         čakárne
šalát        dub          šalátu
šanca        ulica
šibačka      žena
šiška        žena
školstvo     mesto
škôlka       žena
šperk        dub          šperku
štatistika   žena
štvorka      žena
štvrtina     žena
štátnice     ulica        ·          ·          pl Gpl=štátnic
šírka        žena
šľachta      žena
šľachtic     chlap
šťava        žena
ťažba        žena
žalúdok      dub          žalúdka
žart         dub          žartu
čas          dub          času       ·          Gpl=časov/čias
časopis      dub          časopisu
čašník       chlap
čašníčka     žena         ·          ·          p
šašo         chlap        šaša       šašovia
šaty         dub          ·          ·          pl Gpl=šiat Dpl=šatám Lpl=šatách Ipl=šatami
šestka       žena
čiapka       žena
šiltovka     žena
ženích       chlap
žiadateľ     chlap        žiadateľa  žiadatelia
žiadosť      kosť
žiak         chlap
žinčica      ulica
žirafa       žena
čitateľ      chlap        ·          čitatelia
čitateľka    žena         ·          ·          p
živnostník   chlap
živnosť      kosť
život        dub          života
životopis    dub          životopisu
čižma        žena
škoda        žena
škorpión     chlap
členok       dub          členka
článok       dub          článku
šofér        chlap
šortky       žena         ·          ·          pl Gpl=šortiek
šport        dub          športu
športovec    chlap        športovca
športovkyňa  ulica        ·          ·          p
štipendium   múzeum
štipka       žena
študentka    žena         ·          ·          p
štvrtok      dub          štvrtka
štvrť        dlaň
štát         dub          štátu
štít         dub          štítu
štúdium      múzeum
štýl         dub          štýlu
šunka        žena
šál          dub          šálu
šálka        žena
šéf          chlap        ·          šéfovia
číslo        mesto        ·          ·          Gpl=čísel
šľahačka     žena
šťastie      vysvedčenie
čokoláda     žena
žurnalistika žena
žáner        dub          žánru
# Stragglers.
mlieko       mesto
narodeniny   žena         ·          ·          pl
učiteľka     žena         ·          ·          p
plán         dub          plánu
štadión      dub          štadióna
krabica      ulica
váha         žena
streda       žena
internet     dub          internetu
kúpanie      vysvedčenie
# Nationalities (capitalised in Slovak).
nemec        chlap        nemca
nemka        žena         ·          ·          p
slovenka     žena         ·          ·          p
talianka     žena         ·          ·          p
írka         žena         ·          ·          p
angličan     chlap        ·          angličania
francúz      chlap
bratislavčan chlap        ·          bratislavčania
bratislavčanka žena         ·          ·          p
dublinčan    chlap        ·          dublinčania
dublinčanka  žena         ·          ·          p
košičan      chlap        ·          košičania
košičanka    žena         ·          ·          p
žilinčan     chlap        ·          žilinčania
žilinčanka   žena         ·          ·          p
lipták       chlap
liptáčka     žena         ·          ·          p
oravec       chlap        oravca
oravka       žena         ·          ·          p
spišiak      chlap
spišiačka    žena         ·          ·          p
vianoce      ulica        ·          ·          pl Gpl=vianoc Dpl=vianociam Lpl=vianociach
dušičky      žena         ·          ·          pl Gpl=dušičiek
silvester    dub          silvestra
kaderník     chlap
kvetina      žena
kvetinárstvo mesto        ·          ·          Gpl=kvetinárstiev
papiernictvo mesto        ·          ·          Gpl=papiernictiev
pekár        chlap
obuv         kosť
mydlo        mesto        ·          ·          Gpl=mydiel
šampón       dub          šampónu
pasta        žena
kefka        žena
mikrovlnka   žena
žehlička     žena
bloček       dub          bločka
video        mesto        ·          ·          Lsg=videu Gpl=videí
nabíjačka    žena
nahrávka     žena         ·          ·          Gpl=nahrávok
príklad      dub          príkladu
hlásenie     vysvedčenie
koľaj        dlaň         ·          ·          Dpl=koľajam Lpl=koľajach
`;
