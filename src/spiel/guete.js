// Läuft es nicht flüssig, wird das Bild etwas gröber statt ruckelig. Reine Rechnung ohne Browser, damit man sie prüfen kann (test/guete.test.mjs).
// Reihenfolge: erst weniger Bildpunkte bis zur einfachen Dichte, dann die Räume ohne Relief, Dunst und einzelne Blätter (schlicht), erst zuletzt noch gröber.
const LANGSAM = 0.024, FLOTT = 0.0172, WENIGSTENS = 0.7, FENSTER = 90;

export class Guete {
  /** dichte: Bildpunkte je Punkt des Bildschirms. ohneKarte: Das Bild rechnet der Prozessor (keine Grafikkarte): dann gleich leicht anfangen */
  constructor(dichte = 1, ohneKarte = false) {
    this.hoechstens = Math.min(dichte || 1, 2); this.wert = ohneKarte ? Math.min(WENIGSTENS, this.hoechstens) : this.hoechstens; this.schlicht = ohneKarte;
    this.mittel = 1 / 60; this.n = 0; this.zaeh = 0; this.vorher = null; this.gebremst = false; this.stieg = false;
  }
  /** Nach jedem Bild. roh: Sekunden seit dem letzten. Liefert true, wenn sich an wert oder schlicht etwas geändert hat */
  bild(roh) {
    if (roh > 1.5) { this.zaeh = 0; return false; }      // Das Fenster war verdeckt oder der Computer schlief
    // Zehn sehr zähe Bilder nacheinander: nicht lange herantasten, sofort das Leichteste
    this.zaeh = roh > 0.08 ? this.zaeh + 1 : Math.max(0, this.zaeh - 2);
    if (this.zaeh >= 10 && !(this.schlicht && this.wert <= WENIGSTENS)) { this.zaeh = 0; this.schlicht = true; this.wert = Math.min(this.wert, WENIGSTENS); this.mittel = 0.02; this.vorher = null; return true; }
    if (roh >= 0.2) return false;
    this.mittel += (roh - this.mittel) * 0.04; if (++this.n % FENSTER) return false;
    if (this.mittel > LANGSAM) {
      // Stromsparmodus: Der Browser zeichnet mit Absicht nur 30 Bilder, egal wie leicht sie sind. Dann nützt gröber nichts: zurück zum schönen Bild
      if (this.vorher && Math.abs(this.mittel - this.vorher.mittel) < 0.0012 && Math.abs(this.mittel - 1 / 30) < 0.0016) { Object.assign(this, { wert: this.vorher.wert, schlicht: this.vorher.schlicht, vorher: null, gebremst: true }); return true; }
      if (this.gebremst && this.mittel < 0.036) return false;
      if (this.stieg) { this.hoechstens = Math.max(WENIGSTENS, this.wert / 1.15); this.stieg = false; }      // Eben erst feiner geworden und schon zu langsam: nicht noch einmal versuchen, sonst pumpt das Bild
      this.vorher ||= { wert: this.wert, schlicht: this.schlicht, mittel: this.mittel }; if (Math.abs(this.mittel - this.vorher.mittel) >= 0.0012) this.vorher.mittel = this.mittel;
      if (this.wert <= 1 && !this.schlicht) { this.schlicht = true; return true; }
      if (this.wert > WENIGSTENS) { this.wert = this.wert > 1 && !this.schlicht ? Math.max(1, this.wert * 0.82) : Math.max(WENIGSTENS, this.wert * 0.82); return true; }
      return false;
    }
    this.vorher = null; if (this.n % (FENSTER * 6) === 0) this.stieg = false;
    if (this.mittel < FLOTT && this.wert < this.hoechstens - 0.001 && this.n % (FENSTER * 6) === 0) { this.wert = Math.min(this.hoechstens, this.wert * 1.15); this.stieg = true; return true; }
    return false;
  }
}
