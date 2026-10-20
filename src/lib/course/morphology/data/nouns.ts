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
adresa       žena
adresár      stroj        adresára
adresát      chlap
advent       dub          adventu
akcia        ulica
akrobat      chlap
alergia      ulica
angína       žena
anketa       žena
antibiotikum múzeum
aplikácia    ulica
artistka     žena         ·          ·          p
atrakcia     ulica
auto         mesto        ·          ·          Gpl=áut
autobus      dub          autobusu
automat      dub          automatu
autor        chlap
babka        žena         ·          ·          p
balík        dub          balíka
balkón       dub          balkóna
banka        žena
bankomat     dub          bankomatu
banán        dub          banánu
bar          dub          baru
basketbal    dub          basketbalu
batožina     žena
bazén        dub          bazéna
baňa         ulica
betlehem     dub          betlehemu
bicykel      stroj        bicykla
blesk        dub          blesku
bod          dub          bodu
bodka        žena
bolesť       kosť
brada        žena
brat         chlap        ·          bratia
bratranec    chlap        bratranca
brigáda      žena
brožúrka     žena
brucho       mesto
bubon        dub          bubna
budova       žena
budík        dub          budíka
budúcnosť    kosť
bunda        žena
bydlisko     mesto
búrka        žena
celebrita    žena
centrum      múzeum       ·          ·          Lsg=centre
cena         žena
ceruzka      žena
cesta        žena
cesto        mesto
chata        žena
chladnička   žena
chlapec      chlap        chlapca
chlieb       dub          chleba
chodba       žena
chodník      dub          chodníka
chrbát       dub          chrbta
chrípka      žena
chuť         kosť
chvíľa       ulica
cibuľa       ulica
cirkus       dub          cirkusu
citrón       dub          citróna
cukor        dub          cukru
darček       dub          darčeka
dcéra        žena         ·          ·          p
dedina       žena
dedko        chlap        dedka      dedkovia
detektív     chlap
detektívka   žena
diaľnica     ulica
dielňa       ulica
diplom       dub          diplomu
divadlo      mesto        ·          ·          Gpl=divadiel
dom          dub          domu
doktor       chlap
doktorka     žena         ·          ·          p
doprava      žena
dotazník     dub          dotazníka
dovolenka    žena
drogéria     ulica
dvere        kosť         ·          ·          pl Gpl=dverí Dpl=dverám Lpl=dverách Ipl=dverami
dáma         žena         ·          ·          p
dátum        dub          dátumu
dáždnik      dub          dáždnika
dážď         stroj        dažďa
dôchodca     hrdina
dôvod        dub          dôvodu
džez         dub          džezu
džús         dub          džúsu
dĺžeň        stroj        dĺžňa
ekonómia     ulica
električka   žena
energia      ulica
esemeska     žena
euro         mesto        ·          ·          Gpl=eur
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
festival     dub          festivalu
figúrka      žena
film         dub          filmu
firma        žena
folk         dub          folku
formulár     dub          formulára  ·          Lsg=formulári
fotka        žena
fotoaparát   dub          fotoaparátu
fotografia   ulica
futbal       dub          futbalu
fúzy         dub          ·          ·          pl
fľaša        ulica
galéria      ulica
garsónka     žena
generácia    ulica
gitara       žena
gorila       žena
gram         dub          gramu
hala         žena
havária      ulica
história     ulica
hlava        žena
hodina       žena
hodinky      žena         ·          ·          pl Gpl=hodiniek
hora         žena
horoskop     dub          horoskopu
horúčka      žena
hosť         chlap        hosťa      hostia
hotovosť     kosť
hovor        dub          hovoru
hra          žena         ·          ·          Gpl=hier
hrad         dub          hradu
hranica      ulica
hranolky     dub          ·          ·          pl Gpl=hranoliek
hrdlo        mesto        ·          ·          Gpl=hrdiel
hrom         dub          hromu
hruď         dlaň
hruška       žena
huba         žena
hudba        žena
husle        dlaň         ·          ·          pl
hviezda      žena
ikona        žena
internát     dub          internátu
inzerát      dub          inzerátu
inžinier     chlap        ·          inžinieri
inžinierka   žena         ·          ·          p
jahoda       žena
jar          kosť
jaskyňa      ulica
jazero       mesto
jazyk        dub          jazyka
jeseň        dlaň
joga         žena
juh          dub          juhu
kabát        dub          kabáta
kamarát      chlap
kamarátka    žena         ·          ·          Gpl=kamarátok p
kapela       žena
kapor        dub          kapra
kapustnica   ulica
karimatka    žena
kariéra      žena
karta        žena
kaucia       ulica
kašeľ        stroj        kašľa
kilo         mesto        ·          ·          Gpl=kíl
kilometer    stroj        kilometra
kino         mesto
klaun        chlap
klavír       stroj        klavíra
klub         dub          klubu
kniha        žena
knižnica     ulica
kocka        žena
koleda       žena
koleno       mesto
kolo         mesto
koláč        stroj        koláča
koncert      dub          koncertu
koniec       stroj        konca
kondícia     ulica
kôň          chlap        koňa       kone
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
kúpalisko    mesto
kúpeľňa      ulica
kúsok        dub          kúska
kľúč         stroj        kľúča
kŕč          stroj        kŕča
lakeť        stroj        lakťa
lampa        žena
lano         mesto
lekár        chlap
lekáreň      dlaň         lekárne
lekárka      žena         ·          ·          p
lekárnička   žena
# l–n
les          dub          lesa
let          dub          letu
letenka      žena
letisko      mesto
leto         mesto
letuška      žena         ·          ·          p
lev          chlap        leva       ·          Npl=levi/levy
libra        žena
liek         dub          lieku
lietadlo     mesto        ·          ·          Gpl=lietadiel
linka        žena
list         dub          listu
luxus        dub          luxusu
lyža         ulica
lyžiar       chlap
lyžiarka     žena         ·          ·          p
lyžica       ulica
lyžička      žena
lyžovačka    žena
láska        žena
lístok       dub          lístka
mail         dub          mailu
majiteľka    žena         ·          ·          p
mamka        žena         ·          ·          p
manžel       chlap        ·          manželia
manželka     žena         ·          ·          p
mapa         žena
maslo        mesto
matka        žena         ·          ·          p
mačka        žena
med          dub          medu
medveď       chlap        medveďa    ·          pl=stroj
meniny       žena         ·          ·          pl
meno         mesto        ·          ·          Gpl=mien
mesiac       stroj        mesiaca
metal        dub          metalu
miestenka    žena
miláčik      chlap
minerálka    žena
mobil        dub          mobilu
moderátor    chlap
moderátorka  žena         ·          ·          p
modrina      žena
moment       dub          momentu
more         srdce
most         dub          mostu
mráz         dub          mrazu
muž          chlap
mäkčeň       stroj        mäkčeňa
mäso         mesto
múka         žena
nedeľa       ulica
nemčina      žena
nemocnica    ulica
nerv         dub          nervu
neter        dlaň
noc          kosť
noha         žena
nohavice     ulica        ·          ·          pl
nos          dub          nosa
notebook     dub          notebooku
novinár      chlap
novinárka    žena         ·          ·          p
nuda         žena
nula         žena
nádcha       žena
nákup        dub          nákupu
nálada       žena
námestie     vysvedčenie
nápad        dub          nápadu
národnosť    kosť
nástupište   srdce        nástupišťa
návrh        dub          návrhu
návšteva     žena
názor        dub          názoru
# o–pre
obchod       dub          obchodu
obed         dub          obeda
oblek        dub          obleku
oblečenie    vysvedčenie
obraz        dub          obrazu
obálka       žena
obývačka     žena
ochota       žena
ocko         chlap        ocka       ockovia
odchod       dub          odchodu
oddelenie    vysvedčenie
odkaz        dub          odkazu
odlet        dub          odletu
odosielateľ  chlap        ·          odosielatelia
odpoveď      dlaň
odvoz        dub          odvozu
ohňostroj    stroj        ohňostroja
okuliare     stroj        ·          ·          pl
olej         stroj        oleja
omyl         dub          omylu
omša         ulica
opica        ulica
oplátka      žena
optimista    hrdina
ordinácia    ulica
oslava       žena
ostrov       dub          ostrova
otázka       žena
ovocie       vysvedčenie
ozdoba       žena
pacient      chlap
palec        stroj        palca
pamiatka     žena         ·          ·          Gpl=pamiatok
panna        žena
papagáj      chlap        papagája   ·          pl=stroj
papier       stroj        papiera
paprika      žena
papuča       ulica
paradajka    žena
park         dub          parku
pas          dub          pasu
pavúk        chlap        ·          ·          pl=dub
pekáreň      dlaň         pekárne
penzión      dub          penziónu
percento     mesto        ·          ·          Gpl=percent
pero         mesto
pera         žena
pečivo       mesto
piatok       dub          piatku
piknik       dub          pikniku
pilot        chlap
pivo         mesto
pizzeria     ulica
plagát       dub          plagátu
plavec       chlap        plavca
plavky       žena         ·          ·          pl Gpl=plaviek
plavkyňa     ulica        ·          ·          p
plaváreň     dlaň         plavárne
plece        srdce
plech        dub          plechu
ples         dub          plesu
pleso        mesto
pobyt        dub          pobytu
podmienka    žena
podnájom     dub          podnájmu
podpis       dub          podpisu
pohotovosť   kosť
pohovor      dub          pohovoru
pohár        stroj        pohára
pohľad       dub          pohľadu
pohľadnica   ulica
poistenec    chlap        poistenca
poistenie    vysvedčenie
poisťovňa    ulica
poklad       dub          pokladu
pokladňa     ulica
pokuta       žena
polievka     žena
polnoc       kosť
políčko      mesto
pomaranč     stroj        pomaranča
ponožka      žena
ponuka       žena
pop          dub          popu
poplatok     dub          poplatku
porada       žena
poriadok     dub          poriadku
poschodie    vysvedčenie
posteľ       dlaň
postava      žena
potraviny    žena         ·          ·          pl
potvrdenka   žena
povolanie    vysvedčenie
pozdrav      dub          pozdravu
pozvánka     žena
počasie      vysvedčenie
počet        dub          počtu
požičovňa    ulica
pošta        žena
pravda       žena
pravidlo     mesto
prechádzka   žena
predaj       stroj        predaja
predavač     chlap
predavačka   žena         ·          ·          p
predmet      dub          predmetu
prednáška    žena         ·          ·          Gpl=prednášok
predpoveď    dlaň
predstavenie vysvedčenie
prehliadka   žena
prehánka     žena
prekvapenie  vysvedčenie
prenájom     dub          prenájmu
prestup      dub          prestupu
prestávka    žena
# pre–te
preukaz      dub          preukazu
prezentácia  ulica
priateľ      chlap        ·          priatelia
priateľka    žena         ·          ·          p
priehrada    žena
priezvisko   mesto
prihláška    žena
problém      dub          problému
program      dub          programu
programátor  chlap
programátorka žena        ·          ·          p
prosba       žena
prst         dub          prsta
prváčka      žena         ·          ·          p
práca        ulica
právo        mesto
prášok       dub          prášku
príchod      dub          príchodu
prílet       dub          príletu
príloha      žena
príplatok    dub          príplatku
príroda      žena
príslušnosť  kosť
príspevok    dub          príspevku
pršiplášť    stroj        pršiplášťa
psík         chlap        psíka      ·          pl=dub
pulóver      stroj        pulóvra
punk         dub          punku
pád          dub          pádu
pán          chlap
pás          dub          pása
päta         žena
pódium       múzeum
pľúca        mesto        ·          ·          pl Gpl=pľúc
raj          stroj        raja
rak          chlap
rameno       mesto
raňajky      žena         ·          ·          pl Gpl=raňajok
recepcia     ulica
recept       dub          receptu
redakcia     ulica
redaktor     chlap
redaktorka   žena         ·          ·          p
referát      dub          referátu
registrácia  ulica
región       dub          regiónu
relácia      ulica
reportérka   žena         ·          ·          p
republika    žena
rezervácia   ulica
reč          kosť
reštaurácia  ulica
riad         dub          riadu
riaditeľ     chlap        ·          riaditelia
rieka        žena
rock         dub          rocku
rodina       žena
rodič        chlap        ·          rodičia
rok          dub          roka
rolák        dub          roláka
román        dub          románu
rozhovor     dub          rozhovoru
rozlúčka     žena
rozvrh       dub          rozvrhu
ročník       dub          ročníka
rožok        dub          rožka
rukavica     ulica
ruksak       dub          ruksaku
ryba         žena
ryža         ulica
rádio        mesto        ·          ·          Lsg=rádiu
ráno         mesto
rúra         žena
rýchlik      dub          rýchlika
sadra        žena
sako         mesto
salónka      žena
sandál       stroj        sandála
sanitka      žena
sauna        žena
schránka     žena
sekunda      žena
semester     stroj        semestra
seminár      stroj        seminára
sesternica   ulica        ·          ·          p
sestrička    žena         ·          ·          p
sever        dub          severu
sieť         dlaň
signál       dub          signálu
sirup        dub          sirupu
situácia     ulica
skanzen      dub          skanzenu
skriňa       ulica
skupina      žena
skúška       žena
slnko        mesto
slon         chlap        ·          ·          pl=dub
slovenčina   žena
slovo        mesto
sloboda      žena
smer         dub          smeru
smiech       dub          smiechu
smola        žena
sneh         dub          snehu
snímka       žena
sobota       žena
soľ          kosť
spacák       dub          spacáka
speváčka     žena         ·          ·          p
spoločnosť   kosť
spolužiak    chlap
spolužiačka  žena         ·          ·          p
sprievodca   hrdina
sprievodkyňa ulica        ·          ·          p
správa       žena
spálňa       ulica
stan         dub          stanu
stanica      ulica
starosť      kosť
stav         dub          stavu
steward      chlap
stred        dub          stredu
stredisko    mesto
strelec      chlap        strelca
stromček     dub          stromčeka
stránka      žena
strýko       chlap        strýka     strýkovia
stupeň       stroj        stupňa
stáž         dlaň
stážistka    žena         ·          ·          p
sukňa        ulica
svadba       žena
svedok       chlap        svedka
sveter       stroj        svetra
sviatok      dub          sviatku
sviečka      žena
syn          chlap        ·          synovia
synovec      chlap        synovca
synček       chlap        synčeka
syr          dub          syra
súbor        dub          súboru
súrodenec    chlap        súrodenca
súťaž        dlaň
tabletka     žena         ·          ·          Gpl=tabletiek
tajomstvo    mesto
talian       chlap
talizman     dub          talizmanu
taxikár      chlap
taxík        dub          taxíka
taška        žena
tekutina     žena
telefonát    dub          telefonátu
telefón      dub          telefónu
televízia    ulica
tenis        dub          tenisu
teniska      žena
tenista      hrdina
tenistka     žena         ·          ·          p
teplomer     dub          teplomera
teplota      žena
terasa       žena
termín       dub          termínu
teta         žena         ·          ·          p
# te–ž
tiger        chlap        tigra      ·          pl=stroj
titulok      dub          titulku
tlak         dub          tlaku
tlačiareň    dlaň         tlačiarne
topánka      žena
torta        žena
trasa        žena
tridsiatka   žena
tričko       mesto
turista      hrdina       ·          turisti
turistika    žena
turizmus     dub          turizmu
tvár         dlaň
typ          dub          typu
tím          dub          tímu
tínedžer     chlap
túra         žena
týždenník    dub          týždenníka
týždeň       stroj        týždňa
ujo          chlap        uja        ujovia
univerzita   žena
utorok       dub          utorka
vajce        srdce        ·          ·          Gpl=vajec
vak          dub          vaku
vec          kosť
večera       ulica
večer        dub          večera
vietor       dub          vetra
vitamín      dub          vitamínu
vlas         dub          vlasu
vnuk         chlap
vnučka       žena         ·          ·          p
vnúča        dievča
voda         žena
vodnár       chlap
vodopád      dub          vodopádu
volejbal     dub          volejbalu
vozeň        stroj        vozňa
voľno        mesto
vrecko       mesto
vrátnica     ulica
vrátnik      chlap
vstupenka    žena
vtip         dub          vtipu
vzdelanie    vysvedčenie
vzduch       dub          vzduchu
väčšina      žena
víkend       dub          víkendu
víno         mesto
víťaz        chlap
výlet        dub          výletu
východ       dub          východu
výstava      žena
výťah        dub          výťahu
výška        žena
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
zdravie      vysvedčenie
zdravotník   chlap
zdravotníčka žena         ·          ·          p
zelenina     žena
zemiak       dub          zemiaka
zima         žena
zlodej       chlap
zlomenina    žena
zmena        žena
zmenáreň     dlaň         zmenárne
zmluva       žena
znamenie     vysvedčenie
známka       žena
zoznam       dub          zoznamu
zub          dub          zuba
zubár        chlap
zviera       dievča
zábava       žena
záhrada      žena
zákaz        dub          zákazu
zákusok      dub          zákuska
zámok        dub          zámku
západ        dub          západu
zápal        dub          zápalu
zápcha       žena
zápästie     vysvedčenie
zľava        žena
údaj         stroj        údaju
úloha        žena
úspech       dub          úspechu
ústa         mesto        ·          ·          pl Gpl=úst
účet         dub          účtu
ír           chlap
šach         dub          šachu
ľad          dub          ľadu
čaj          stroj        čaju
čakáreň      dlaň         čakárne
šalát        dub          šalátu
žalúdok      dub          žalúdka
žart         dub          žartu
čas          dub          času
časopis      dub          časopisu
čašník       chlap
čašníčka     žena         ·          ·          p
šašo         chlap        šaša       šašovia
šaty         dub          ·          ·          pl Gpl=šiat
šestka       žena
čiapka       žena
šiltovka     žena
žirafa       žena
čitateľ      chlap        ·          čitatelia
čitateľka    žena         ·          ·          p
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
číslo        mesto
šľahačka     žena
šťastie      vysvedčenie
čokoláda     žena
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
vianoce      ulica        ·          ·          pl Gpl=vianoc Dpl=vianociam Lpl=vianociach
silvester    dub          silvestra
`;
