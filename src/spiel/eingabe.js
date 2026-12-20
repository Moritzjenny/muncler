// Tastatur, Maus und Finger. Links irgendwo aufs Bild tippen gibt einen Daumen-Stick; im Minispiel geht alles ans Minispiel.
const $ = (id) => document.getElementById(id);
const RICHTUNG = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };

export class Eingabe {
  /** ruf: { taste(code, an), zeiger(art, x, y, e), rad(d), imMini() } */
  constructor(leinwand, ruf) {
    this.tasten = new Set(); this.stick = null; this.ruf = ruf; const el = leinwand; const tippt = (e) => /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox';
    addEventListener('keydown', (e) => { if (tippt(e) || e.metaKey || e.ctrlKey || e.altKey) return; if (/^(Arrow|Space|Tab)/.test(e.code) && e.target.tagName !== 'BUTTON') e.preventDefault(); if (e.repeat) return; this.tasten.add(e.code); ruf.taste(e.code, true, e); });
    addEventListener('keyup', (e) => { if (!this.tasten.delete(e.code)) return; ruf.taste(e.code, false, e); }); addEventListener('blur', () => { for (const k of this.tasten) ruf.taste(k, false); this.tasten.clear(); this.stickWeg(); });
    el.addEventListener('contextmenu', (e) => e.preventDefault()); for (const a of ['gesturestart', 'dblclick']) document.addEventListener(a, (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => { document.activeElement?.blur?.(); if (ruf.imMini()) { el.setPointerCapture(e.pointerId); if (this.finger === undefined) { this.finger = e.pointerId; ruf.zeiger('runter', e.clientX, e.clientY, e); } return; } if (e.pointerType === 'mouse') { ruf.zeiger('runter', e.clientX, e.clientY, e); return; } if (!this.stick && e.clientX < innerWidth * 0.55) { el.setPointerCapture(e.pointerId); this.stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, z: 0 }; this.stickZeigen(); } });
    el.addEventListener('pointermove', (e) => { if (ruf.imMini()) { if (e.pointerType === 'mouse' || this.finger === e.pointerId) { for (const q of e.getCoalescedEvents?.().slice(-1) || [e]) ruf.zeiger('bewegt', q.clientX, q.clientY, e); } return; } if (this.stick?.id === e.pointerId) { const s = this.stick; let dx = e.clientX - s.x0, dy = e.clientY - s.y0; const l = Math.hypot(dx, dy), m = 46; if (l > m) { s.x0 += dx * (1 - m / l); s.y0 += dy * (1 - m / l); dx *= m / l; dy *= m / l; } s.x = dx / m; s.z = dy / m; this.stickZeigen(); } });
    const hoch = (e) => { if (this.finger === e.pointerId) { this.finger = undefined; ruf.zeiger('hoch', e.clientX, e.clientY, e); } if (this.stick?.id === e.pointerId) this.stickWeg(); }; el.addEventListener('pointerup', hoch); el.addEventListener('pointercancel', hoch);
    el.addEventListener('wheel', (e) => { e.preventDefault(); ruf.rad(e.deltaY * (e.deltaMode ? 30 : 1)); }, { passive: false });
  }
  stickZeigen() { const s = this.stick, e = $('stick'); e.classList.add('da'); e.style.left = s.x0 + 'px'; e.style.top = s.y0 + 'px'; e.firstElementChild.style.transform = `translate(${s.x * 40}px, ${s.z * 40}px)`; }
  stickWeg() { this.stick = null; const e = $('stick'); if (!e) return; e.classList.remove('da'); e.style.left = e.style.top = ''; e.firstElementChild.style.transform = ''; }
  /** Gewünschte Laufrichtung, Länge 0 bis 1 */
  richtung() {
    let x = 0, z = 0; for (const k of this.tasten) if (RICHTUNG[k]) { x += RICHTUNG[k][0]; z += RICHTUNG[k][1]; } if (this.stick) { const l = Math.hypot(this.stick.x, this.stick.z); if (l > 0.16) { const v = Math.min(1, (l - 0.1) / 0.62); x = (this.stick.x / l) * v; z = (this.stick.z / l) * v; } }
    const l = Math.hypot(x, z); return l > 1 ? { x: x / l, z: z / l, l: 1 } : { x, z, l };
  }
}
