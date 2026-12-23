// Das Licht des Raums, in dem man gerade steht, für alles, was nicht gebacken ist: Köche, Gäste, Pfannen, Teller, die eigenen Hände.
// raum/backen.mjs misst es und legt es in die Raumdatei: die Sonne mit ihren Fenstern (scharfe Flecken, die auch über Köche wandern) und ein Raster von
// Lichtproben (wie hell und wie farbig ist es dort, und aus welcher Richtung?). Beim Herd ist ein Koch darum wärmer beleuchtet als am Fenster, ohne dass eine einzige Lampe
// mehr gerechnet wird: Jeder Eckpunkt liest seine Probe aus einem winzigen 3D-Bild.
import { Data3DTexture, DataUtils, HalfFloatType, LinearFilter, Material, Matrix4, RGBAFormat, Vector3, Vector4 } from 'three';

const vier = () => Array.from({ length: 4 }, () => new Vector4());
/** Von allen Werkstoffen gemeinsam benutzt: einmal ändern, überall wirksam */
export const LICHT = {
  zeit: { value: 0 }, dunkel: { value: 0 }, luft: { value: 1 },      // luft: wie stark man Strahlen, Lichtkegel und Staub sieht (dunst.js)
  duester: { value: 0 }, lampen: { value: Array.from({ length: 10 }, () => new Vector4()) },      // Stromausfall und Tunnel: wie dunkel es ist, und wo noch Kerzen und Lampen brennen (x, y, z, Kraft)
  sonneZur: { value: new Vector3(0, 1, 0) }, sonneFarbe: { value: new Vector3() }, fenster: { value: vier() }, fensterArt: { value: vier() }, fensterZahl: { value: 0 },
  sonden: { value: null }, sondenVon: { value: new Vector3() }, sondenBis: { value: new Vector3(1, 1, 1) }, sondenZahl: { value: new Vector3(2, 2, 2) }, sondenMittel: { value: 1 }, sondenKraft: { value: 0 }, sondenHell: { value: 1 }, zumRaum: { value: new Matrix4() },
};
const SONNE = ['sonneZur', 'sonneFarbe', 'fenster', 'fensterArt', 'fensterZahl'], SONDEN = ['sonden', 'sondenVon', 'sondenBis', 'sondenZahl', 'sondenMittel', 'sondenKraft', 'sondenHell', 'zumRaum', 'duester', 'lampen'];
const nimm = (l) => Object.fromEntries(l.map((k) => [k, LICHT[k]]));
/** Die Angaben zur Sonne als Uniforms, dazu die Uhr (für dunst.js) */
export const sonnenUniforms = () => nimm([...SONNE, 'zeit', 'dunkel', 'luft']);
/** Was die gebackenen Räume selbst davon brauchen (raum.js) */
export const raumUniforms = () => nimm([...SONNE, 'zeit', 'sonden', 'sondenVon', 'sondenBis', 'sondenZahl', 'sondenMittel']);

export const SONNE_GLSL = `
uniform vec3 sonneZur; uniform vec3 sonneFarbe; uniform vec4 fenster[4]; uniform vec4 fensterArt[4]; uniform float fensterZahl;
/** Wie viel Sonne an einem Ort ankommt: 1 mitten im Fleck, 0 daneben. Rahmen und Sprossen werfen Schatten; je weiter das Fenster weg ist, desto weicher */
float sonnenfleck(vec3 p) {
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    if (float(i) >= fensterZahl) break; vec4 f = fenster[i], a = fensterArt[i]; bool x = a.x < 0.5;
    float t = (a.y - (x ? p.x : p.z)) / (x ? sonneZur.x : sonneZur.z); if (t < 0.0) continue;
    vec3 h = p + sonneZur * t; float u = x ? h.z : h.x, w = 0.004 + 0.009 * t; if (u < f.x - w || u > f.y + w || h.y < f.z - w || h.y > f.w + w) continue;
    vec2 k = smoothstep(vec2(-w), vec2(w), vec2(min(u - f.x, f.y - u), min(h.y - f.z, f.w - h.y)));
    vec2 z = (0.5 - abs(fract(vec2((u - f.x) / (f.y - f.x), (h.y - f.z) / (f.w - f.z)) * a.zw) - 0.5)) * vec2(f.y - f.x, f.w - f.z) / a.zw;
    k *= mix(vec2(1.0), smoothstep(vec2(0.032 - w), vec2(0.032 + w), z), step(1.5, a.zw));
    s += k.x * k.y;
  }
  return min(1.0, s);
}`;

const VS_KOPF = `
uniform highp sampler3D sonden; uniform vec3 sondenVon; uniform vec3 sondenBis; uniform vec3 sondenZahl; uniform float sondenMittel; uniform float sondenKraft; uniform mat4 zumRaum; uniform float duester; uniform vec4 lampen[10];
varying vec4 vRaumort; varying vec4 vProbeR; varying vec4 vProbeG; varying vec4 vProbeB; varying vec3 vKerzen;
/** Hell ist es nur bei den Kerzen, wie im Raum selbst (raum.js). Lose Dinge bleiben überall knapp zu erkennen: Man muss sie finden können */
void kerzenlicht(vec3 p) {
  vKerzen = vec3(1.0); if (duester <= 0.0) return; float l = 0.0; for (int i = 0; i < 10; i++) { vec3 d = p - lampen[i].xyz; l += lampen[i].w / (0.5 + dot(d, d)); }
  vKerzen = mix(vec3(1.0), max(vec3(0.115, 0.11, 0.155) + vec3(1.12, 0.78, 0.46) * min(l, 1.2), vec3(0.25, 0.21, 0.21)), duester);
}
void raumprobe(vec3 p) {
  vRaumort = vec4(p, 0.0); vProbeR = vProbeG = vProbeB = vec4(1.0, 0.0, 0.0, 0.0); if (sondenKraft <= 0.0) return;
  vRaumort.w = sondenKraft * (1.0 - smoothstep(0.6, 1.8, length(max(vec3(0.0), max(sondenVon - p, p - sondenBis)))));      // draussen vor dem Fenster gilt das Licht des Raums nicht mehr
  vec3 u = clamp((p - sondenVon) / (sondenBis - sondenVon), 0.0, 1.0) * (sondenZahl - 1.0) + 0.5, g = sondenZahl * vec3(1.0, 3.0, 1.0), h = vec3(0.0, sondenZahl.y, 0.0);
  vec4 r = texture(sonden, u / g), q = texture(sonden, (u + h) / g), b = texture(sonden, (u + 2.0 * h) / g);
  float l = dot(vec3(r.x, q.x, b.x), vec3(0.3, 0.55, 0.15)) / sondenMittel, k = pow(clamp(l, 0.3, 3.5), 0.62) / (max(l, 0.02) * sondenMittel);      // so hell wie der Raum im Mittel: 1. Unterschiede etwas gedämpft: Auch in der dunkelsten Ecke muss man sehen, wer dort steht
  vProbeR = r * k; vProbeG = q * k; vProbeB = b * k;
}`;
const VS_MITTE = `#include <project_vertex>
  { vec4 rw = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    rw = instanceMatrix * rw;
  #endif
  vec3 ro = (zumRaum * (modelMatrix * rw)).xyz; raumprobe(ro); kerzenlicht(ro); }`;
const FS_KOPF = `${SONNE_GLSL}
uniform float sondenHell; uniform mat4 zumRaum; varying vec4 vRaumort; varying vec4 vProbeR; varying vec4 vProbeG; varying vec4 vProbeB; varying vec3 vKerzen;
vec3 raumlichtAus(vec3 n) { return max(vec3(dot(vProbeR, vec4(1.0, n)), dot(vProbeG, vec4(1.0, n)), dot(vProbeB, vec4(1.0, n))), vec3(0.0)); }
vec3 raumfarbe() { return clamp(vec3(vProbeR.x, vProbeG.x, vProbeB.x), 0.35, 1.8); }`;
const FS_LICHT = `#include <lights_fragment_begin>
#if defined( RE_IndirectDiffuse )
  { vec3 nR = normalize(mat3(zumRaum) * (vec4(geometryNormal, 0.0) * viewMatrix).xyz); float da = vRaumort.w;
    irradiance = mix(irradiance, raumlichtAus(nR) * sondenHell, da);
    float hier = mix(1.0, clamp(dot(vec3(vProbeR.x, vProbeG.x, vProbeB.x), vec3(0.3, 0.55, 0.15)), 0.5, 1.4), da); reflectedLight.directDiffuse *= hier; reflectedLight.directSpecular *= hier;
    // Fällt hier die Sonne durchs Fenster? Das ist die teuerste Frage von allen: nur stellen, wo die Antwort zählt, also im Raum und auf Seiten, die zur Sonne schauen. Die Landschaft vor dem Speisewagen kostete sonst die halbe Bildzeit
    // (Metall wirft kein mattes Licht zurück, es spiegelt nur: diffuseContribution. Mit diffuseColor sah Silber in der Sonne aus wie Porzellan)
    #ifdef STANDARD
      vec3 matt = material.diffuseContribution;
    #else
      vec3 matt = material.diffuseColor;
    #endif
    float zur = dot(nR, sonneZur); if (fensterZahl > 0.0 && da > 0.0 && zur > 0.0) reflectedLight.directDiffuse += BRDF_Lambert(matt) * sonneFarbe * (2.2 * zur * sonnenfleck(vRaumort.xyz)); }
#endif`;
const FS_SPIEGEL = `#include <lights_fragment_maps>
#if defined( RE_IndirectSpecular )
  { vec3 rf = mix(vec3(1.0), raumfarbe(), vRaumort.w); radiance *= rf; iblIrradiance *= rf; }
#endif`;

/** Schliesst einen Werkstoff ans Licht des Raums an. Alle neuen Werkstoffe bekommen das von selbst; wer ein eigenes onBeforeCompile hat, ruft es dort zuletzt auf */
export function raumlicht(s) {
  Object.assign(s.uniforms, nimm(SONNE), nimm(SONDEN));
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>${VS_KOPF}`).replace('#include <project_vertex>', VS_MITTE);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>${FS_KOPF}`).replace('#include <lights_fragment_begin>', FS_LICHT).replace('#include <lights_fragment_maps>', FS_SPIEGEL);
  // Metall aus der Spiegelkugel kennt keine Lampen: Es wird so hell und so warm wie der Ort, an dem es steht
  const kugel = s.fragmentShader.includes('uniform sampler2D matcap');
  s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', (kugel ? 'outgoingLight *= mix(vec3(1.0), raumfarbe(), vRaumort.w * 0.8) * vKerzen;' : 'outgoingLight = totalEmissiveRadiance + (outgoingLight - totalEmissiveRadiance) * vKerzen;') + '\n#include <opaque_fragment>');
}
const beleuchtet = (m) => m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshStandardMaterial || m.isMeshMatcapMaterial;
Material.prototype.onBeforeCompile = function (s) { if (beleuchtet(this)) raumlicht(s); };
Material.prototype.customProgramCacheKey = function () { return Object.hasOwn(this, 'onBeforeCompile') ? this.onBeforeCompile.toString() : beleuchtet(this) ? 'raumlicht' : ''; };

const OHNE = new Map();
/** Für alles, was draussen vor dem Fenster steht (Landschaft, Reisecar, Riesenrad): derselbe Werkstoff, ohne nach dem Licht im Raum zu fragen. Vor dem Speisewagen spart das einen Fünftel der Bildzeit */
export function draussen(g) {
  g.traverse((o) => { const m = o.material; if (!m || Array.isArray(m) || !beleuchtet(m)) return; let d = OHNE.get(m); if (!d) { d = m.clone(); d.onBeforeCompile = () => {}; OHNE.set(m, d); } o.material = d; }); return g;
}

/** Der Raum, der gerade gezeigt wird: Seine Lichtdaten gelten ab jetzt für alles, was sich darin bewegt. schein kommt aus raumAusDatei */
export function scheinAn(schein) {
  const so = schein?.sonne, n = so ? Math.min(4, so.fenster.length) : 0; LICHT.fensterZahl.value = n; if (so) LICHT.sonneZur.value.fromArray(so.zur);
  for (let i = 0; i < n; i++) { const f = so.fenster[i]; LICHT.fenster.value[i].set(f.von, f.bis, f.y[0], f.y[1]); LICHT.fensterArt.value[i].set(f.achse === 'x' ? 0 : 1, f.bei, f.felder[0], f.felder[1]); }
  const p = schein?.sonden; if (p) { LICHT.sonden.value = p.bild ||= sondenbild(p); LICHT.sondenVon.value.fromArray(p.von); LICHT.sondenBis.value.fromArray(p.bis); LICHT.sondenZahl.value.fromArray(p.n); LICHT.sondenMittel.value = Math.max(0.02, 0.3 * p.mittel[0] + 0.55 * p.mittel[1] + 0.15 * p.mittel[2]); }
  LICHT.sonden.value ||= sondenbild({ n: [2, 2, 2], werte: new Int16Array(96) }); return !!p;
}
/** Zwölf Zahlen je Probe (Grundhelligkeit und Richtung für Rot, Grün, Blau) werden ein 3D-Bild: Die drei Farben liegen übereinander */
function sondenbild({ n: [nx, ny, nz], werte }) {
  const d = new Uint16Array(nx * ny * 3 * nz * 4);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) for (let k = 0; k < 3; k++) for (let e = 0; e < 4; e++) d[(x + nx * (y + k * ny + 3 * ny * z)) * 4 + e] = DataUtils.toHalfFloat(werte[(x + nx * (y + ny * z)) * 12 + k * 4 + e] / 4096);
  const t = new Data3DTexture(d, nx, ny * 3, nz); t.format = RGBAFormat; t.type = HalfFloatType; t.minFilter = t.magFilter = LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
