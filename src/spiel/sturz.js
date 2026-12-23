// Wie jemand umfällt: jedes Mal anders. Die Regeln (feilschen.js: sturzart) sagen nur, welche Art dran ist, damit alle dasselbe sehen. Gespielt wird sie in der Stille davor, wenn sich sonst niemand rührt:
// Er kippt wie ein Baum, er saust davon wie ein Ballon, dem die Luft ausgeht, er kreiselt wie eine Münze, er landet mit der Nase im Essen, er greift sich an die Stirn oder er hängt vor Schreck in der Luft. Danach kippt er von dort aus nach hinten
// wie immer (figuren.js: kipp). Während der Stille steht die Figur still (schritt mit dt 0). Darum wird hier alles fest gesetzt und nichts dazugezählt.
import { Euler, Quaternion, Vector3 } from 'three';

const PI = Math.PI, UNTEN = new Vector3(0, -1, 0), v = new Vector3(), q = new Quaternion(), eu = new Euler();
const eng = (x) => Math.max(0, Math.min(1, x)), weich = (von, bis, x) => { const u = eng((x - von) / (bis - von)); return u * u * (3 - 2 * u); }, misch = (a, b, u) => a + (b - a) * u;
/** So hoch hängt er in der Luft (Meter), und so lange fällt er von dort herunter (Sekunden) */
const HOCH = 0.5, FALL = 0.28;
/** Dem Ballon ist die Luft ausgegangen: So flach ist er, wenn er landet, und so flach liegt er dann da (breit, hoch, dick) */
const LEER = [1.22, 1, 0.34], FLACH = [1.28, 1.06, 0.2];

/** Ein Arm geht von dort, wo er eben noch nach dem Teller griff, in eine neue Haltung. an: 0 bis 1 */
function arm(f, s, i, x, z, an) { q.setFromEuler(eu.set(x, 0, (i ? 1 : -1) * z)); f.arme[i].quaternion.slerpQuaternions(s.arme[i], q, an); f.arme[i].scale.y = misch(s.lang[i], 1, an); }
/** Ein Arm zeigt auf einen Punkt am Rumpf, so lang, wie es eben braucht */
function zeigt(f, s, i, x, y, z, an) { v.set(x, y, z).sub(f.arme[i].position); const l = v.length(); q.setFromUnitVectors(UNTEN, v.multiplyScalar(1 / l)); f.arme[i].quaternion.slerpQuaternions(s.arme[i], q, an); f.arme[i].scale.y = misch(s.lang[i], Math.max(1, l / s.arm), an); }
const steif = (f, s, u) => { const an = weich(0, 0.16, u); for (let i = 0; i < 2; i++) { arm(f, s, i, 0, 0.1, an); if (!s.sitzt) f.beine[i].rotation.x = 0; } };
const STIRN = [0.1, 0.88, 0.24], anStirn = (f, s, an) => zeigt(f, s, 1, ...STIRN, an);

/** ton: was man dabei hört (name, lautstärke, Dauer). tu(f, s, u, t): u läuft in der Stille von 0 bis 1, t ist die Uhr des Bilds */
export const STURZ = {
  // Steif wie ein Brett: Bis zuletzt rührt sich gar nichts
  brett: { tu() {} },
  // Ein gefällter Baum: erst kaum, dann immer schneller, und es knarrt
  baum: { ton: ['knarr', 0.8], tu(f, s, u) { steif(f, s, u); f.alles.rotation.x = -0.62 * u ** 2.6; f.kopf.rotation.set(0.1 * u, 0, 0); f.pupillen.position.set(0, 0, 0); f.glanz.position.set(0, 0, 0); } },
  // Eine Münze, die ausläuft: Er kreiselt auf den Absätzen, immer weiter, und zuletzt zeigt er nach hinten
  kreisel: { ton: ['kreisel', 0.8], tu(f, s, u) { steif(f, s, u); const a = 0.3 * u ** 0.6, w = 2 * PI * Math.max(2, Math.round(s.dauer * 3)) * u ** 1.3; f.alles.rotation.set(-a * Math.cos(w), 0, a * Math.sin(w)); f.kopf.rotation.set(0, 0, 0); } },
  // Ein Ballon, den jemand loslässt: Er bläht sich auf, saust durch die Luft, überschlägt sich zweimal und wird immer dünner. Er fliegt hinter sich, vor ihm ist die Theke. Am Boden liegt er flach wie ein Teppich, bis ihn jemand weckt (platt)
  ballon: { ton: ['luftraus', 0.9], tu(f, s, u, t, welt) {
    const G = s.gross, prall = weich(0, 0.13, u), e = eng((u - 0.13) / 0.87), auf = weich(0, 0.2, e) * (1 - weich(0.72, 1, e)), w = 2 * PI * 1.6 * e, dreh = -(4 * PI + 1.25) * weich(0.02, 0.94, e), dick = 1 - weich(0, 0.92, e), mitte = 0.62 * G, landet = weich(0.86, 1, e); f.platt = 0;
    f.alles.scale.set(G * misch(LEER[0], 1 + 0.2 * prall, dick), G * misch(LEER[1], 1 - 0.04 * prall, dick), G * misch(LEER[2], 1 + 0.2 * prall, dick)); f.alles.rotation.set(dreh, 0, 0.45 * auf * Math.sin(w * 1.5) + (e ? 0 : Math.sin(t * 70) * 0.03 * prall)); s.kipp = -1.25 * weich(0.5, 1, e);
    const k = -Math.sin(s.kipp), y = s.y + mitte * (1 - Math.cos(dreh)) + 0.72 * auf + 0.1 * auf * Math.sin(w * 2.3), z = -mitte * Math.sin(dreh) - auf * (0.75 - 0.35 * Math.cos(w)); f.alles.position.set(0.62 * auf * Math.sin(w), misch(y, 0.3 * G * k, landet), misch(z, 0.55 * G * k, landet));
    for (let i = 0; i < 2; i++) { arm(f, s, i, -1.4 - Math.sin(t * 31 + i * 2) * 0.7 * dick, 1.1, prall); if (e) f.beine[i].rotation.x = Math.sin(t * 27 + i * PI) * 0.7 * dick; } f.kopf.rotation.set(0, 0, e ? Math.sin(t * 29 + 1) * 0.35 * dick : 0); if (e && e < 0.9) welt.duese(f, s, t);
  } },
  // Mit der Nase voran ins Essen. Dort bleibt er, steif, und erst dann kippt er
  nase: { tu(f, s, u, t, welt) { const e = u < 0.4 ? (u / 0.4) ** 3 : 1 - weich(0.84, 1, u); if (s.tief === undefined) { f.huefte.getWorldPosition(v); const r = 0.72 * s.gross, y = (s.teller?.y ?? 0.78) + 0.05 - v.y; s.tief = Math.min(1.5, Math.acos(Math.max(-0.4, Math.min(1, y / r))) - 0.34); } steif(f, s, u); f.rumpf.rotation.x = misch(s.rumpf, Math.max(0.3, s.tief), e); f.kopf.rotation.set(0.12 * e, 0, 0); if (u >= 0.4 && !s.platsch) { s.platsch = true; welt.platsch(f, s); } } },
  // Die Diva: Handrücken an die Stirn, Augen zu, und dahin
  diva: { ton: ['seufz', 0.9], tu(f, s, u) { const e = weich(0, 0.28, u); anStirn(f, s, e); arm(f, s, 0, 0.35, 1.15, e); f.rumpf.rotation.z = 0.2 * Math.sin(PI * u) * (s.sitzt ? 0.5 : 1); f.kopf.rotation.set(-0.34 * e, 0.3 * e, 0.24 * e); f.alles.rotation.x = -0.34 * u ** 3; if (u > 0.12) f.augen.scale.y = 0.13; } },
  // Vor Schreck in die Luft, und dort hängt er. Er strampelt, er merkt es, und dann fällt es auch der Schwerkraft auf
  rakete: { ton: ['boing', 0.9], tu(f, s, u, t) { const e = 1 - (1 - eng(u / 0.16)) ** 3, merkt = u > 0.8 ? 0 : 1; s.hoch = HOCH * e; f.alles.position.y = s.y + s.hoch + Math.sin(t * 19) * 0.025 * merkt; for (let i = 0; i < 2; i++) { arm(f, s, i, -2.6 + Math.sin(t * 23 + i * 2) * 0.45 * merkt, 0.5, weich(0, 0.12, u)); f.beine[i].rotation.x = -1.5 * Math.max(0, Math.sin(t * 24 + i * PI)) * merkt; } f.pupillen.position.set(0, merkt ? 0 : -0.008, 0); } },
};

/** Vor dem ersten Bild: wie er gerade dasteht. arm: so lang ist sein Arm von selbst, teller: wo der Teller steht */
export function ansetzen(wie, f, { ab, dauer, sitzt, arm: a, teller }) { return { wie, ab, dauer, sitzt, arm: a, teller, gross: f.d?.gross ?? 1, y: f.alles.position.y, rumpf: f.rumpf.rotation.x, arme: f.arme.map((o) => o.quaternion.clone()), lang: f.arme.map((o) => o.scale.y), hoch: 0 }; }
/** Ein Bild der Stille */
export function stuerzt(f, s, t, welt) { STURZ[s.wie].tu(f, s, eng((t - s.ab) / s.dauer), t, welt); if (s.wie !== 'ballon') s.kipp = f.alles.rotation.x; }
/** Er schlägt gleich auf: Von hier an kippt ihn die Feder in der Figur weiter, ohne Sprung. Die Figur hat dieses Bild schon gezeichnet, darum gilt, wie er im letzten stand */
export function losgelassen(f, s, t) { s.los = t; f.f.kipp.x = f.alles.rotation.x = s.kipp; const k = Math.abs(Math.sin(s.kipp)); f.alles.position.set(0, s.y + k * 0.3 * s.gross, k * 0.55 * s.gross); f.f.kipp.v = Math.min(f.f.kipp.v, s.wie === 'brett' ? 0 : -1.6); if (s.wie === 'ballon') f.platt = 1; }
/** Danach, nach jedem Bild der Figur: Wer in der Luft hing, fällt herunter. Der Diva bleibt die Hand an der Stirn, solange sie steif daliegt */
export function danach(f, s, t, steif) { const u = (t - s.los) / FALL; if (s.hoch && u < 1) f.alles.position.y += s.hoch * (1 - u * u); if (s.wie !== 'diva' || s.aus) return; if (steif) { anStirn(f, s, 1); f.augen.scale.y = 0.13; } else { s.aus = true; f.arme[1].scale.y = 1; } }
/** Wem die Luft ausgegangen ist, der liegt flach da. Steht er wieder auf, springt er in seine Form zurück. true: Er ist wieder ganz rund */
export function form(f, liegt, dt) {
  const G = f.d?.gross ?? 1, mass = (von, nach, e) => f.alles.scale.set(...von.map((x, i) => G * misch(x, nach[i], e))); f.platt = eng(f.platt); if (liegt) { const e = (f.flach = Math.min(1, (f.flach || 0) + dt / 0.25)); mass(LEER, FLACH, e); f.alles.position.y *= 1 - 0.72 * e; return false; }
  f.pump = (f.pump || 0) + dt; const u = f.pump / 0.55; if (u < 1) { mass(FLACH, [1, 1, 1], 1 - Math.exp(-5 * u) * Math.cos(u * 13)); return false; } f.alles.scale.setScalar(G); f.platt = f.flach = f.pump = undefined; return true;
}
