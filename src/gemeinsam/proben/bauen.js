// Woraus ein Versuch besteht (index.js): gleiche Räume, gleicher Grundriss und gleiche Gäste wie an seinem Ort (kulisse), sonst gilt, was in mehr steht.
import { planVon } from '../grundriss.js';
/** id beginnt mit «probe-». speisen: Namen aus GERICHTE. haken: Regeln der Kueche, die hier anders laufen, dazu aktionen(z, sp, id, station) und hinweis(z, sp) */
export function versuch(ort, { id, name, art, umbau, ...mehr }) {
  const P = ort.plan || planVon(ort.id), { luxus: wagen, ...STATIONEN } = P.STATIONEN, H = P.HINDERNISSE, ohne = wagen ? { STATIONEN, HINDERNISSE: { ...H, k: { ...H.k, eckig: H.k.eckig.filter(([a, b, c, d]) => !(a < wagen.x && wagen.x < c && b < wagen.z && wagen.z < d)) } } } : {};      // der goldene Wagen für den Hummer steht in keinem Versuch: Man sähe ihn nicht und stiesse trotzdem dagegen
  return { ...ort, umbau: { ...ohne, ...umbau }, id, name, art, kulisse: ort.id, probe: true, gebaut: true, abendHeisst: 'Runde', abende: Infinity, ...mehr, regeln: { ...ort.regeln, ...mehr.regeln }, daten: { ...ort.daten, ...mehr.daten } };
}
