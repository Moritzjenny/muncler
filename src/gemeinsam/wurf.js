// Zielhilfe beim Werfen: Wer ungefähr auf einen Kollegen zielt, trifft ihn auch. Beide laufen, das Fadenkreuz wackelt, und ein Wurf, der einen Meter davor zu Boden fällt, ist nur halb so lustig.
// Es fliegt genau dorthin, wo er beim Werfen stand: Wer aufpasst und einen Schritt zur Seite macht, dem geht es immer noch am Ohr vorbei. Auf Gäste hilft niemand zielen, das soll man selber verantworten.
// Die Regel heisst zielhilfe (orte/index.js); in den Versuchen ist sie aus, dort wird nach Gästen und Pfannen geworfen.
const WEIT = 6.5, NAH = 0.45, BRUST = 1.15, TEMPO = 5.4;
// seitlich, winkel: So weit darf man danebenzielen (Meter ganz nah, Bogen weiter weg). Bei Essen weniger: Das soll oft in die Pfanne neben ihm
const HILFE = { essen: { seitlich: 0.34, winkel: 0.15 }, sonst: { seitlich: 0.6, winkel: 0.3 }, brett: { seitlich: 0.5, winkel: 0.2 } };

/** Auf wen zielt er? Der Kollege, der am ehesten in der Wurfrichtung w steht, oder null. koeche: alle, amBrett(o): Dem kann man es übers Schneidebrett werfen (hepp.js), dort darf man etwas grosszügiger zielen */
export function wurfziel(koeche, s, w, art, amBrett = () => false) {
  const sx = Math.sin(w), sz = Math.cos(w); let best = null, wert = 1;
  for (const o of koeche) {
    if (o.id === s.id || !o.da || o.raum !== s.raum || o.liegt > 0 || o.traeger || o.fliegt) continue; const dx = o.x - s.x, dz = o.z - s.z, vor = dx * sx + dz * sz; if (vor < NAH || vor > WEIT) continue; const H = HILFE[art !== 'stuecke' ? 'sonst' : amBrett(o) ? 'brett' : 'essen'];
    const u = Math.abs(dx * sz - dz * sx) / Math.max(H.seitlich, vor * H.winkel); if (u < wert) { wert = u; best = o; }
  }
  return best;
}
/** So weit zielt er an o vorbei (Bogen) */
export const daneben = (s, w, o) => Math.abs(((((Math.atan2(o.x - s.x, o.z - s.z) - w + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI);
/** So muss es losfliegen, damit es ihm auf die Brust kommt: { vx, vy, vz } */
export function anflug(s, o, y, fall) { const dx = o.x - s.x, dz = o.z - s.z, d = Math.hypot(dx, dz) || 1, t = Math.max(0.2, d / TEMPO); return { vx: dx / t, vy: (BRUST - y) / t + 0.5 * fall * t, vz: dz / t }; }
/** Ist es auf dem Weg dieses einen Schritts näher als r an o vorbeigekommen? Schnelles fliegt in einem Schritt einen halben Meter: Nur am Ende nachzuschauen, übersieht manchen Volltreffer */
export function streift(f, o, dt, r) { const lx = f.vx * dt, lz = f.vz * dt, q = lx * lx + lz * lz, ax = f.x - lx, az = f.z - lz, u = q ? Math.max(0, Math.min(1, ((o.x - ax) * lx + (o.z - az) * lz) / q)) : 1; return Math.hypot(o.x - ax - lx * u, o.z - az - lz * u) < r; }
