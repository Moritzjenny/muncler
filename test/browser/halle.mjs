// Der Weg durch die Lagerhalle, wie ihn auch ein Mensch nimmt: Jede Schicht fängt dort an (Version 17). Alle Werkzeuge in diesem Ordner gehen hier durch.
/** Wartet, bis man in der Halle steht, sie zu sehen ist und der grosse Knopf links oben da ist */
export const inDerHalle = (p, frist = 60000) => p.waitForFunction(() => { const M = globalThis.M, z = M?.stand?.z; return z?.phase === 'warten' && z.ort === 'lager' && M.welt.ort === 'lager' && !!M.stand.selbst && !!document.querySelector('#einsatz .reihe button'); }, null, { timeout: frist });
/** Drückt ihn: Allein fährt der Wagen gleich los, mit andern ist man damit bereit */
export const losfahren = (p) => p.evaluate(() => document.querySelector('#einsatz .reihe button').click());
/** Beides, und zwischen zwei Abenden im Finale die erste der drei Karten. frist: so lange darf es dauern, bis die Schicht läuft */
export async function zurSchicht(p, frist = 60000) {
  await inDerHalle(p, frist); await losfahren(p);
  await p.waitForFunction(() => { const z = M.stand.z; if (z.phase === 'wahl' && !M.gewaehlt) { M.gewaehlt = true; M.netz.kueche?.befehl(M.stand.ich, { t: 'stimme', k: 0 }); } return z.phase === 'abend' && M.stand.selbst && M.welt.ort === z.ort; }, null, { timeout: frist });
}
