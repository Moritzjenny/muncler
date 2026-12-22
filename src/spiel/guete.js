// Läuft es nicht flüssig, wird das Bild etwas gröber statt ruckelig. Reine Rechnung ohne Browser, damit man sie prüfen kann (test/guete.test.mjs).
// Reihenfolge: erst weniger Bildpunkte bis zur einfachen Dichte, dann die Räume ohne Relief, Dunst und einzelne Blätter (schlicht), erst zuletzt noch gröber.
const LANGSAM = 0.024, FLOTT = 0.0172, WENIGSTENS = 0.7, FENSTER = 90;

export class Guete {
  /** dichte: Bildpunkte je Punkt des Bildschirms. ohneKarte: Das Bild rechnet der Prozessor (keine Grafikkarte): dann gleich leicht anfangen */
  constructor(dichte = 1, ohneKarte = false) {
    this.hoechstens = this.fein = Math.min(dichte || 1, 2); this.wert = ohneKarte ? Math.min(WENIGSTENS, this.hoechstens) : this.hoechstens; this.schlicht = ohneKarte;
    this.mittel = 1 / 60; this.n = 0; this.zaeh = 0; this.vorher = null; this.gebremst = false; this.stieg = false; this.l = []; this.holprig = 0; this.versuch = null; this.ruhe = 0; this.pause = 100; this.seit = 0;
  }
  /** Nach jedem Bild. roh: Sekunden seit dem letzten. Liefert true, wenn sich an wert oder schlicht etwas geändert hat */
  bild(roh) { const { wert, schlicht } = this, ja = this.pruefen(roh); if (wert !== this.wert || schlicht !== this.schlicht) this.seit = this.n; return ja; }
  pruefen(roh) {
    if (roh > 1.5) { this.zaeh = 0; return false; }      // Das Fenster war verdeckt oder der Computer schlief
    // Zehn sehr zähe Bilder nacheinander: nicht lange herantasten, sofort das Leichteste
    this.zaeh = roh > 0.08 ? this.zaeh + 1 : Math.max(0, this.zaeh - 2);
    if (this.zaeh >= 10 && !(this.schlicht && this.wert <= WENIGSTENS)) { this.zaeh = 0; this.schlicht = true; this.wert = Math.min(this.wert, WENIGSTENS); this.mittel = 0.02; this.vorher = null; return true; }
    if (roh >= 0.2) return false;
    this.mittel += (roh - this.mittel) * 0.04; this.l.push(roh); if (++this.n % FENSTER) return false;
    // So schnell zeichnet dieser Browser höchstens. Mancher Bildschirm zeigt nur 50 Bilder, und Safari nimmt an einem mit 100 jedes zweite: Dort sind 60 nie zu erreichen, und das Bild bliebe nach einer zähen Minute für immer grob
    const flink = this.l.sort((a, b) => a - b)[Math.floor(this.l.length * 0.2)], takt = Math.min(0.0205, flink), aus = this.l.filter((x) => x > flink * 1.5).length / this.l.length; this.l = []; this.holprig = aus > 0.08 ? this.holprig + 1 : 0;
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
    this.vorher = null;
    // Fällt dauernd eines von zwölf Bildern aus, sind es zwar viele, aber beim Umschauen ruckelt es: Die Grafikkarte wird nur knapp nicht fertig. Das trifft vor allem schnelle Bildschirme (100 Hertz: 10 ms je Bild).
    // Ein Hauch weniger Schärfe hilft meistens. Mehr aber nicht: Lieber ab und zu ein Ausfall als ein verschwommenes Bild. Und hilft es nicht, lag es an etwas anderem (der Computer ist sonst beschäftigt): zurück, und eine Weile Ruhe
    if (this.holprig > 1 && this.n >= this.ruhe) {
      const sanft = this.fein > 1 ? Math.max(1, this.fein * 0.75) : this.fein * 0.85; this.holprig = 0;
      if (this.wert > sanft + 0.001) { if (this.stieg) { this.hoechstens = this.wert / 1.15; this.stieg = false; } this.versuch ||= { wert: this.wert, aus }; this.wert = Math.max(sanft, this.wert * 0.9); return true; }
      if (this.versuch && aus > this.versuch.aus * 0.6) { this.wert = this.versuch.wert; this.versuch = null; this.ruhe = this.n + this.pause * FENSTER; this.pause *= 3; return true; }
      return false;
    }
    if (this.n - this.seit < FENSTER * 6) return false; this.stieg = false;      // erst abwarten, wie es so läuft
    if (aus < 0.02 && this.mittel < Math.max(FLOTT, takt * 1.05) && this.wert < this.hoechstens - 0.001) { this.wert = Math.min(this.hoechstens, this.wert * 1.15); this.stieg = true; this.versuch = null; return true; }
    return false;
  }
}
