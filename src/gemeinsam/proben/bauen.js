// Woraus ein Versuch besteht (index.js): gleiche Räume, gleicher Grundriss und gleiche Gäste wie an seinem Ort (kulisse), sonst gilt, was in mehr steht.
/** id beginnt mit «probe-». speisen: Namen aus GERICHTE. haken: Regeln der Kueche, die hier anders laufen, dazu aktionen(z, sp, id, station) und hinweis(z, sp) */
export function versuch(ort, { id, name, art, ...mehr }) {
  return { ...ort, id, name, art, kulisse: ort.id, probe: true, gebaut: true, abendHeisst: 'Runde', abende: Infinity, ...mehr, regeln: { ...ort.regeln, ...mehr.regeln }, daten: { ...ort.daten, ...mehr.daten } };
}
