// Leihgaben: Was heute auf dem goldenen Wagen steht, ohne dass es jemand bezahlt hat.
// In der allerersten Schicht hat sich der Lieferwagen vertan. Zuerst kommt die Silberhaube vom Grand Hotel, gleich mit dem ersten Gast: Für «BUH!» braucht es kein Essen, kein Geld und nur einen, der hinschaut. Nach dem ersten
// verkauften Teller steht dann eine Kiste da, die sich bewegt (kiste in luxus.js). Der Hummer bleibt noch die zweite Schicht. Und solange es ein Gerät gibt, das die Mannschaft noch nie hatte, liegt in jeder Schicht eines zur Probe bei.
// Nach der Schicht geht alles zurück. Im Regal der Lagerhalle steht es zu kaufen, und jetzt weiss man, was man daran hat.
// Zustand: z.leih = die Geräte, die heute geliehen sind. hatGeraet (aktionen.js) kennt sie, darum geht alles Weitere von selbst. k.kennt: was die Mannschaft schon hatte (weiss der Browser dessen, der die Küche aufmacht).
import { STATIONEN } from './grundriss.js';
import { regeln } from './orte/index.js';

/** In dieser Reihenfolge lernt man sie kennen */
export const REIHE = ['haube', 'kiste', 'muehle', 'brenner', 'hobel'];
/** Ist dieses Gerät heute nur geliehen? */
export const geliehen = (z, g) => !!z.leih?.includes(g);
/** Vor jeder Schicht: Was bringt der Lieferwagen heute mit? In den Versuchen und ohne Feilschen nichts, und nie etwas, das der Mannschaft schon gehört */
export function leihen(k) {
  const z = k.z, R = regeln(z.ort), geht = (g) => R.feilschen && R.laden.includes(g) && !z.besitz.includes(g), neu = k.kennt ? REIHE.filter((g) => geht(g) && !k.kennt.has(g)).slice(0, 1) : [];
  z.leih = z.stufe === 1 ? REIHE.slice(0, 2).filter(geht) : [...new Set([...(z.stufe === 2 && z.abend === 2 ? ['kiste'].filter(geht) : []), ...neu])]; k.neu('leih');
}
/** Die Schicht beginnt: Alle schauen zum goldenen Wagen, wenn dort heute etwas steht, das sie noch nicht kennen. Bei der Haube schauen sie in die Luft (haube.js) */
export function hinschauen(k) { const st = STATIONEN.luxus; if (st && k.z.leih.length && !k.liefert) for (const s of k.koeche) if (s.raum === st.raum && !s.traeger) s.w = Math.round(Math.atan2(st.x - s.x, st.z - s.z) * 1000) / 1000; }
/** Was der Browser über seine Mannschaft erzählt */
export const kenntAus = (l) => (Array.isArray(l) ? new Set(REIHE.filter((g) => l.slice(0, 40).includes(g))) : null);
