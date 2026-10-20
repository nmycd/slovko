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
`;
