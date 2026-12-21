// Speisewagen
import { hut } from '../garderobe.js';

export const FIGUREN = {
  reisende: { stimme: 196, haut: 0xf3b485, haar: 0x281b18, dame: true, kleid: 0x176849, perlen: true, hut: hut('glocke', 0x166346, 0xd59c31, 'blume') },
  kondukteur: { stimme: 123, haut: 0xe6a06b, haar: 0x422821, jacke: 0x192b52, hose: 0x1a2744, krawatte: 0xce232a, knopf: 'doppelt', uniform: true, hut: hut('schirm', 0x192c57, 0xffc441) },
  fotograf: { stimme: 111, haut: 0xefae7e, haar: 0x462b27, jacke: 0xd2a971, hose: 0x77533a, kamera: true, tasche: 0x804226, bart: 'gross', hut: hut('filz', 0x85512f, 0x492620) },
  pendlerin: { stimme: 228, haut: 0x985435, haar: 0x271b25, jacke: 0xb83937, rock: 0x46313d, schal: 0xf7c378, tasche: 0x593243, dutt: true, brille: true },
  schaffnerin: { stimme: 203, haut: 0xb97349, haar: 0x2c191b, jacke: 0x254b64, rock: 0x193e52, uniform: true, knopf: true, schal: 0xbe1b32, hut: hut('schirm', 0xab1926, 0xffc853), ohrringe: true },
  uhrmacher: { stimme: 140, haut: 0xedb187, haar: 0xfaf0db, anzug: 0x523336, weste: 0xc89244, fliege: 0x26344d, monokel: true, bart: 'mittel', hut: hut('zylinder', 0x342434, 0x99572f) },
  schriftstellerin: { stimme: 219, haut: 0xf3bf9a, haar: 0x95432c, dame: true, kleid: 0x673772, brille: true, rose: 0xffda82, hut: hut('sonne', 0x96477a, 0x441d45, 'feder') },
  weltenbummler: { stimme: 119, haut: 0x743922, haar: 0x24181c, jacke: 0x528281, hose: 0x734125, rucksack: 0x374c65, taschen: true, schal: 0xe9882b, lockig: true, bart: 'klein' },
};
