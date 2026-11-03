// Forms that belong to more than one word, accepted as such: the form, then its lemmas,
// the usual reading first. The checker flags any other form with two lemmas, since that is
// also how a generator mistake shows (a form made for one word that is another's).

export const HOMOGRAPHS = String.raw`
je     byť jesť
si     byť sa
mám    mať mama
miest  miesto mesto
domov  domov dom
*      cesta cesto
*      dať dáma
*      ísť chodiť
*      chutiť chuť
*      hore hora
*      hrať hra
*      kašľať kašeľ
*      hovor hovoriť
*      leto let
*      nemecko nemecký
*      nos nosiť
*      peter petra
*      pozdrav pozdraviť
*      ples pleso
*      stan stať
*      súťaž súťažiť
*      práve právo
*      zdravie zdraviť
*      večera večer
*      čo čí
*      voľný voľno
*      vrátnica vrátnik
*      predaj predať
*      daniel daniela
*      martin martina
*      váha váh
*      streda stred
večeriam  večerať večera
kúp       kúpiť kúpať kúpa
kúpte     kúpiť kúpať
slovenskom  slovenský slovensko
maďarskom   maďarsko maďarský
*      írsko írsky
*      správa správať
stará       starý starať
veď         veď viesť
vezme       vziať viezť
rady        rád rad
deje        diať dej
politika    politika politik
premiéra    premiéra premiér
premiér     premiér premiéra
*      byť budiť
*      jedlo jesť
*      sused susediť
*      kúpa kúpať
*      zlatý zlato
*      chlieb chleb
*      bar bara
*      päť piaty
*      šesť šiesty
*      sedem siedmy
*      osem ôsmy
*      deväť deviaty
*      desať desiaty
`;
