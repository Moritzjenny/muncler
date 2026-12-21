// Die Figuren der Gäste an der Raststätte «Letzte Ausfahrt». DIESE DATEI GEHÖRT DEM ZWEITEN AGENTEN (Figuren); alles andere an diesem Ort baut der erste.
// Welche Figuren es braucht: src/gemeinsam/orte/ausfahrt.js, Liste `gaeste`. `figur` ist der Schlüssel, `sieht` beschreibt das Aussehen,
// `muss: true` zuerst. Vorlage: docs/bilder/orte/01-Letzte-Ausfahrt/03-Figuren-und-Gerichte.webp. Absprache: docs/ORTE.md, «Wer baut was».
// Die Form ist frei. Es zählt nur, dass `new Figur('<schluessel>')` aus src/spiel/figuren.js die Figur baut.
// Solange ein Schlüssel fehlt, steht im Spiel der Baron da. Anschauen: npm run dev, dann http://localhost:8120/?ort=ausfahrt und «Allein».
export const FIGUREN = {};
