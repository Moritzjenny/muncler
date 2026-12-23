// Was der Browser zu den Versuchen zeigt (Regeln: gemeinsam/proben/index.js). Gebaut wie die Bühne eines Orts (../orte/buehnen.js), die zuerst drankommt:
// einrichten(welt, kueche, saal), uebernehmen(welt, z), schritt(welt, dt, z, t, stand, ich), ereignis(welt, m, stand), haltung(gast), schilder(welt, liste, stand, kopfOrt), weg(welt).
// Anzeige, Töne, die eigene Figur und das Senden gibt es unter welt.draht: { sende, ui, ton, ich }
import { SCHWAMM } from './schwamm.js';
import { SCHNITZEL } from './schnitzel.js';
import { HALTEN } from './halten.js';
import { AUSREDE } from './ausrede.js';

export const PROBENBUEHNEN = { 'probe-schwamm': SCHWAMM, 'probe-schnitzel': SCHNITZEL, 'probe-halten': HALTEN, 'probe-ausrede': AUSREDE };
