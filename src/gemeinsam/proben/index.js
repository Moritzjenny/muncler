// Die Versuchsküche: Versuche zum Spielspass, die man direkt im Spiel ausprobieren kann. Ein Versuch spielt in den Räumen eines gebauten Orts, aber mit eigenen Regeln.
// Er gehört nicht zur Laufbahn (steht nicht in LEITER): Man wählt ihn an der Einsatztafel. Was dort verdient wird, kommt nicht in die Kasse.
// haken: Regeln der Kueche, die im Versuch anders laufen, z. B. { servieren(alt, g, s) { … } }. this ist die Kueche, alt(…) die gewöhnliche Regel.
// Was der Browser dazu zeigt und tut, steht in src/spiel/proben/. Ein Versuch, der nicht zündet, wird mit seinen Dateien wieder gelöscht.
import { SCHWAMM } from './schwamm.js';
import { SCHNITZEL } from './schnitzel.js';
import { HALTEN } from './halten.js';
import { AUSREDE } from './ausrede.js';
import { FUTTER } from './futter.js';

/** Alle Versuche, in der Reihenfolge, in der sie an der Tafel hängen */
export const PROBEN = [SCHWAMM, SCHNITZEL, HALTEN, AUSREDE, FUTTER];
