// Die Figuren der Gäste an der Hochzeit am See. DIESE DATEI GEHÖRT DEM ZWEITEN AGENTEN (Figuren); alles andere an diesem Ort baut der erste.
// Welche Figuren es braucht: src/gemeinsam/orte/hochzeit.js, Liste `gaeste`. `figur` ist der Schlüssel, `sieht` beschreibt das Aussehen,
// `muss: true` zuerst. Vorlage: docs/bilder/orte/06-Hochzeit/03-Figuren-und-Gerichte.webp. Absprache: docs/ORTE.md, «Wer baut was».
// Die Form ist frei. Es zählt nur, dass `new Figur('<schluessel>')` aus src/spiel/figuren.js die Figur baut.
// Solange ein Schlüssel fehlt, steht im Spiel der Baron da. Anschauen: npm run dev, dann http://localhost:8120/?ort=hochzeit und «Allein».
export const FIGUREN = {};
