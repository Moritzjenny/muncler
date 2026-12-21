// Die Figuren der Gäste in der Mensa der Berufsschule. DIESE DATEI GEHÖRT DEM ZWEITEN AGENTEN (Figuren); alles andere an diesem Ort baut der erste.
// Welche Figuren es braucht: src/gemeinsam/orte/mensa.js, Liste `gaeste`. `figur` ist der Schlüssel, `sieht` beschreibt das Aussehen,
// `muss: true` zuerst. Vorlage: docs/bilder/orte/03-Mensa/03-Figuren-und-Gerichte.webp. Absprache: docs/ORTE.md, «Wer baut was».
// Die Form ist frei. Es zählt nur, dass `new Figur('<schluessel>')` aus src/spiel/figuren.js die Figur baut.
// Solange ein Schlüssel fehlt, steht im Spiel der Baron da. Anschauen: npm run dev, dann http://localhost:8120/?ort=mensa und «Allein».
export const FIGUREN = {};
