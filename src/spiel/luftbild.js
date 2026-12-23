// Was die andern davon sehen und hören, wenn einer am Brett alles in die Luft wirft (luftschnitt.js), und was der am Brett davon sieht, wo sein Stück landet: Aus der Nähe bekäme er es nicht mit.
// Darum geht unter der Uhr das kleine Bild auf (eckbild.js), sobald etwas auf einen Kollegen zufliegt: Gelacht wird nur über das, was beide sehen. Regeln dazu: src/gemeinsam/luft.js.
import { PLAN, STATIONEN } from '../gemeinsam/grundriss.js';
import { ZUTATEN } from '../gemeinsam/daten.js';

export class Luftbild {
  constructor(welt) { this.welt = welt; this.ziel = null; }
  ereignis(m, stand) {
    const w = this.welt, D = w.draht, ich = D?.ich, z = stand.z, st = STATIONEN[m.z], fern = st && st.raum !== ich?.raum ? st.raum : null; if (!ich || w.titel) return;
    if (m.e === 'hoch' && m.wer !== ich.id) {
      D.ton.klang('klopf', 0.5 + m.k * 0.4, fern); D.ton.klang('wusch', 0.3 + m.k * 0.4, fern);
      const hier = STATIONEN[w.mini?.z]; if (hier?.raum === st.raum && m.k >= 0.7 && Math.hypot(hier.x - st.x, hier.z - st.z) < 1.4) w.mini.ruck(null, 0.5);      // und nebenan hüpft alles mit
    } else if (m.e === 'hackt' && m.wer !== ich.id) {
      for (let i = 0; i < Math.min(4, m.n); i++) setTimeout(() => D.ton.klang('hack', 0.7, fern, i + 2), i * 55); if (fern || st.raum !== w.raum) return;
      const l = z.gef[m.z]?.teile.filter((t) => t.p[1] > 0.12) || []; for (const t of l.slice(0, 3)) w.teilchen.spritzer(st.x + t.p[0], st.h + t.p[1], st.z + t.p[2], ZUTATEN[t.z].schnitt ?? 0xf3e3a4, 4, 0.6, st.h);
    } else if (m.e === 'wurf' && m.f.wen && m.wer === ich.id && m.f.wen !== ich.id && z.sp[m.f.wen]) this.ziel = { id: m.f.wen, bis: w.zeit + 1.7, text: `Achtung, ${z.sp[m.f.wen].name}!` };
    else if (this.ziel && m.e === 'streich' && m.art === 'klatsch' && m.wen === this.ziel.id) Object.assign(this.ziel, { bis: w.zeit + 1.3, text: `${z.sp[m.wen]?.name}: Platsch!` });
    else if (this.ziel && m.e === 'gefangen' && m.wer === this.ziel.id) Object.assign(this.ziel, { bis: w.zeit + 1.3, text: `${z.sp[m.wer]?.name}: Danke!` });
  }
  schritt(z) { const q = this.ziel; if (!q) return; const s = z.sp[q.id]; if (!s || this.welt.zeit > q.bis || z.phase !== 'abend') { this.ziel = null; return; } this.welt.eckbild.koch(q.id, s.raum, q.text); }
  leeren() { this.ziel = null; }
}
