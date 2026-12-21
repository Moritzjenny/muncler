// Berghütte
import { hut, zopf } from '../garderobe.js';

export const FIGUREN = {
  skifahrer: { stimme: 152, haut: 0xedac72, haar: 0x603023, jacke: 0x176dd8, hose: 0x184493, sport: 0xffbe20, ski: true, reissverschluss: true, handschuh: 0x273551, hut: hut('ski', 0x1755ba, 0xffcb32) },
  wanderer: { stimme: 101, haut: 0xefb083, haar: 0x733823, jacke: 0x357845, hose: 0x65452f, rucksack: 0x9a592f, matte: 0x92aa60, knopf: true, bart: 'gross', hut: hut('wolle', 0xc82428, 0xffedc9, 'bommel') },
  skilehrerin: { stimme: 221, haut: 0xf6c398, haar: 0xf3ba40, jacke: 0xe22e24, hose: 0xb2211a, sport: 0xfcf6e5, ski: true, reissverschluss: true, handschuh: 0x211c28, hut: hut('ski', 0xd72725, 0xffebc3), frisur: zopf },
  snowboarder: { stimme: 135, haut: 0x874431, haar: 0x22191a, jacke: 0xf5a617, hose: 0x333253, schal: 0x43407d, taschen: true, handschuh: 0x3c3554, hut: hut('wolle', 0x443b84, 0x57d1bf) },
  bergretter: { stimme: 112, haut: 0xd58d5f, haar: 0x37323a, jacke: 0xe85021, hose: 0x2f3641, rucksack: 0xda3723, sport: 0x32465a, besatz: 0xffdf56, bart: 'mittel', hut: hut('ski', 0xfff8eb, 0xf36119) },
  gondelfrau: { stimme: 195, haut: 0xf5b78b, haar: 0x804332, jacke: 0x266469, hose: 0x254658, uniform: true, knopf: 'doppelt', schal: 0xffbf26, brille: true, bob: true },
  langlaeuferin: { stimme: 237, haut: 0xaa6240, haar: 0x28191c, jacke: 0x713577, hose: 0x45234b, sport: 0xdaa4f9, handschuh: 0xfff5ed, zoepfe: true, ohrringe: true },
  schlittelkind: { stimme: 301, haut: 0xf2b990, haar: 0xc44526, jacke: 0x149698, hose: 0x274887, schal: 0xee4561, handschuh: 0xec4c62, gross: 0.72, hut: hut('wolle', 0xf6496b, 0xffcb39, 'bommel') },
};
