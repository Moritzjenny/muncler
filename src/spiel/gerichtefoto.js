// Die Hochglanzfotos der Speisekarte: je Gericht eines (web/gerichte/*.webp, 600 × 480, alle auf demselben cremefarbenen Grund). Ein Teil ist aus den Konzeptbildern geschnitten, der Rest in Blender gebaut
// (modelle/blender/gerichte.py). Man sieht sie auf der Karte in der Hand des Gasts (kartenbild.js), auf dem Bestellzettel und neben dem echten Teller, wenn er fragt (vergleichsbild.js).
// Die Namen stehen hier ausgeschrieben, damit der Bau (scripts/bau.mjs) prüfen kann, ob jedes da ist, und ihm seinen Fingerabdruck in den Namen schreibt.
const FOTOS = {
  schnipo: '/gerichte/schnipo.webp', portion: '/gerichte/portion.webp', wurstsalat: '/gerichte/wurstsalat.webp', wurstpommes: '/gerichte/wurstpommes.webp', bratwurst: '/gerichte/bratwurst.webp', chilbipommes: '/gerichte/chilbipommes.webp',
  zwiebelwurst: '/gerichte/zwiebelwurst.webp', menu1: '/gerichte/menu1.webp', menu2: '/gerichte/menu2.webp', roestiwurst: '/gerichte/roestiwurst.webp', roestinature: '/gerichte/roestinature.webp', magronen: '/gerichte/magronen.webp',
  roestiei: '/gerichte/roestiei.webp', fondue: '/gerichte/fondue.webp', tomatensuppe: '/gerichte/tomatensuppe.webp', schoggitorte: '/gerichte/schoggitorte.webp', steak_kartoffel: '/gerichte/steak_kartoffel.webp', steak_nature: '/gerichte/steak_nature.webp',
  pommes: '/gerichte/pommes.webp', tomaten: '/gerichte/tomaten.webp', crudites: '/gerichte/crudites.webp', salat: '/gerichte/salat.webp', steak_karotte: '/gerichte/steak_karotte.webp', eintopf: '/gerichte/eintopf.webp', pfanne: '/gerichte/pfanne.webp',
  tatar: '/gerichte/tatar.webp', frites: '/gerichte/frites.webp', suppe: '/gerichte/suppe.webp', carpaccio: '/gerichte/carpaccio.webp', irgendetwas: '/gerichte/irgendetwas.webp',
};
/** Der Grund, auf dem alle Fotos stehen */
export const GRUND = '#fdf5e9';
/** Die Adresse des Fotos zu einem Gericht. null: Davon gibt es keines (die Gerichte der Versuche) */
export const gerichtFoto = (id) => FOTOS[id] || null;
const geladen = new Map();
/** Das Foto, ausgepackt für eine Leinwand. Eingelöst mit null, wenn es nicht kommt: Dann geht es auch ohne */
export function fotoLaden(id) {
  const ort = gerichtFoto(id); if (!ort) return Promise.resolve(null); if (!geladen.has(ort)) geladen.set(ort, fetch(ort).then((a) => { if (!a.ok) throw new Error(a.status); return a.blob(); }).then((b) => createImageBitmap(b)).catch(() => { geladen.delete(ort); return null; })); return geladen.get(ort);
}
