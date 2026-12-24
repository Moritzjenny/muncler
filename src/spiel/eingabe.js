// Tastatur, Maus und Finger. Links irgendwo aufs Bild tippen gibt einen Daumen-Stick; im Minispiel geht alles ans Minispiel.
// Ich-Sicht: Ein Klick ins Bild fängt die Maus ein, dann dreht sie den Blick (Escape gibt sie wieder frei). Mit dem Finger: rechts im Bild ziehen.
const $ = (id) => document.getElementById(id);
const RICHTUNG = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };

export class Eingabe {
  /** ruf: { taste(code, an), zeiger(art, x, y, e), rad(d), imMini(), ichSicht(), blick(dx, dy), maus(knopf, an), frei() } */
  constructor(leinwand, ruf) {
    this.tasten = new Set(); this.stick = null; this.schau = null; this.ruf = ruf; this.el = leinwand; this.selbst = false; const el = leinwand, ich = () => !!ruf.ichSicht?.(); const tippt = (e) => /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox';
    addEventListener('keydown', (e) => { if (tippt(e) || e.metaKey || e.ctrlKey || e.altKey) return; if (/^(Arrow|Space|Tab)/.test(e.code) && e.target.tagName !== 'BUTTON') e.preventDefault(); if (e.repeat) return; this.tasten.add(e.code); ruf.taste(e.code, true, e); });
    addEventListener('keyup', (e) => { if (!this.tasten.delete(e.code)) return; ruf.taste(e.code, false, e); }); addEventListener('blur', () => { for (const k of this.tasten) ruf.taste(k, false); this.tasten.clear(); this.stickWeg(); });
    el.addEventListener('contextmenu', (e) => e.preventDefault()); for (const a of ['gesturestart', 'dblclick']) document.addEventListener(a, (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => { document.activeElement?.blur?.(); if (ruf.imMini()) { el.setPointerCapture(e.pointerId); if (this.finger === undefined) { this.finger = e.pointerId; ruf.zeiger('runter', e.clientX, e.clientY, e); } return; } if (e.pointerType === 'mouse') { if (ich()) { if (!this.gesperrt) this.sperren(); else { this.knopf = e.button; ruf.maus?.(e.button, true); } return; } ruf.zeiger('runter', e.clientX, e.clientY, e); return; } if (!this.stick && e.clientX < innerWidth * 0.55) { el.setPointerCapture(e.pointerId); this.stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, z: 0 }; this.stickZeigen(); } else if (!this.schau && ich()) { el.setPointerCapture(e.pointerId); this.schau = { id: e.pointerId, x: e.clientX, y: e.clientY }; } });
    el.addEventListener('pointermove', (e) => { if (ruf.imMini()) { if (e.pointerType === 'mouse' || this.finger === e.pointerId) { for (const q of e.getCoalescedEvents?.().slice(-1) || [e]) ruf.zeiger('bewegt', q.clientX, q.clientY, e); } return; } if (this.stick?.id === e.pointerId) { const s = this.stick; let dx = e.clientX - s.x0, dy = e.clientY - s.y0; const l = Math.hypot(dx, dy), m = 46; if (l > m) { s.x0 += dx * (1 - m / l); s.y0 += dy * (1 - m / l); dx *= m / l; dy *= m / l; } s.x = dx / m; s.z = dy / m; this.stickZeigen(); } if (this.schau?.id === e.pointerId) { const s = this.schau; ruf.blick?.((e.clientX - s.x) * 2.4, (e.clientY - s.y) * 2.4); s.x = e.clientX; s.y = e.clientY; } });
    const hoch = (e) => { if (this.finger === e.pointerId) { this.finger = undefined; ruf.zeiger('hoch', e.clientX, e.clientY, e); } if (this.stick?.id === e.pointerId) this.stickWeg(); if (this.schau?.id === e.pointerId) this.schau = null; if (e.pointerType === 'mouse' && this.knopf !== undefined) { ruf.maus?.(this.knopf, false); this.knopf = undefined; } }; el.addEventListener('pointerup', hoch); el.addEventListener('pointercancel', hoch);
    // Eingefangene Maus: Jede Bewegung dreht den Blick. Verliert man sie, ohne dass das Spiel sie freigegeben hat, war es Escape
    // Beim Einfangen setzen manche Browser den Zeiger in die Mitte und melden das als Bewegung (Linux: ein einziger Ruck über das halbe Bild, der Blick sprang um 37 Grad). Darum zählt die erste Meldung danach nur, wenn sie klein ist. eben gilt schon ab der Anfrage (sperren): Dauert ein Bild lange, kommt der Ruck noch vor pointerlockchange
    document.addEventListener('mousemove', (e) => { if (!this.gesperrt) return; const x = e.movementX || 0, y = e.movementY || 0, ruck = this.eben && Math.hypot(x, y) > 60; this.eben = false; if (!ruck && !ruf.imMini()) ruf.blick?.(Math.max(-250, Math.min(250, x)), Math.max(-250, Math.min(250, y))); });
    document.addEventListener('pointerlockchange', () => { this.eben = this.gesperrt; if (this.gesperrt) return; if (this.knopf !== undefined) { ruf.maus?.(this.knopf, false); this.knopf = undefined; } const selbst = this.selbst; this.selbst = false; if (!selbst) ruf.frei?.(); });
    el.addEventListener('wheel', (e) => { e.preventDefault(); ruf.rad(e.deltaY * (e.deltaMode ? 30 : 1)); }, { passive: false });
  }
  stickZeigen() { const s = this.stick, e = $('stick'); e.classList.add('da'); e.style.left = s.x0 + 'px'; e.style.top = s.y0 + 'px'; e.firstElementChild.style.transform = `translate(${s.x * 40}px, ${s.z * 40}px)`; }
  stickWeg() { this.stick = null; const e = $('stick'); if (!e) return; e.classList.remove('da'); e.style.left = e.style.top = ''; e.firstElementChild.style.transform = ''; }
  get gesperrt() { return document.pointerLockElement === this.el; }
  /** Maus einfangen. Ohne Klick davor lehnt der Browser das manchmal ab: Dann bleibt es beim Klick ins Bild */
  sperren() { if (this.gesperrt || !this.el.requestPointerLock) return; this.eben = true; try { this.el.requestPointerLock()?.catch?.(() => {}); } catch { /* dann eben mit Klick */ } }
  entsperren() { if (!this.gesperrt) return; this.selbst = true; document.exitPointerLock(); }
  /** Ich-Sicht: Pfeil links und rechts drehen den Blick, statt seitwärts zu laufen (−1 bis 1) */
  drehung() { return (this.tasten.has('ArrowRight') ? 1 : 0) - (this.tasten.has('ArrowLeft') ? 1 : 0); }
  /** Gewünschte Laufrichtung, Länge 0 bis 1. ich: in der Ich-Sicht (x: nach rechts, z: zurück) */
  richtung(ich = false) {
    let x = 0, z = 0; for (const k of this.tasten) if (RICHTUNG[k] && !(ich && (k === 'ArrowLeft' || k === 'ArrowRight'))) { x += RICHTUNG[k][0]; z += RICHTUNG[k][1]; } if (this.stick) { const l = Math.hypot(this.stick.x, this.stick.z); if (l > 0.16) { const v = Math.min(1, (l - 0.1) / 0.62); x = (this.stick.x / l) * v; z = (this.stick.z / l) * v; } }
    const l = Math.hypot(x, z); return l > 1 ? { x: x / l, z: z / l, l: 1 } : { x, z, l };
  }
}
