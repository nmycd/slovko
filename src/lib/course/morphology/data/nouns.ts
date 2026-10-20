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
adresár      dub          adresára   ·          Lsg=adresári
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
auto         mesto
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
klavír       dub          klavíra    ·          Lsg=klavíri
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
kufor        dub          kufra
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
nástupište   srdce
návrh        dub          návrhu
návšteva     žena
názor        dub          názoru
`;
