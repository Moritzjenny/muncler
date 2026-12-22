// Ein eigener Thread für das, was sonst das Bild anhält: Wer etwas ablegt, lässt es mit echter Physik ins Gefäss fallen, weit über hundert Rechenschritte am Stück.
// Bei einem vollen Teller dauerte das bis zu einer Zehntelsekunde. Hier nebenan stört es niemanden. Gerufen wird es über setzenNebenan (physik.js).
import { ladePhysik, setzen, WELT } from './physik.js';

self.onmessage = async ({ data: m }) => {
  try {
    await ladePhysik(m.physik); if (!m.teile) { setzen('pfanne', [m.probe]); self.postMessage({ nr: 0 }); return; }      // Der erste Durchgang ist der langsamste: gleich einmal mit einer Probe üben
    Object.assign(WELT, m.welt); self.postMessage({ nr: m.nr, lagen: setzen(m.art, m.teile, m.teile.filter((t) => m.neu.includes(t.i))) });
  } catch (e) { self.postMessage({ nr: m.nr || 0, fehler: String(e?.message || e) }); }
};
