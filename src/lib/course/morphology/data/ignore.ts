// Tokens that aren't Slovak words to look up: abbreviations, units, letters standing alone
// (the alphabet lesson, spelling notes), and the "e" of e-mail (split at the hyphen).

export const IGNORE = String.raw`
cm kg km m max min h č
b c d ď dz dž e f g ch i j l ľ ĺ n ň p q r ŕ š t ť w x y ž
ami eho ej ejší em emou
and ask at be bell check chip difficulty don door expensive expensively aquarius capricorn canyon
chliep brad
dvacať
fšetko ftip fudbal gďe hrat klup francúski
following for hard he heavy imperfective in knocking late law
ie iu ka ke
lli loch long meetings million next nominative mudr muš ne ny naj meskí náž
object of one optimistic optimistically or perfective phone pleasure plural practical practically
obras otáska potpis prectaviť
questions rhythmic ringing safe safely sagittarius scorpio sh she ship since
pret prí
the tourism virgo with yes
zme zup uš vlag ňigdi čko čkom
á ä é í ó ô ú ý
polo ic january pn psč unesco
`;
