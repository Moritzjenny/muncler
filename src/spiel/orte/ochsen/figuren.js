// Goldener Ochsen
import { hut, zopf } from '../garderobe.js';

export const FIGUREN = {
  bauer: { stimme: 91, haut: 0xe3a06a, haar: 0x36221d, jacke: 0xffebc8, hose: 0x70462c, traeger: 0x60311f, knopf: true, bart: 'gross', hut: hut('filz', 0x345a38, 0xbd3228, 'feder') },
  jasserin: { stimme: 211, haut: 0xf4bf9b, haar: 0xfff5e5, jacke: 0x496949, rock: 0x825438, knopf: true, perlen: true, lockig: true, brille: true },
  poestlerin: { stimme: 245, haut: 0xf5bf8c, haar: 0xf3be50, jacke: 0x22385c, rock: 0x22385c, schal: 0xc62d29, knopf: true, tasche: 0x935321, hut: hut('schirm', 0x22385c, 0xffcc37, 'post'), frisur: zopf },
  jasser: { stimme: 125, haut: 0xf5c59e, haar: 0xfff8de, jacke: 0xf3dcac, hose: 0x704830, weste: 0x48633e, fliege: 0x254168, glatze: true, bart: 'mittel', brille: true },
  floristin: { stimme: 226, haut: 0xa75b38, haar: 0x231c24, kleid: 0xac374b, dame: true, schuerze: true, rose: 0xf79eb7, zoepfe: true },
  schwinger: { stimme: 117, haut: 0xe5a371, haar: 0xc48532, jacke: 0x496e9d, hose: 0xc2985e, karo: 0xe3f1f0, traeger: 0x916332, kurz: true, bart: 'klein' },
  gemeinderat: { stimme: 143, haut: 0x93533b, haar: 0x3a2623, anzug: 0x51384c, weste: 0xe39f40, fliege: 0x7bac82, brille: true, streng: true, hut: hut('filz', 0x473343, 0xe3a744) },
  kaeserin: { stimme: 198, haut: 0xf7bb87, haar: 0xba4d2c, jacke: 0xebc76a, rock: 0x345f4f, weste: 0x79523b, schal: 0xb63030, dutt: true },
};
