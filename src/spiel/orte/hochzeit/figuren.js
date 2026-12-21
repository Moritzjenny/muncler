// Hochzeit im Festzelt
import { hut, kranz } from '../garderobe.js';

export const FIGUREN = {
  braut: { stimme: 253, haut: 0xf8c298, haar: 0xf0b346, dame: true, kleid: 0xfffaf2, perlen: true, dutt: true, schmuck: kranz, rose: 0xed4567 },
  braeutigam: { stimme: 131, haut: 0xd38957, haar: 0x291918, anzug: 0x26212e, weste: 0xfff9ed, fliege: 0x211d24, rose: 0xd71d3e, lockig: true, bart: 'mittel' },
  brautmutter: { stimme: 201, haut: 0xe5a477, haar: 0xbeb8b6, dame: true, kleid: 0xe77e99, perlen: true, streng: true, hut: hut('sonne', 0xffacc1, 0xc93761, 'rose') },
  trauzeuge: { stimme: 158, haut: 0x814329, haar: 0x251e24, anzug: 0x234c74, weste: 0x539b9c, fliege: 0xffbf52, rose: 0xffdda9, afro: true, brille: true },
  blumenkind: { stimme: 296, haut: 0xbc754d, haar: 0x39201d, dame: true, kleid: 0xffc794, gross: 0.68, zoepfe: true, rose: 0xf47172 },
  hochzeitsfotografin: { stimme: 223, haut: 0xf5b688, haar: 0xa53424, jacke: 0x46334d, hose: 0x2d2435, kamera: true, bob: true, brille: true, ohrringe: true },
  brautvater: { stimme: 95, haut: 0xf2b380, haar: 0xd4cfc3, anzug: 0x334336, weste: 0xb6b477, fliege: 0x922e38, glatze: true, bart: 'gross', rose: 0xffb7b4 },
  saengerin: { stimme: 184, haut: 0x84432a, haar: 0x201821, dame: true, kleid: 0x8c2650, lockig: true, perlen: true, hut: hut('glocke', 0x792244, 0xf4bd42, 'feder') },
};
