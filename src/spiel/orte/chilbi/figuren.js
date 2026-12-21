// Chilbi. Die Tuba hat einen eigenen Platz, die Zuckerwatte kommt später an die Hand.
import { hut } from '../garderobe.js';

export const FIGUREN = {
  stammkundin: { stimme: 193, haut: 0xf0bd93, haar: 0xcac0b7, kleid: 0x478056, dame: true, schuerze: true, dutt: true, brille: true, perlen: true },
  tubist: { stimme: 90, haut: 0xe6a16a, haar: 0x291d1a, jacke: 0xc12631, hose: 0x342634, uniform: true, knopf: 'doppelt', bart: 'gross', tuba: true, hut: hut('zylinder', 0x342636, 0xc12524, 'feder') },
  strohhut: { stimme: 127, haut: 0xf0b47c, haar: 0xffecd2, jacke: 0xfbf0d8, hose: 0x5c3423, weste: 0xb42835, bart: 'mittel', hut: hut('sonne', 0xeeba62, 0xb42835) },
  losfee: { stimme: 240, haut: 0x83452e, haar: 0x2d1b21, kleid: 0x138684, dame: true, afro: true, rose: 0xffcf4b, perlen: true },
  abwart: { stimme: 116, haut: 0xedb88e, haar: 0x97867e, jacke: 0x486074, hose: 0x414f5b, kittel: true, besatz: 0x829bb3, glatze: true, brille: true, bart: 'klein', streng: true },
  tambour: { stimme: 164, haut: 0x985738, haar: 0x211721, jacke: 0x253559, hose: 0x26304a, besatz: 0xe63e33, uniform: true, knopf: true, hut: hut('schirm', 0xbe2533, 0xfcc54c, 'feder') },
  karussell: { stimme: 183, haut: 0xe8a468, haar: 0x982c21, jacke: 0xf9ddae, hose: 0x263846, traeger: 0xcd363c, sport: 0x218987, besatz: 0xe9853e, lockig: true, fliege: 0x187e7b },
  ballonkind: { stimme: 287, haut: 0xaf643d, haar: 0x392127, jacke: 0xc84580, hose: 0x363463, kapuze: true, gross: 0.74, zoepfe: true, schuh: 0xf7deac },
};
