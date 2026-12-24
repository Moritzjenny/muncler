// Streiche unter Kollegen, soweit sie die eigene Figur und das eigene Bild betreffen (die Regeln dazu stehen in kueche.js,
// was man womit anstellen kann in aktionen.js: plagbar): Schaum vor den Augen, ein Schwips, der Hummer am Hintern.
import { STREICH } from '../gemeinsam/daten.js';

/** Was alle lesen, wenn jemand jemanden plagt. # ist der Name des Opfers */
export const STREICHTEXT = { schaum: 'schäumt # ein', wisch: 'wischt # die Füsse weg', schwips: 'flösst # Wein ein', zwick: 'setzt # den Hummer an', schreck: 'erschreckt #', klatsch: 'trifft # mitten auf die Jacke', gesicht: 'trifft # mitten ins Gesicht', hinten: 'trifft # am Hinterkopf', pfeffer: 'bläst # Pfeffer in die Nase' };
/** Was man selbst liest, wenn es einen erwischt */
export const ERWISCHT = { schaum: 'Eingeschäumt!', wisch: 'Weggewischt!', schwips: 'Prost! Hicks.', zwick: 'AUA! Der Hummer!', schreck: 'Huch!', klatsch: ['Volltreffer!', 'Mitten ins Gesicht!', 'Serviert!', 'Das sass!'], pfeffer: 'Pfeffer! Ha …' };
export const STREICHKLANG = { schaum: 'sprueh', wisch: 'schrubb', schwips: 'schluck', zwick: 'schnapp', schreck: 'buh', klatsch: 'klatsch', pfeffer: 'sprueh' };

export class Streiche {
  constructor(welt, ton, ui) { Object.assign(this, { welt, ton, ui, t: 0, hicks: {}, schaum: document.getElementById('schaum'), schaumAn: false, schwips: 0, zwick: false }); }
  /** Je Bild: Schaum vor den eigenen Augen, das Schwanken, und alle mit Schwips haben Schluckauf (das rechnet jeder Browser für sich) */
  schritt(dt, stand, ich) {
    this.t += dt; const z = stand.z, s = stand.selbst, an = z?.phase === 'abend', t = z?.t || 0, rest = an && s?.schaum > t ? s.schaum - t : 0;      // nach dem Abend steht die Zeit still: Dann hängt nichts mehr nach
    if (rest > 0 !== this.schaumAn) { this.schaumAn = rest > 0; this.schaum.hidden = !this.schaumAn; }
    if (rest > 0) { this.schaum.style.opacity = Math.min(1, rest / 2.4).toFixed(2); this.schaum.style.transform = `translateY(${((1 - rest / STREICH.schaum) * 10).toFixed(1)}%)`; }      // er rutscht langsam hinunter und löst sich am Ende auf
    this.schwips = an && s?.schwips > t ? Math.min(1, (s.schwips - t) / 3) : 0; this.zwick = an && s?.zwick > t; this.welt.schwank = this.schwips; if (this.zwick) this.welt.wackel = Math.max(this.welt.wackel, 0.4);
    if (!an) return;
    for (const id in z.sp) {
      const p = z.sp[id]; if (!(p.schwips > t) || !p.da) { delete this.hicks[id]; continue; } const wann = (this.hicks[id] ??= t + 0.8 + Math.random() * 1.5); if (t < wann) continue;
      this.hicks[id] = t + 2.4 + Math.random() * 2.4; this.ui.blase('s:' + id, 'Hicks!', 0.9); this.ton.klang('hicks', id === s?.id ? 0.8 : 0.55, p.raum !== ich.raum ? p.raum : null); const f = this.welt.figuren.get(id); if (f) f.hopsBis = this.welt.zeit + 0.12;
    }
  }
  /** Zurück im Titel: nichts davon bleibt hängen */
  aus() { if (this.schaumAn) { this.schaumAn = false; this.schaum.hidden = true; } this.schwips = 0; this.zwick = false; this.welt.schwank = 0; this.hicks = {}; }
  /** Wohin die eigene Figur wirklich läuft: Mit Schwips zieht es einen im Bogen zur Seite, mit dem Hummer am Hintern im Zickzack */
  lenken(x, z) {
    if (this.welt.brenner.rennt) return this.welt.brenner.lenken(x, z);      // wem die Mütze brennt
    const s = this.schwips, w = s * (Math.sin(this.t * 0.9) * 0.42 + Math.sin(this.t * 2.3) * 0.16) + (this.zwick ? Math.sin(this.t * 9) * 0.8 : 0); if (!w && !s) return [x, z]; const c = Math.cos(w), si = Math.sin(w);
    let nx = x * c - z * si, nz = x * si + z * c; if (s && Math.hypot(x, z) < 0.1) { nx += Math.sin(this.t * 1.3) * 0.2 * s; nz += Math.cos(this.t * 1.7) * 0.14 * s; }      // und stehen bleiben geht auch nicht ganz
    return [nx, nz];
  }
  /** Mit dem Hummer am Hintern rennt man */
  get tempo() { return this.welt.brenner.rennt ? this.welt.brenner.tempo : this.zwick ? 1.4 : 1; }
}
