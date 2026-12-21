// Letzte Ausfahrt. Noldi bleibt auch an der Chilbi und an der Hochzeit derselbe.
import { hut } from '../garderobe.js';

export const FIGUREN = {
  chauffeur: { stimme: 98, haut: 0xe6a071, haar: 0x37221d, jacke: 0xc83d29, hose: 0x314370, weste: 0x713e29, karo: 0x792420, bart: 'gross', hut: hut('kappe', 0xc82c25) },
  reisegast: { stimme: 146, haut: 0xf5bb8f, haar: 0xfff6e9, jacke: 0x167481, hose: 0x167481, schuh: 0xfff6e9, sport: 0x9d52ad, besatz: 0xf185ab, reissverschluss: true, glatze: true, bart: 'mittel' },
  mantelmutter: { stimme: 205, haut: 0xa96541, haar: 0x26171b, jacke: 0xe9a725, hose: 0x2b2836, knopf: true, tasche: 0x84492d, dutt: true, ohrringe: true },
  kind: { stimme: 315, haut: 0xf3b17d, haar: 0x47241a, jacke: 0xd73527, hose: 0x294678, gross: 0.68, hut: hut('kappe', 0xffbf21, 0xffbc19) },
  pannenhilfe: { stimme: 129, haut: 0x884e32, haar: 0x20181c, jacke: 0x23415c, hose: 0x233345, sport: 0xddec41, besatz: 0xdce2e0, taschen: true, streng: true, hut: hut('wolle', 0x26415d, 0xd8e840) },
  bikerin: { stimme: 173, haut: 0xe1a27a, haar: 0xbf4d29, jacke: 0x312937, hose: 0x393049, reissverschluss: true, schal: 0xda3828, handschuh: 0x221b25, zoepfe: true, brille: true },
  camper: { stimme: 155, haut: 0xf5caa1, haar: 0x704128, jacke: 0x68a079, hose: 0xa37a4d, rucksack: 0x49795a, bart: 'klein', hut: hut('glocke', 0xdaa350, 0x85512d) },
  busfahrerin: { stimme: 216, haut: 0xc98158, haar: 0x372421, jacke: 0x334973, hose: 0x273650, krawatte: 0x62c3c4, knopf: 'doppelt', hut: hut('schirm', 0x334973, 0x79dddd), brille: true },
};
