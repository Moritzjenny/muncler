// Berufsschule
import { hut, stacheln } from '../garderobe.js';

export const FIGUREN = {
  lernender: { stimme: 176, haut: 0xf4b580, haar: 0xb53c20, jacke: 0xffedc6, hose: 0x555263, sport: 0xc93325, besatz: 0xeb4d30, kopfhoerer: true, stifte: true, frisur: stacheln },
  studentin: { stimme: 235, haut: 0x965231, haar: 0x311e20, jacke: 0xffb619, hose: 0x815539, rucksack: 0x925837, kapuze: true, taschen: true, lockig: true, ohrringe: true },
  bauarbeiter: { stimme: 105, haut: 0xeaa16d, haar: 0x3d231a, jacke: 0x304974, hose: 0x304974, weste: 0xff8116, traeger: 0xffefd0, besatz: 0xffecd5, kittel: true, bart: 'gross', hut: hut('bauhelm', 0xff8116) },
  mechanikerin: { stimme: 185, haut: 0xc88760, haar: 0x25191c, jacke: 0x244566, hose: 0x244566, kittel: true, besatz: 0x538397, reissverschluss: true, dutt: true, ohrringe: true },
  lehrerin: { stimme: 214, haut: 0xeab087, haar: 0xb8acac, jacke: 0x427354, rock: 0x584340, dutt: true, brille: true, perlen: true, streng: true },
  zeichner: { stimme: 139, haut: 0x724126, haar: 0x221921, jacke: 0x157576, hose: 0x25465a, kittel: true, stifte: true, besatz: 0x72c2ba, brille: true, afro: true },
  schuelerin: { stimme: 256, haut: 0xf7be91, haar: 0x261b22, jacke: 0x8158ae, hose: 0x323050, schuh: 0xffffff, bob: true, kopfhoerer: true, sport: 0xc99fed },
  hausdienst: { stimme: 114, haut: 0xe2a369, haar: 0x8b5c37, jacke: 0x365443, hose: 0x585039, weste: 0x7c944d, taschen: true, bart: 'mittel', hut: hut('kappe', 0x41613c, 0xb0c765) },
};
