// Lädt einen fertig gebackenen Raum. Das Licht steckt schon in den Farben; die Grafikkarte zeichnet nur
// noch dazu, woraus eine Fläche ist: Fugen und Bretter (gerechnet, darum in jeder Nähe scharf), Maserung, Putz und Fäden samt Relief und Rauheit (Bilder, flaechen.js), und was sich darin spiegelt.
// Echtes Licht gibt es keines: Darum läuft das auch auf dem Handy flüssig.
import { BufferGeometry, BufferAttribute, Mesh, ShaderMaterial, Color, Vector2, Vector3, Vector4, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { LICHT, SONNE_GLSL, raumUniforms } from './licht.js';
import { bilderVon } from './edel/dinge.js';
import { MASSE, flaecheBilder, flaecheVon } from './flaechen.js';

/** Das «Muster» der Modelle aus Blender (Tische, Stühle, Lampen): Farbe, Relief und Glanz kommen aus dem Atlas ihrer Sammlung, gebacken ist nur das Licht */
const BILD = 63;

const RAUM_VS = `
attribute vec4 farbe; attribute vec4 richtung;
varying vec3 vN; varying vec3 vF; varying vec3 vP; varying float vM; varying float vS; varying vec4 vL;
#if TEIL == 3
attribute vec4 tangente; attribute vec4 ton; varying vec2 vUv; varying vec4 vT; varying vec3 vTon;
#endif
uniform highp sampler3D sonden; uniform vec3 sondenVon; uniform vec3 sondenBis; uniform vec3 sondenZahl; uniform vec3 himmelslicht;
invariant gl_Position;
void main() {
  vN = richtung.xyz; vS = max(0.0, richtung.w); vF = farbe.rgb; vM = floor(farbe.a * 255.0 + 0.5);
#if TEIL == 3
  vUv = uv; vT = tangente; vTon = pow(ton.rgb, vec3(2.2));
#endif
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = w.xyz;
  // Woher kommt hier das Licht? Die nächste Lichtprobe sagt es (licht.js). Danach richtet sich, welche Seite einer Fuge oder Faser hell ist. Draussen gilt der Himmel
#if FEIN
  { vec3 p = vP + richtung.xyz * 0.2, u = clamp((p - sondenVon) / (sondenBis - sondenVon), 0.0, 1.0) * (sondenZahl - 1.0) + 0.5; vL = texture(sonden, (u + vec3(0.0, sondenZahl.y, 0.0)) / (sondenZahl * vec3(1.0, 3.0, 1.0))); vL = mix(vec4(max(vL.x, 0.02), vL.yzw), vec4(1.0, himmelslicht * 0.7), smoothstep(0.6, 1.8, length(max(vec3(0.0), max(sondenVon - vP, vP - sondenBis))))); }
#endif
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const RAUM_FS = `
precision highp float;
varying vec3 vN; varying vec3 vF; varying vec3 vP; varying float vM; varying float vS; varying vec4 vL;
${SONNE_GLSL}
// MUSTER (bau.js) und SONNE (fällt je Sonne darauf? ordne) sind fest: raumStoff sagt, warum
uniform float zeit; uniform vec3 toenung; uniform float panik; uniform float vorne; uniform float mitte; uniform float dunkel; uniform vec4 lampen[10]; uniform vec3 grund;
uniform vec4 glanzOrt[4]; uniform vec3 glanzFarbe[4]; uniform vec3 himmelslicht;
#if TEIL == 3
varying vec2 vUv; varying vec4 vT; varying vec3 vTon; uniform sampler2D bildFarbe; uniform sampler2D bildRelief; uniform sampler2D bildStoff;
#endif
#if TEIL == 1
uniform sampler2D flaecheFarbe; uniform sampler2D flaecheRelief; uniform vec2 gross; uniform float steil;      // gross: So viele Meter misst das Bild
/** Helles läuft beim Backen weich aus (raum/backen.mjs). ohne macht das rückgängig, damit man mit dem Licht rechnen kann, mit macht es wieder so */
vec3 ohne(vec3 h) { return mix(h, 0.6 - 0.4 * log(max(1.0 - (h - 0.6) * 2.5, 0.03)), step(vec3(0.6), h)); }
vec3 mitAuslauf(vec3 h) { return mix(h, 0.6 + 0.4 * (1.0 - exp((0.6 - h) * 2.5)), step(vec3(0.6), h)); }
#endif
#if FEIN || TEIL == 3
uniform sampler2D spiegelbild; uniform float sondenMittel; uniform vec3 sondenVon; uniform vec3 sondenBis;
/** Was sich hier in Richtung r spiegelt: scharf in Poliertem, verschwommen in Mattem. Das Bild ist von der Mitte des Raums aus aufgenommen; wo der Strahl die Wände trifft, dort schaut man darin nach.
 *  So wandert die Spiegelung mit, wenn man an der Theke entlanggeht */
vec3 umher(vec3 r, float rau) {
  vec3 von = vec3(sondenVon.x - 0.25, 0.0, sondenVon.z - 0.25), bis = vec3(sondenBis.x + 0.25, 3.2, sondenBis.z + 0.25), p = clamp(vP, von + 0.05, bis - 0.05), k = max((von - p) / r, (bis - p) / r), d = p + r * min(min(k.x, k.y), k.z) - vec3((von.x + bis.x) * 0.5, 1.5, (von.z + bis.z) * 0.5);
  d = normalize(d); vec3 h = textureLod(spiegelbild, vec2(atan(d.z, d.x) * 0.1591549 + 0.5, acos(clamp(d.y, -1.0, 1.0)) * 0.3183099), rau * 5.2).rgb; h *= h * 4.0; return mix(vec3(dot(h, vec3(0.3, 0.55, 0.15))), h, 0.6);      // etwas entfärbt: Über einem Holzboden würde Gold sonst orange und Kupfer rot
}
#elif MUSTER == 25
uniform vec3 sondenVon; uniform vec3 sondenBis;
#endif
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
// Rauschen samt Steigung: x Wert, yz wie steil es in beide Richtungen ist. Daraus wird das Relief, ohne ein zweites Mal zu rechnen
vec3 rauschS(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), d = 6.0 * f * (1.0 - f);
  float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), e = hash(i + vec2(1, 1)), k = a - b - c + e;
  return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y, d * vec2(b - a + k * u.y, c - a + k * u.x));
}
float rausch(vec2 p) { return rauschS(p).x; }
float linie(float x, float b) { float d = abs(fract(x - 0.5) - 0.5), w = fwidth(x); return 1.0 - smoothstep(b, b + w * 1.5 + 0.0001, d) ; }
/** Holz: x die Helligkeit, yz das Relief der Fasern (p.x läuft mit der Faser) */
vec3 maser(vec2 p) { vec3 a = rauschS(p * vec2(2.0, 26.0)), b = rauschS(p * vec2(5.0, 90.0)); return vec3(a.x * 0.6 + b.x * 0.4, vec2(a.y * 0.02, a.z * 0.6 + b.z * 0.4)); }
/** Wie stark eine Kante bei x (in Kacheln, Brettern) abfällt: −1 … 1, mitten auf dem Stück 0 */
float fase(float x, float b) { float f = fract(x); return (1.0 - smoothstep(0.0, b, f)) - (1.0 - smoothstep(0.0, b, 1.0 - f)); }
/** Wie gut man etwas noch auflösen kann, das sich alle 1/x wiederholt: 1 nah, 0 fern. So flimmert in der Ferne nichts */
float nah(vec2 x) { vec2 w = fwidth(x); return 1.0 - smoothstep(0.18, 0.62, max(w.x, w.y)); }
void main() {
  const int m = MUSTER; vec3 c = vF; int art = int(vM + 0.5) / 64;
  vec3 V = normalize(vP - cameraPosition), N = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(N, V) > 0.0) N = -N;
  vec3 n = abs(N), T = n.x > 0.7 && n.y <= 0.7 ? vec3(0, 0, 1) : vec3(1, 0, 0), B = n.y > 0.7 ? vec3(0, 0, 1) : vec3(0, 1, 0);
  vec2 q = n.y > 0.7 ? vP.xz : (n.x > 0.7 ? vP.zy : vP.xy), g = vec2(0.0);      // g: Relief, wie steil die Fläche hier in T und B ansteigt
  float glanz = art == 1 ? 0.55 : art == 2 ? 1.0 : 0.0, scharf = art == 2 ? 26.0 : 70.0, flaum = 0.0, rau = 0.6;
#if TEIL == 1
  vec2 weg = vec2(0.0); bool quer = false;      // weg: So weit ist das Bild hier verschoben, damit kein Brett aussieht wie das nächste. quer: Die Faser läuft in q.y statt in q.x
  if (m == 1) { vec2 z = floor(q / 0.235); c *= 0.965 + 0.07 * hash(z); weg = floor(vec2(hash(z + 3.1), hash(z + 7.7)) * 4.0) * 0.235; }      // Kacheln: jede eine andere der sechzehn im Bild
  else if (m == 2 || m == 3) quer = m == 3;
  else if (m == 30) quer = n.y > 0.7;
  else if (m == 26 || m == 27 || m == 10 || m == 11) {   // Riemenboden: jede Diele aus einem anderen Stück Holz, die Stösse versetzt, eine Fase an jeder Kante. Draussen (11) schmaler, mit Spalten dazwischen
    quer = m == 27; vec2 k = (quer ? q.yx : q) / vec2(2.1, m == 11 ? 0.15 : 0.23); float r = floor(k.y); k.x += fract(r * 0.382) + 0.22 * hash(vec2(r, 3.0)); vec2 z = vec2(floor(k.x), r), d = vec2(nah(vec2(k.x * 90.0, 0.0)), nah(vec2(k.y * 10.0, 0.0)));
    weg = vec2(hash(z + 1.3), hash(z + 6.1)) * 2.4; float h = hash(z + 3.7); c *= mix(vec3(0.84, 0.83, 0.84), vec3(1.12, 1.11, 1.08), h) * (1.0 - (m == 11 ? 0.7 : 0.5) * max(linie(k.x, 0.0008), linie(k.y, m == 11 ? 0.02 : 0.007)));
    vec2 f = vec2(fase(k.x, 0.004) * d.x, fase(k.y, 0.035) * d.y) * 0.45 + vec2(0.0, (0.5 - fract(k.y)) * 0.05 + (hash(z + 8.8) - 0.5) * 0.03); g = quer ? f.yx : f;
  }
  else if (m == 28) {   // Tafelparkett: je drei Riemen längs, dann drei quer
    vec2 t = q / 0.45, z = floor(t); quer = mod(z.x + z.y, 2.0) > 0.5; vec2 k = (quer ? q.yx : q) / vec2(0.45, 0.15); vec2 y = floor(k); weg = vec2(hash(y + z * 3.1), hash(y + 6.1)) * 2.4; c *= (0.86 + 0.24 * hash(y + z * 1.7)) * (1.0 - 0.5 * max(linie(k.x, 0.003), linie(k.y, 0.009)));
    vec2 f = vec2(fase(k.x, 0.012), fase(k.y, 0.036)) * 0.4 * nah(k * vec2(30.0, 10.0)); g = quer ? f.yx : f;
  }
  else if (m == 29) { vec2 k = vec2(q.x, q.y - 0.2) / 0.8, z = floor(k); weg = vec2(hash(z + 1.3), hash(z + 6.1)) * 2.0; quer = hash(z + 3.3) > 0.5; c *= 1.0 - 0.45 * max(linie(k.x, 0.0014), linie(k.y, 0.0014)); g = vec2(fase(k.x, 0.006), fase(k.y, 0.006)) * 0.3 * nah(k * 60.0) + (vec2(hash(z + 4.4), hash(z + 9.4)) - 0.5) * 0.006; }      // Marmorplatten zu 80 cm: jede aus einem anderen Block, haarfein verfugt (raum/kueche.js)
  else if (m == 5) { vec3 w = rauschS(q * 1.7), e = rauschS(q * 4.3); c *= 0.9 + 0.13 * w.x + 0.07 * e.x; g = w.yz * 0.02 + e.yz * 0.03; flaum = 0.35; }      // Teppich: grosse Flecken, wo er in eine andere Richtung gestrichen ist
  else if (m == 6) flaum = 0.25;
  else if (m == 7) {   // Bretter: Fase an jeder Kante, jedes leicht verzogen
    float x = q.x / 0.16, b = floor(x), d = nah(vec2(x * 6.0, 0.0)); quer = true; weg = vec2(hash(vec2(b, 1.0)), hash(vec2(b, 7.0))) * 2.4; c *= (0.9 + 0.17 * hash(vec2(b, 2.0))) * (1.0 - 0.5 * linie(x, 0.02));
    g = vec2(fase(x, 0.09) * 0.6 * d + (hash(vec2(b, 5.0)) - 0.5) * 0.05, 0.0);
  }
  else if (m == 8) {   // Hackblock aus verleimten Leisten
    vec2 k = vec2(q.x / 0.17 + floor(q.y / 0.075) * 0.37, q.y / 0.075), z = floor(k); weg = vec2(hash(z), hash(z + 5.3)) * 2.4; c *= (0.88 + 0.22 * hash(z + 1.9)) * (1.0 - 0.3 * max(linie(k.x, 0.02), linie(k.y, 0.03)));
    g = vec2(fase(k.x, 0.03), fase(k.y, 0.06)) * 0.22 * nah(k * 5.0);
  }
  else if (m == 9) {   // Blockwand der Hütte: Auf allen vier Wänden liegen die Stämme waagrecht, jeder ist rund
    float reihe = q.y * (12.0 / 2.72), id = floor(reihe), f = fract(reihe); weg = vec2(hash(vec2(id, 1.7)), hash(vec2(id, 4.9))) * 2.4;
    c *= (0.92 + 0.13 * hash(vec2(id, 3.0))) * (1.0 - (0.12 * (1.0 - smoothstep(0.0, 0.067, min(f, 1.0 - f))) + 0.3 * linie(reihe, 0.006)) * (1.0 - smoothstep(0.075, 0.28, fwidth(reihe)))); g = vec2(0.0, (0.5 - f) * 0.95);
  }
  else if (m == 19) { float r = floor(q.y / 0.082), h = 0.13 * mod(r, 2.0); vec2 z = vec2(floor((q.x + h) / 0.26), r); weg = vec2(floor(hash(z) * 4.0) * 0.26, floor(hash(z + 2.7) * 4.0) * 0.164); }      // Backstein: Stein um Stein ein anderer. Verschoben wird um ganze Steine und um zwei Reihen, sonst passen die Fugen nicht
  else if (m == 20) { float r = floor(q.y / 0.125); weg = vec2(floor(hash(vec2(r, 3.0)) * 8.0) * 0.145, 0.0); vec2 z = vec2(floor((q.x + weg.x + 0.145 * fract(mod(r, 8.0) * 0.618)) / 0.145), r); c *= 0.9 + 0.2 * hash(z + 9.0); }      // Pflaster: jede Reihe um ganze Steine verschoben
#elif TEIL == 2
  if (m == 25) {  // Himmel: nach oben satter, mit weichen Wolken, die ganz langsam ziehen. Gerechnet in Winkeln von der Mitte des Raums aus, so läuft er ohne Knick rundum. Bei trübem Wetter sind auch die Wolken trüb
    vec2 d = vP.xz - (sondenVon.xz + sondenBis.xz) * 0.5; float hoch = (vP.y - 1.4) / max(length(d), 1.0), hell = dot(c, vec3(0.3, 0.6, 0.1));
    vec2 k = vec2(atan(d.x, -d.y) * 4.8 + zeit * 0.006, hoch * 10.5); float w = rausch(k) * 0.55 + rausch(k * 2.3 + 5.0) * 0.28 + rausch(k * 5.1 + 9.0) * 0.17; c *= mix(vec3(1.06, 1.03, 1.0), vec3(0.8, 0.92, 1.02), smoothstep(0.0, 0.42, hoch));
    c = mix(c, mix(c * 1.4 + 0.02, min(vec3(1.0), c * 0.35 + vec3(0.66, 0.65, 0.63)), smoothstep(0.42, 0.72, hell)), smoothstep(0.5, 0.74, w) * 0.85 * (1.0 - smoothstep(0.36, 0.56, hoch)));
  }
  else if (m == 12 || m == 13 || m == 14 || m == 23) {      // Krone, Tanne, Blüten: Das ist der dunkle Kern hinter den Blättern (laub.js)
    vec3 w = rauschS(q * 9.0), e = rauschS(q * 27.0); float d = nah(q * 20.0); c *= mix(m == 14 || m == 23 ? 0.74 : 0.6, 0.8, smoothstep(0.55, 0.75, c.b)) + 0.42 * w.x * mix(0.5, e.x, d) * (1.0 - 0.5 * smoothstep(0.55, 0.75, c.b));      // auf weissem Kern (Schnee) nur ein Hauch davon
    g = w.yz * 0.12 + e.yz * 0.1 * d;
  }
  else if (m == 15) {  // Rasen: Halme, grössere Flecken, da und dort etwas gelber
    vec3 w = rauschS(q * 1.7); vec2 z = q + w.yz * 0.05; float d = nah(q * 62.0), hoch = 0.0; vec2 k = vec2(0.0);      // drei Lagen kurzer Halme, jede in eine andere Richtung gekämmt; obenauf liegt, was am höchsten steht
    for (int i = 0; i < 3; i++) { float a = 0.5 + float(i) * 1.13; vec2 l = vec2(cos(a), sin(a)); vec3 h = rauschS(vec2(dot(z, l) * 21.0, dot(z, vec2(-l.y, l.x)) * 105.0) + float(i) * 17.0); if (h.x > hoch) { hoch = h.x; k = l * h.y * 0.2 + vec2(-l.y, l.x) * h.z; } }
    c *= 0.9 + 0.2 * w.x + 0.75 * d * (hoch - 0.68); c = mix(c, c * vec3(1.2, 1.06, 0.7), smoothstep(0.5, 0.95, rausch(q * 0.55 + 3.0)) * 0.4); g = k * 0.17 * d; flaum = 0.3;
  }
  else if (m == 16) {  // Schnee: sanfte Verwehungen, und einzelne Kristalle blitzen auf, wenn man daran vorbeigeht
    vec3 w = rauschS(q * 1.9), e = rauschS(q * 8.5), k = rauschS(q * 60.0); float d = nah(q * 40.0), dz = nah(q * 95.0); vec2 z = floor(q * 150.0); g = w.yz * 0.07 + e.yz * 0.03 + k.yz * 0.03 * d; c *= 0.965 + 0.045 * e.x + 0.02 * d * k.x;
    vec3 kr = normalize(vec3(hash(z + 1.7) - 0.5, 0.35 + hash(z + 4.1) * 0.5, hash(z + 9.2) - 0.5)); c += step(0.9, hash(z)) * pow(max(0.0, dot(kr, normalize(himmelslicht - V))), 90.0) * dz * 1.1;
  }
  else if (m == 17) {  // Wasser: kleine Wellen ziehen darüber, und auf ihren Kämmen blitzt der Himmel
    vec3 a = rauschS(q * vec2(0.8, 2.9) + vec2(zeit * 0.1, zeit * 0.3)), e = rauschS(q * vec2(2.2, 8.0) - vec2(zeit * 0.18, zeit * 0.42)); float d = nah(q * vec2(2.0, 8.0)); g = a.yz * 0.03 + e.yz * 0.03 * d;
    c *= 0.93 + 0.14 * a.x; c += (vec3(0.6) + c) * 0.13 * smoothstep(0.62, 0.95, a.x * 0.5 + e.x * 0.6) * d;
  }
  else if (art == 2) { vec2 k = q * vec2(7.0, 420.0); vec3 w = rauschS(k); float d = nah(vec2(0.0, k.y)); g = vec2(0.0, w.z * 0.05 * d); c *= 0.97 + 0.06 * mix(0.5, w.x, d); }      // gebürstetes Metall
  else if (art == 1) { g = rauschS(q * 9.0).yz * 0.008; }
#endif
#if TEIL == 1
  {   // Das Bild der Oberfläche, mit dem Mass der Verkleinerung von vor dem Verschieben: Sonst flimmert an jeder Brettkante ein Strich
    vec2 k = quer ? q.yx : q, dx = dFdx(k) / gross, dy = dFdy(k) / gross; k = (k + weg) / gross; vec3 f = textureGrad(flaecheFarbe, k, dx, dy).rgb * 1.9922;
    vec3 r = vec3(0.5, 0.5, 0.6); if (FEIN == 1 || m == 19) r = textureGrad(flaecheRelief, k, dx, dy).rgb; vec2 h = (r.xy * 1.9922 - 1.0) * steil; g += quer ? h.yx : h; rau = clamp(r.z * (art == 1 && r.z > 0.3 ? 0.7 : 1.0), 0.12, 1.0);
    if (art == 1 && (m == 2 || m == 3 || m == 7 || m == 30)) f = mix(vec3(1.0), f, 0.28);      // gestrichenes Holz (art: glanz): Die Maser schimmert nur noch durch
    if (m == 4 || m == 29) f = mix(1.0 + (1.0 - f) * 1.5, f, smoothstep(0.12, 0.3, dot(c * c, vec3(0.3, 0.55, 0.15))));      // in dunklem Marmor sind die Adern hell
    if (m == 19) { float moertel = smoothstep(0.84, 0.94, r.z); c = mix(c * sqrt(f), vec3(dot(c, vec3(0.45))) * vec3(1.35, 1.25, 1.1) * sqrt(f), moertel); }
    else c *= sqrt(f);      // in den Farben, wie man sie sieht; f gilt für das Licht
  }
#endif
  vec3 S = normalize(vN);
#if TEIL == 3
  {      // Modell aus Blender: Licht (gebacken) mal Farbe (Atlas), dazu spiegelt sich der Raum darin
    N = S; vec3 licht = vF * vF * 4.0; { float l = dot(licht, vec3(0.3, 0.55, 0.15)); licht *= (min(l, 0.8) + max(0.0, l - 0.8) * 0.45) / max(l, 0.001); }      // dicht an einer Lampe wird es hell, aber nicht weiss
    vec3 st = texture2D(bildStoff, vUv).rgb, farb = texture2D(bildFarbe, vUv).rgb * mix(vTon, vec3(1.0), st.b); float relief = 0.0, rau = max(st.g, 0.06), ecke = mix(1.0, st.r, 0.85);      // eingefärbt wird Lack, nie Metall
  #if FEIN
    vec3 t = texture2D(bildRelief, vUv).xyz * 2.0 - 1.0, T1 = normalize(vT.xyz - N * dot(vT.xyz, N)); S = normalize(T1 * t.x + cross(N, T1) * (vT.w * t.y) + N * max(t.z, 0.05));
    relief = 1.15 * dot(S - N, vL.yzw) / max(vL.x + dot(N, vL.yzw), 0.3 * vL.x);
  #endif
    vec3 R = reflect(V, S), schein = vec3(0.0), F0 = mix(vec3(0.045 * (1.0 - 0.85 * smoothstep(0.15, 0.6, rau))), farb, st.b); float kippe = 1.0 - max(0.0, dot(-V, S)), kante = kippe * kippe; kante = kante * kante * kippe;
    vec3 F = F0 + (max(vec3((1.0 - rau) * (1.0 - rau)), F0) - F0) * kante;      // Raues glänzt auch bei flachem Blick kaum
  #if FEIN
    float spitz = clamp(1.6 / (rau * rau * rau), 3.0, 700.0); for (int i = 0; i < 4; i++) { vec3 l = glanzOrt[i].xyz - vP; float d2 = dot(l, l); l *= inversesqrt(d2); float k = glanzOrt[i].w / (1.0 + 0.22 * d2); relief += dot(S - N, l) * k * 0.3; schein += glanzFarbe[i] * (k * exp2(log2(max(0.0001, dot(R, l))) * spitz)); }
    schein *= 0.55 * sqrt(spitz) * 0.16;
  #endif
    float hier = dot(licht, vec3(0.3, 0.55, 0.15)) / max(sondenMittel, 0.02); hier = hier < 1.0 ? 0.12 + 0.88 * hier : 1.0 + 0.55 * min(hier - 1.0, 0.6);      // unter dem Tisch spiegelt sich fast nichts, am Fenster mehr als sonst
    vec3 hell = vec3(1.0);
  #if FEIN
    { float w = dot(S, sonneZur); if (SONNE == 1 && fensterZahl > 0.0 && w > 0.0 && vS > 0.0) hell += sonneFarbe * (sonnenfleck(vP) * vS * min(w, 0.6)); }      // die Sonne macht die Farbe heller, nicht die Spiegelung: Ein grüner Lampenschirm bleibt grün
  #endif
    vec3 h = farb * (1.0 - 0.62 * st.b) * licht * hell * ecke * clamp(1.0 + relief, 0.45, 1.7) + (umher(R, rau) * hier + schein) * F * ecke * (1.0 - 0.92 * dunkel);
    h = mix(h, 0.6 + 0.4 * (1.0 - exp((0.6 - h) * 2.5)), step(vec3(0.6), h)); c = 1.055 * pow(max(h, vec3(0.0)), vec3(0.4166667)) - 0.055;      // Lichter laufen aus wie beim Backen (raum/backen.mjs)
  }
#elif FEIN && TEIL == 1
  {   // Oberfläche aus Bildern: Relief, Rauheit und Spiegelung wie bei den Modellen aus Blender
    N = S; S = normalize(N - (T * g.x + B * g.y)); vec3 R = reflect(V, S), schein = vec3(0.0), h = ohne(c * c), hell = vec3(1.0); float relief = 1.15 * dot(S - N, vL.yzw) / max(vL.x + dot(N, vL.yzw), 0.3 * vL.x), kippe = 1.0 - max(0.0, dot(-V, S)), kante = kippe * kippe; kante = kante * kante * kippe;
    float spitz = clamp(1.6 / (rau * rau * rau), 3.0, 700.0), F0 = 0.045 * (1.0 - 0.85 * smoothstep(0.15, 0.6, rau)), F = F0 + (max((1.0 - rau) * (1.0 - rau), F0) - F0) * kante;
    for (int i = 0; i < 4; i++) { vec3 l = glanzOrt[i].xyz - vP; float d2 = dot(l, l); l *= inversesqrt(d2); float k = glanzOrt[i].w / (1.0 + 0.22 * d2); relief += dot(S - N, l) * k * 0.3; schein += glanzFarbe[i] * (k * exp2(log2(max(0.0001, dot(R, l))) * spitz)); }
    float hier = vL.x / max(sondenMittel, 0.02); hier = hier < 1.0 ? 0.12 + 0.88 * hier : 1.0 + 0.55 * min(hier - 1.0, 0.6);
    { float w = dot(S, sonneZur); if (SONNE == 1 && fensterZahl > 0.0 && w > 0.0 && vS > 0.0) hell += sonneFarbe * (sonnenfleck(vP) * vS * w); }
    h = h * hell * clamp(1.0 + relief, 0.45, 1.7) + (umher(R, rau) * hier + schein * 0.088 * sqrt(spitz)) * F * (1.0 - 0.92 * dunkel); h *= 1.0 + flaum * kante * 2.0;      // Samt und Teppich leuchten am Rand auf
    c = sqrt(max(mitAuslauf(h), vec3(0.0)));
  }
#elif FEIN
  if (art != 3 && (m != 0 || art != 0)) {      // glatt und matt: Da gibt es weder Relief noch Glanz
    N = S; S = normalize(N - (T * g.x + B * g.y)); vec3 R = reflect(V, S); float relief = 1.15 * dot(S - N, vL.yzw) / max(vL.x + dot(N, vL.yzw), 0.3 * vL.x), kippe = 1.0 - max(0.0, dot(-V, S)), kante = kippe * kippe; kante = kante * kante * kippe; vec3 schein = vec3(0.0);
    for (int i = 0; i < 4; i++) { vec3 l = glanzOrt[i].xyz - vP; float d2 = dot(l, l); l *= inversesqrt(d2); float st = glanzOrt[i].w / (1.0 + 0.22 * d2); relief += dot(S - N, l) * st * 0.3; float sp = log2(max(0.0001, dot(R, l))) * scharf; schein += glanzFarbe[i] * (st * (exp2(sp * 3.0) + 0.35 * exp2(sp * 0.4))); }
    c *= clamp(1.0 + relief, 0.45, 1.7);
    if (art == 2) {      // Metall spiegelt den Raum in seiner eigenen Farbe, wie die Modelle aus Blender
      vec3 k = c * c, ton = k / max(max(k.r, k.g), max(k.b, 0.02)), h = k * 0.4 + (umher(R, 0.3) * (ton * 0.34 * min(1.0, 0.12 + max(k.r, k.g) / max(0.75 * sondenMittel, 0.02)) + min(k / max(sondenMittel, 0.02), vec3(1.5)) * 0.5) + schein * ton * 0.5) * (1.0 - 0.92 * dunkel);
      h = mix(h, 0.6 + 0.4 * (1.0 - exp((0.6 - h) * 2.5)), step(vec3(0.6), h)); c = sqrt(max(h, vec3(0.0)));
    } else c += (schein * 0.62 + min(sqrt(umher(R, 0.34)), vec3(1.2)) * (0.05 + 0.385 * kante)) * glanz * (1.0 - 0.92 * dunkel);
    c += c * flaum * kante * 2.0;      // Samt und Teppich leuchten am Rand auf
  }
#endif
#if FEIN && TEIL == 2
  // Die Sonne fällt durchs Fenster: ein scharfer Fleck, um so viel heller, wie sie die Fläche von vorne trifft. Was Möbel verdecken, ist gebacken (vS)
  if (SONNE == 1 && fensterZahl > 0.0 && art != 3) { float w = dot(S, sonneZur); if (w > 0.0 && vS > 0.0) { float s = sonnenfleck(vP) * vS * w * (art == 2 ? 0.6 : 1.0); vec3 h = c * pow(1.0 + sonneFarbe * s, vec3(0.4545)), u = max(h - 0.8, 0.0); c = mix(c, min(h, 0.8) + 0.2 * (1.0 - exp(-u * 5.0)), min(1.0, s * 4.0)); } }
#endif
  c *= toenung;
  // Stromausfall: Hell ist es nur noch rund um die Lampen (xyz: wo, w: wie hell)
  if (dunkel > 0.0) { float l = 0.0; for (int i = 0; i < 10; i++) { vec3 d = vP - lampen[i].xyz; l += lampen[i].w / (0.5 + dot(d, d)); } c *= mix(vec3(1.0), vec3(0.115, 0.11, 0.155) + vec3(1.12, 0.78, 0.46) * min(l, 1.2), dunkel); }
  // Boden vor der Saaltür: Dort beginnt die Küche. Hell ist nur der Fleck gleich hinter der Tür, der Rest versinkt im Dunkeln
  if (vP.z > vorne && vP.y < 0.01) c = mix(c, grund, smoothstep(0.1, 1.45, length(vec2(max(0.0, abs(vP.x - mitte) - 0.75) * 0.9, vP.z - vorne))));
  gl_FragColor = vec4(c, 1.0);
}`;

// Zuerst zeichnet die Grafikkarte von einem Raum nur die Tiefe. Danach weiss sie überall, was zuvorderst liegt, und rechnet jeden Bildpunkt genau einmal aus. Ohne das malte sie in der Hütte die Berge und
// das Dach hinter den Wänden mit, fast drei Lagen übereinander: Das Bild dauerte um die Hälfte länger. Gerechnet wird gleich wie in RAUM_VS (invariant), und ein Haar weiter hinten, damit nichts flimmert
const TIEFE = new ShaderMaterial({ name: 'tiefe', vertexShader: 'invariant gl_Position;\nvoid main() { vec4 w = modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }', colorWrite: false, polygonOffset: true, polygonOffsetFactor: 0.5, polygonOffsetUnits: 2 });
function tiefeZuerst(m) { const t = new Mesh(m.geometry, TIEFE); t.name = 'tiefe'; t.renderOrder = -100; t.frustumCulled = false; t.matrixAutoUpdate = false; m.add(t); return m; }

/** Der Werkstoff eines Raums. Jedes Muster (Kacheln, Holz, Schnee …) ist ein eigenes kleines Programm, mit und ohne Sonnenflecken (ordne). TEIL sagt, was für eines: 1: Flächen, deren Maserung aus
 *  einem Bild kommt, 2: was die Grafikkarte ganz selbst rechnet (glatt, Metall, Rasen, Schnee, Wasser, Himmel), 3: Modelle aus Blender. Zusammenlegen lohnt sich nicht, zweimal gemessen: Steht das Muster
 *  in den Eckpunkten, dauert ein Bild zehnmal so lange, als Angabe (uniform) je Werkstoff immer noch dreimal, denn für ein Programm mit allen Zweigen hält die Grafikkarte viel weniger Bildpunkte
 *  gleichzeitig bereit. Dafür sind es an einem Ort über dreissig, und jedes hält beim ersten Zeichnen alles um bis zu 0,2 s auf. Darum lernt die Grafikkarte sie schon im Menü kennen (vorwaermen.js).
 *  vorne: ab dieser Tiefe (z) läuft der Boden in die Farbe des Hintergrunds aus (grund). mitte: Dort (x) ist die Tür, hinter der er noch hell ist */
export function raumStoff(vorne = 99) {
  const alle = new Map(), uniforms = { ...raumUniforms(), toenung: { value: new Color(1, 1, 1) }, panik: { value: 0 }, vorne: { value: vorne }, mitte: { value: 0 }, dunkel: { value: 0 }, grund: { value: new Vector3(0.141, 0.078, 0.055) }, lampen: LICHT.lampen, glanzOrt: { value: Array.from({ length: 4 }, () => new Vector4(0, 3, 0, 0)) }, glanzFarbe: { value: Array.from({ length: 4 }, () => new Vector3(1, 1, 1)) }, himmelslicht: { value: new Vector3(-0.42, 0.78, 0.46) }, spiegelbild: { value: null } };
  const neu = (n, teil, muster, sonne, mehr) => { let m = alle.get(n); if (!m) { alle.set(n, (m = new ShaderMaterial({ name: 'raum' + teil, defines: { FEIN: stoff.fein, TEIL: teil, MUSTER: muster, SONNE: sonne ? stoff.fein : 0 }, vertexShader: RAUM_VS, fragmentShader: RAUM_FS, uniforms: { ...uniforms, ...mehr } }))); m.userData = { muster, sonne: sonne ? 1 : 0 }; } return m; };
  const stoff = { fein: 1, uniforms, alle,
    fuer(muster, sonne) { const o = flaecheVon(muster), [b, h, steil] = MASSE[o] || []; return neu(muster + (sonne ? 64 : 0), o ? 1 : 2, muster, sonne, o && { gross: { value: new Vector2(b, h) }, steil: { value: steil }, ...flaecheBilder(o) }); },
    /** Der Werkstoff für alles in einem Raum, was aus der Sammlung dieses Namens kommt */
    bild: (name, sonne) => neu(name + (sonne ? '+' : ''), 3, BILD, sonne, bilderVon(name)) };
  return stoff;
}

/** sonne: die Lichtdaten des Raums, wenn sie nicht in dieser Datei stehen (nur die Hauptdatei hat sie) */
export function raumAusDatei(puffer, stoff, sonne = null) {
  const k = new DataView(puffer), B = new Uint8Array(puffer);
  if (k.getUint32(0, true) !== 0x4d434e35) throw new Error('Raumdatei kaputt oder veraltet: node raum/backen.mjs');
  const nV = k.getUint32(4, true), nI = k.getUint32(8, true), f = (o) => k.getFloat32(o, true);
  const ind = new Uint32Array(nI), pos = new Uint16Array(nV * 3), farbe = new Uint8Array(nV * 4), richtung = new Int8Array(nV * 4);
  let o = 40, neu = 0;                                       // Gegenstück zu «schreibe» in raum/backen.mjs
  for (let i = 0; i < nI; i++) { const d = B[o + i] | (B[o + nI + i] << 8) | (B[o + 2 * nI + i] << 16); ind[i] = neu - d; if (!d) neu++; }
  o += nI * 3;
  const zack = (z) => (z >>> 1) ^ -(z & 1);
  for (let a = 0; a < 3; a++) { let alt = 0; for (let i = 0; i < nV; i++) { alt = (alt + zack(B[o + i] | (B[o + nV + i] << 8))) & 65535; pos[i * 3 + a] = alt; } o += nV * 2; }
  for (let a = 0; a < 4; a++) { let alt = 0; for (let i = 0; i < nV; i++) { alt = (alt + zack(B[o + i])) & 255; farbe[i * 4 + a] = alt; } o += nV; }
  for (let a = 0; a < 4; a++) { let alt = 0; for (let i = 0; i < nV; i++) { alt = (alt + zack(B[o + i])) & 255; richtung[i * 4 + a] = alt; } o += nV; }      // Uint8 in Int8: Zahlen über 127 werden von selbst negativ. Die vierte: wie frei die Sonne hierher scheint
  // Ganz hinten in der Datei: was das Spiel sonst über das Licht wissen muss (Lampen, Sonne, Lichthöfe), als Text, danach die Lichtproben. Siehe lichtdaten in raum/backen.mjs
  const text = k.getUint32(o, true); let schein = null; o += 4;
  if (text) { schein = JSON.parse(new TextDecoder().decode(B.subarray(o, o + text))); o += text; const { n } = schein.sonden, zahl = n[0] * n[1] * n[2] * 12; schein.sonden.werte = new Int16Array(puffer.slice(o, o + zahl * 2)); o += zahl * 2; const [b, h] = schein.spiegel; schein.rundum = spiegelbild(B.subarray(o, o + b * h * 3), b, h); o += b * h * 3; }
  const g = new BufferGeometry();
  g.setIndex(new BufferAttribute(ind, 1));
  g.setAttribute('position', new BufferAttribute(pos, 3, true));
  g.setAttribute('farbe', new BufferAttribute(farbe, 4, true));
  g.setAttribute('richtung', new BufferAttribute(richtung, 4, true));
  const m = new Mesh(g);
  const z = 65535 / (k.getUint32(12, true) || 16383);      // so fein sind die Orte gerastert: 14 Bit, im Freien 16
  m.position.set(f(16), f(20), f(24)); m.scale.set(f(28) * z, f(32) * z, f(36) * z);
  m.userData.stoff = stoff; m.userData.sonnig = sonnige(m, (schein || sonne)?.sonne, !schein && !sonne); ordne(m); m.userData.moebel = moebel(k, B, o, m, (schein || sonne)?.sonne, !schein && !sonne);
  m.userData.sammlungen = m.userData.moebel.map((x) => x.userData.sammlung); m.userData.flaechen = [...new Set(m.material.map((x) => flaecheVon(x.userData.muster)).filter(Boolean))];
  m.userData.schein = schein; m.userData.lampen = schein?.lampen || []; m.frustumCulled = false; m.matrixAutoUpdate = false; m.updateMatrix();
  return tiefeZuerst(m);
}
/** Der Raum, von seiner Mitte aus rundum gesehen: Das spiegelt sich in Metall und Glasur. Die kleineren Stufen des Bilds sind die Spiegelung in Mattem */
function spiegelbild(d, b, h) { const f = new Uint8Array(b * h * 4).fill(255); for (let i = 0; i < b * h; i++) for (let a = 0; a < 3; a++) f[i * 4 + a] = d[i * 3 + a]; const t = new DataTexture(f, b, h); t.wrapS = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
/** Die Möbel aus Blender hinten in der Raumdatei (moebelblock in raum/backen.mjs): je Sammlung ein Netz im Raster des Raums r */
function moebel(k, B, o, r, sonne, unbekannt) {
  const aus = [], zahl = k.getUint32(o, true), zack = (z) => (z >>> 1) ^ -(z & 1); o += 4;
  for (let q = 0; q < zahl; q++) {
    const lang = k.getUint32(o, true), name = new TextDecoder().decode(B.subarray(o + 4, o + 4 + lang)).trim(), nV = k.getUint32(o + 4 + lang, true), nI = k.getUint32(o + 8 + lang, true); o += 12 + lang;
    const ind = new Uint32Array(nI); let neu = 0; for (let i = 0; i < nI; i++) { const d = B[o + i] | (B[o + nI + i] << 8) | (B[o + 2 * nI + i] << 16); ind[i] = neu - d; if (!d) neu++; } o += nI * 3;
    const spur = (ziel, n, a, weit) => { let alt = 0; if (weit) { for (let i = 0; i < nV; i++) { alt = (alt + zack(B[o + i] | (B[o + nV + i] << 8))) & 65535; ziel[i * n + a] = alt; } o += nV * 2; } else { for (let i = 0; i < nV; i++) { alt = (alt + zack(B[o + i])) & 255; ziel[i * n + a] = alt; } o += nV; } };
    const pos = new Uint16Array(nV * 3), uv = new Uint16Array(nV * 2), richtung = new Int8Array(nV * 4), tangente = new Int8Array(nV * 4), farbe = new Uint8Array(nV * 4), ton = new Uint8Array(nV * 4); for (let a = 0; a < 3; a++) spur(pos, 3, a, true); for (let a = 0; a < 2; a++) spur(uv, 2, a, true); for (let a = 0; a < 4; a++) spur(richtung, 4, a); for (let a = 0; a < 4; a++) spur(tangente, 4, a); for (let a = 0; a < 3; a++) spur(farbe, 4, a); for (let a = 0; a < 3; a++) spur(ton, 4, a);
    const g = new BufferGeometry(), m = new Mesh(g), fest = (n, w, je) => g.setAttribute(n, new BufferAttribute(w, je, true)); g.setIndex(new BufferAttribute(ind, 1)); fest('position', pos, 3); fest('uv', uv, 2); fest('richtung', richtung, 4); fest('tangente', tangente, 4); fest('farbe', farbe, 4); fest('ton', ton, 4);
    m.position.copy(r.position); m.scale.copy(r.scale); m.userData.stoff = { fuer: (_, sonnig) => r.userData.stoff.bild(name, sonnig) }; m.userData.sonnig = sonnige(m, sonne, unbekannt); ordne(m); m.userData.fest = true; m.userData.sammlung = name; m.name = 'möbel-' + name; m.frustumCulled = false; m.matrixAutoUpdate = false; m.updateMatrix(); aus.push(tiefeZuerst(m));
  }
  return aus;
}
const feinDefines = (m, f) => ({ ...m.defines, FEIN: f, SONNE: f * m.userData.sonne });
/** Dieselben Werkstoffe in der anderen Feinheit, auf Netzen, an denen man sie vorwärmen kann (vorwaermen.js): Danach schaltet feinheit um, ohne dass etwas stockt. raum: irgendein gebackener Raum */
export function andereFeinheit(stoffe, raum) {
  const da = new Map(), moebel = raum.userData.moebel[0]; for (const { alle } of stoffe) for (const m of alle.values()) { const d = feinDefines(m, 1 - m.defines.FEIN), k = JSON.stringify(d), netz = d.TEIL === 3 ? moebel : raum; if (netz && !da.has(k)) da.set(k, new Mesh(netz.geometry, new ShaderMaterial({ name: m.name, defines: d, vertexShader: RAUM_VS, fragmentShader: RAUM_FS, uniforms: m.uniforms }))); } return [...da.values()];
}
/** Mit Relief, Glanz und Sonnenflecken, oder für langsame Geräte ohne */
export function feinheit(stoff, an) { const f = an ? 1 : 0; if (stoff.fein === f) return; stoff.fein = f; for (const m of stoff.alle.values()) { m.defines = feinDefines(m, f); m.needsUpdate = true; } }
/** Die Lampen des Raums, der gerade gezeigt wird, an das Material geben */
export function glanzlichter(stoff, lampen = [], rundum = null) {
  const u = stoff.uniforms; if (rundum) for (const m of [stoff, ...stoff.alle.values()]) m.uniforms.spiegelbild.value = rundum; for (let i = 0; i < 4; i++) { const l = lampen[i]; if (l) { u.glanzOrt.value[i].set(l[0], l[1], l[2], Math.min(1.3, 0.45 + l[3] * 0.2)); u.glanzFarbe.value[i].set(l[4], l[5], l[6]); } else u.glanzOrt.value[i].set(0, 3, 0, 0); }
}
/** Auf welche Dreiecke kann je Sonne fallen? Eine 1 je Dreieck, das in der Bahn eines Fensters liegt und der Sonne zugewandt ist */
function sonnige(m, so, unbekannt) {
  const g = m.geometry, i = g.index.array, p = g.attributes.position.array, r = g.attributes.richtung.array, n = i.length / 3, aus = new Uint8Array(n); if (unbekannt) return aus.fill(1); if (!so) return aus;
  const [sx, sy, sz] = so.zur, kx = m.scale.x / 65535, ky = m.scale.y / 65535, kz = m.scale.z / 65535, o = m.position, F = so.fenster.slice(0, 4).map((f) => ({ x: f.achse === 'x', bei: f.bei, von: f.von, bis: f.bis, unten: f.y[0], oben: f.y[1] }));
  for (let k = 0; k < n; k++) {
    let frei = false, vorn = false; for (let e = 0; e < 3; e++) { const v = i[k * 3 + e] * 4; if (r[v + 3] > 0) frei = true; if (r[v] * sx + r[v + 1] * sy + r[v + 2] * sz > -40) vorn = true; } if (!frei || !vorn) continue;      // −40 von 127: Das Relief kann eine Fläche noch zur Sonne kippen
    for (const f of F) {
      let u0 = 1e9, u1 = -1e9, h0 = 1e9, h1 = -1e9, t1 = -1e9; for (let e = 0; e < 3; e++) { const v = i[k * 3 + e] * 3, x = p[v] * kx + o.x, y = p[v + 1] * ky + o.y, z = p[v + 2] * kz + o.z, t = (f.bei - (f.x ? x : z)) / (f.x ? sx : sz), u = (f.x ? z : x) + (f.x ? sz : sx) * t, h = y + sy * t; u0 = Math.min(u0, u); u1 = Math.max(u1, u); h0 = Math.min(h0, h); h1 = Math.max(h1, h); t1 = Math.max(t1, t); }
      const w = 0.01 + 0.01 * Math.max(0, t1); if (t1 >= 0 && u1 > f.von - w && u0 < f.bis + w && h1 > f.unten - w && h0 < f.oben + w) { aus[k] = 1; break; }
    }
  }
  return aus;
}
/** Ordnet die Dreiecke nach Muster, damit jedes seinen eigenen Werkstoff bekommt. dazu(nr): Diese kommen ganz ans Ende. Liefert, wo sie beginnen */
function ordne(m, dazu = null) {
  const g = m.geometry, i = g.index.array, f = g.attributes.farbe.array, n = i.length / 3, sonnig = m.userData.sonnig, topf = new Uint8Array(n), zahl = new Uint32Array(257), neu = new Uint32Array(i.length), sonnigNeu = new Uint8Array(n), stoffe = [];
  for (let k = 0; k < n; k++) zahl[(topf[k] = (f[i[k * 3] * 4 + 3] & 63) + (sonnig[k] ? 64 : 0) + (dazu?.(k) ? 128 : 0)) + 1]++;
  for (let a = 0; a < 256; a++) zahl[a + 1] += zahl[a]; const ab = zahl.slice();
  for (let k = 0; k < n; k++) { const z = zahl[topf[k]]++, o = z * 3; neu[o] = i[k * 3]; neu[o + 1] = i[k * 3 + 1]; neu[o + 2] = i[k * 3 + 2]; sonnigNeu[z] = sonnig[k]; }
  i.set(neu); m.userData.sonnig = sonnigNeu; g.clearGroups(); for (let a = 0; a < 256; a++) if (ab[a + 1] > ab[a]) { g.addGroup(ab[a] * 3, (ab[a + 1] - ab[a]) * 3, stoffe.length); stoffe.push(m.userData.stoff.fuer(a & 63, a & 64)); }
  m.material = stoffe; return ab[128] * 3;
}
/** Schiebt ausgewählte Dreiecke ans Ende der Liste, damit man sie ausblenden kann: liefert einen Schalter */
export function schaltbar(m, gehoertDazu) {
  const i = m.geometry.index.array, p = m.geometry.attributes.position.array, f = m.geometry.attributes.farbe.array, s = m.scale, o = m.position;
  const ort = (v) => [(p[v * 3] / 65535) * s.x + o.x, (p[v * 3 + 1] / 65535) * s.y + o.y, (p[v * 3 + 2] / 65535) * s.z + o.z];
  const ohne = ordne(m, (k) => gehoertDazu([ort(i[k * 3]), ort(i[k * 3 + 1]), ort(i[k * 3 + 2])], f[i[k * 3] * 4 + 3] & 63)); return (an) => m.geometry.setDrawRange(0, an ? i.length : ohne);
}
