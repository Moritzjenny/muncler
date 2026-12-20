class_name Daten
extends RefCounted
## Alle Zahlen und Texte des Spiels an einem Ort: Waren, Fähigkeiten, Rezepte, Händler, Gerüchte, Aufträge.
## Wer am Gleichgewicht schrauben will, tut es hier.

const VERSION := 9
const MAX_SPIELER := 40
const PLATZ := 24                   # so viel passt ohne Taschen-Ausbau hinein

# id: [Name, Mehrzahl, Grundpreis, essbar (Ausdauer), Beschreibung]
const WAREN := {
	"holz": ["Holz", "Holz", 4, 0, "Riecht nach Wald und Arbeit."],
	"eiche": ["Eichenholz", "Eichenholz", 11, 0, "Hart wie Oma Hildes Brot."],
	"brett": ["Brett", "Bretter", 8, 0, "Holz, aber mit Ambitionen."],
	"stein": ["Stein", "Steine", 5, 0, "Liegt gut in der Hand. Bitte nicht werfen."],
	"erz": ["Eisenerz", "Eisenerz", 7, 0, "Rostig, schwer, vielversprechend."],
	"eisen": ["Eisenbarren", "Eisenbarren", 19, 0, "Frisch aus der Esse."],
	"hufeisen": ["Hufeisen", "Hufeisen", 30, 0, "Bringt Glück. Dem Pferd eher nicht."],
	"schwert": ["Schwert", "Schwerter", 92, 0, "Das spitze Ende gehört nach vorne."],
	"forelle": ["Forelle", "Forellen", 6, 0, "Schaut dich vorwurfsvoll an."],
	"hecht": ["Hecht", "Hechte", 15, 0, "Hat zurückgebissen."],
	"bratfisch": ["Bratfisch", "Bratfische", 13, 35, "Knusprig, mit Kräutern."],
	"brathecht": ["Brathecht", "Brathechte", 29, 60, "Ein Festmahl mit Gräten."],
	"verkohlt": ["Verkohltes Etwas", "Verkohlte Etwasse", 1, 4, "War mal Essen. Fliegt gut."],
	"weizen": ["Weizen", "Weizen", 4, 0, "Kitzelt."],
	"brot": ["Brot", "Brote", 12, 30, "Aussen hart, innen auch ein bisschen."],
	"pilz": ["Pilz", "Pilze", 7, 8, "Wahrscheinlich essbar."],
	"eintopf": ["Eintopf", "Eintöpfe", 34, 80, "Was drin ist? Man munkelt."],
	"salat": ["Salat", "Salate", 6, 8, "Schweine lieben ihn."],
	"tomate": ["Tomate", "Tomaten", 4, 6, "Reif. Sehr reif. Wurfreif."],
	"bier": ["Bier", "Biere", 9, 15, "Macht gesprächig und wackelig."],
	"kaese": ["Käse", "Käse", 14, 25, "Man riecht ihn, bevor man ihn sieht."],
	"holzente": ["Holzente", "Holzenten", 33, 0, "Das Wahrzeichen von Munkelbach, zum Mitnehmen."],
}
const FAEHIG := {
	"holz": ["Holzhacken", "axt"], "fisch": ["Fischen", "angel"], "berg": ["Bergbau", "hacke"], "acker": ["Ernten", "weizen"],
	"koch": ["Kochen", "eintopf"], "schmied": ["Handwerk", "hammer"], "munkel": ["Munkeln", "zettel"]}
const MAX_STUFE := 50

# Sammelstellen: Fähigkeit, Stufe, Erfahrung, [Waren], Werkzeug, Haltung, Vorrat, Nachwachsen (s), Tätigkeit
const ARTEN := {
	"baum": ["holz", 1, 12, ["holz"], "axt", "chop", 5, 22.0, "Baum fällen"],
	"eiche": ["holz", 8, 30, ["eiche"], "axt", "chop", 5, 35.0, "Eiche fällen"],
	"fisch": ["fisch", 1, 13, ["forelle"], "angel", "fish", 8, 20.0, "Angeln"],
	"hechtplatz": ["fisch", 8, 31, ["hecht"], "angel", "fish", 6, 30.0, "Hechte angeln"],
	"stein": ["berg", 1, 11, ["stein"], "hacke", "mine", 5, 20.0, "Stein klopfen"],
	"erz": ["berg", 3, 18, ["erz"], "hacke", "mine", 4, 28.0, "Erz abbauen"],
	"weizen": ["acker", 1, 10, ["weizen"], "", "work", 4, 24.0, "Weizen ernten"],
	"pilz": ["acker", 4, 18, ["pilz"], "", "work", 1, 45.0, "Pilz pflücken"],
}
# Rezepte: Ort, Ware, Anzahl, {Zutaten}, Fähigkeit, Stufe, Erfahrung, kann anbrennen
const REZEPTE := [
	["koch", "bratfisch", 1, {"forelle": 1}, "koch", 1, 16, true],
	["koch", "brot", 1, {"weizen": 2}, "koch", 3, 22, true],
	["koch", "eintopf", 1, {"pilz": 1, "salat": 1, "tomate": 2}, "koch", 6, 45, true],
	["koch", "brathecht", 1, {"hecht": 1}, "koch", 9, 38, true],
	["esse", "eisen", 1, {"erz": 2}, "schmied", 1, 20, false],
	["esse", "hufeisen", 1, {"eisen": 1}, "schmied", 4, 28, false],
	["esse", "schwert", 1, {"eisen": 3, "holz": 1}, "schmied", 12, 95, false],
	["werkbank", "brett", 1, {"holz": 1}, "schmied", 1, 9, false],
	["werkbank", "holzente", 1, {"eiche": 1, "brett": 1}, "schmied", 6, 40, false],
]
# Werkzeuge: Name je Güte, Preis je Güte (Güte 1 hat man von Anfang an)
const GUETE := ["", "Klapprige", "Solide", "Meisterliche", "Goldene"]
const WERKZEUG := {"axt": ["Axt", [0, 0, 90, 420, 1800]], "angel": ["Angel", [0, 0, 80, 390, 1700]], "hacke": ["Spitzhacke", [0, 0, 95, 440, 1900]]}
const TASCHE := [0, 120, 450, 1500]

# Händler: kauft (Ware → Faktor), verkauft, Aussehen, Sprüche
const HAENDLER := {
	"kaethe": {"name": "Käthe", "amt": "Marktfrau", "kauft": {"weizen": 1.0, "brot": 1.1, "salat": 0.8, "tomate": 0.8, "pilz": 1.1, "kaese": 0.8, "eintopf": 0.9}, "verkauft": ["tomate", "salat", "kaese"],
		"look": {"haut": 1, "haar": 2, "stoff": 2, "frisur": "h_bob", "hut": "kopftuch", "art": "kleid", "breit": 1.12, "hutfarbe": Color("c9503f")},
		"sagt": ["Frisch wie der Morgentau! Also wie der von gestern.", "Der Käse darf so riechen. Der muss so riechen.", "Anfassen kostet, anschauen ist gratis. Noch.", "Meine Tomaten sind heute besonders … aerodynamisch."]},
	"hagen": {"name": "Hagen", "amt": "Schmied", "kauft": {"erz": 1.0, "eisen": 1.05, "hufeisen": 1.1, "schwert": 1.1, "stein": 0.9}, "verkauft": ["eisen"], "werkzeug": true,
		"look": {"haut": 1, "haar": 2, "stoff": 0, "frisur": "glatze", "hut": "", "bart": true, "art": "schmied", "breit": 1.24, "hoch": 1.03},
		"sagt": ["WAS? Du musst lauter reden!", "Heiss ist es nur, wenn man es anfasst.", "Ich hämmere, also bin ich.", "Dieses Schwert ist kaum gebraucht. Der Besitzer rannte zu schnell."]},
	"bodo": {"name": "Bodo", "amt": "Wirt zur goldenen Ente", "kauft": {"bratfisch": 1.1, "brathecht": 1.15, "brot": 1.0, "eintopf": 1.15, "bier": 0.5, "kaese": 1.0, "forelle": 0.8, "hecht": 0.8}, "verkauft": ["bier", "eintopf"],
		"look": {"haut": 0, "haar": 0, "stoff": 3, "frisur": "h_kurz", "hut": "", "schnauz": true, "art": "schmied", "breit": 1.26, "schuerzenfarbe": Color("efe6d0")},
		"sagt": ["Die Ente ist aus Gold, der Eintopf aus Überzeugung.", "Wer singt, zahlt. Wer nicht singt, zahlt auch.", "Im Keller spukt es nicht. Das ist Onkel Alfred.", "Noch eins? Das war keine Frage."]},
	"runa": {"name": "Runa", "amt": "Holzhändlerin", "kauft": {"holz": 1.0, "eiche": 1.05, "brett": 1.1, "holzente": 1.15}, "verkauft": ["holz", "brett"],
		"look": {"haut": 2, "haar": 1, "stoff": 3, "frisur": "h_zopf", "hut": "", "elf": true},
		"sagt": ["Ich rede mit den Bäumen. Sie jammern viel.", "Gutes Holz erkennt man am Klopfen. Klopf nicht an mir.", "Enten gehen immer. Aus Holz noch besser.", "Wenn im Wald ein Baum umfällt, bin ich schuld."]},
	"quack": {"name": "Meister Quack", "amt": "Händler für alles", "alles": 0.75, "verkauft": ["tomate", "pilz", "holzente"], "kram": true,
		"look": {"haut": 0, "haar": 4, "stoff": 4, "frisur": "h_kranz", "hut": "kapuze", "schnauz": true, "umhang": true, "hutfarbe": Color("4f3560")},
		"sagt": ["Diese Tinktur hilft gegen alles. Ausser gegen Nebenwirkungen.", "Psst. Brauchst du etwas? Ich habe auch Dinge.", "Echt? Was heisst schon echt. Es glänzt doch.", "Rückgabe ist möglich. Geld zurück nicht."]},
}
const DORF := [
	["Oma Hilde", {"haut": 0, "haar": 4, "stoff": 4, "frisur": "h_dutt", "hut": "", "art": "kleid", "hoch": 0.92}], ["Trudi", {"haut": 2, "haar": 0, "stoff": 5, "frisur": "h_locken", "hut": "", "art": "kleid"}],
	["Ritter Kunibert", {"haut": 1, "haar": 3, "stoff": Color("2b6278"), "frisur": "h_kurz", "hut": "helm", "art": "ritter", "breit": 1.06}], ["Wachtmeisterin Berta", {"haut": 3, "haar": 4, "stoff": Color("2b6278"), "frisur": "h_dutt", "hut": "", "art": "ritter"}],
	["Alter Gustl", {"haut": 1, "haar": 4, "stoff": 6, "frisur": "h_kranz", "hut": "strohhut", "bart": true, "hoch": 0.95}], ["Fips", {"haut": 0, "haar": 3, "stoff": 1, "frisur": "h_kurz", "hut": "", "hoch": 0.82}],
	["Bäuerin Resi", {"haut": 1, "haar": 5, "stoff": 2, "frisur": "h_zopf", "hut": "strohhut", "art": "kleid"}], ["Bruder Tuckwart", {"haut": 0, "haar": 0, "stoff": Color("6e4a30"), "frisur": "h_kranz", "hut": "", "breit": 1.25}],
	["Linus Langfinger", {"haut": 2, "haar": 1, "stoff": 7, "frisur": "h_kurz", "hut": "kapuze", "hutfarbe": Color("4a4a40")}], ["Frau Bürgermeisterin", {"haut": 4, "haar": 1, "stoff": 1, "frisur": "h_locken", "hut": "", "umhang": true, "umhangfarbe": Color("3c4f7a")}],
	["Minna", {"haut": 1, "haar": 2, "stoff": 3, "frisur": "h_bob", "hut": "", "art": "kleid", "hoch": 0.97}], ["Knecht Jockel", {"haut": 3, "haar": 1, "stoff": 6, "frisur": "h_kurz", "hut": "kappe", "schnauz": true}]]
const SMALLTALK := ["Schönes Wetter. Verdächtig schön.", "Hast du das gehört? Ich auch nicht.", "Mein Nachbar spricht mit seiner Ziege. Sie hat recht.", "Früher war mehr Mittelalter.", "Ich sage nichts. Aber ich könnte.",
	"Die Ente auf dem Brunnen hat mir zugezwinkert.", "Wer am lautesten schweigt, weiss am meisten.", "Pass auf deinen Beutel auf!", "Beim Troll gibt es keinen Rabatt.", "Mein Rücken sagt: Es gibt Regen. Mein Knie sagt: Quatsch.",
	"Man munkelt ja so einiges …", "Ich habe heute schon drei Schweine gezählt. Vier waren es gestern."]
const TROLL_LOOK := {"haut": Color("8fae6a"), "haar": Color("4d5a2d"), "stoff": Color("7a5636"), "frisur": "h_locken", "hut": "", "troll": true, "art": "schmied", "schuerzenfarbe": Color("6b4a30"), "breit": 1.95, "hoch": 1.55, "bart": true}

# Auftragskette am Anfang: Text, Zähler, Anzahl, Gold, Wohin (Ort oder "")
const EINSTIEG := [
	["Willkommen in Munkelbach! Geh durchs Nordtor in den Wald und fälle 4 Holz.", "nimm:holz", 4, 15, Vector2(-6, -41)],
	["Verkaufe Holz bei Runa am Marktplatz. Sie trägt Grün und redet mit Bäumen.", "verkauf:holz", 1, 15, Vector2(-10.7, -5.4)],
	["Angle 3 Forellen am Bootssteg im Süden. Klick im richtigen Moment hilft!", "nimm:forelle", 3, 20, Vector2(-10, 45)],
	["Brate am Backofen neben der Taverne einen Fisch, ohne das Dorf anzuzünden.", "mach:bratfisch", 1, 25, Vector2(15.6, 7.6)],
	["Man munkelt … Belausche jemanden im Dorf, bis du ein Gerücht kennst.", "lausch", 1, 20, Vector2(4, 8)],
	["Lies am Anschlagbrett einen Zettel und sag, ob er stimmt oder Quatsch ist.", "stimme", 1, 25, Vector2(6.5, -5)],
	["Jetzt du! Schreib selbst einen Zettel ans Brett. Ob er stimmt, weisst nur du.", "zettel", 1, 30, Vector2(6.5, -5)],
	["Miete am Markt einen freien Stand und stell etwas zum Verkauf hinein.", "stand", 1, 40, Vector2(7, 11)],
	["Hilf beim Hausbau: Bring Material zum Bauplatz im Westen.", "bau", 3, 60, Vector2(-31, 14)],
]
const AUFTRAEGE := [["nimm:holz", 10, "Hacke %d Holz", 45], ["nimm:forelle", 8, "Angle %d Forellen", 55], ["nimm:weizen", 12, "Ernte %d Weizen", 50], ["nimm:stein", 10, "Klopfe %d Steine", 50], ["nimm:erz", 8, "Baue %d Eisenerz ab", 65],
	["mach:bratfisch", 6, "Brate %d Fische", 65], ["mach:brett", 8, "Säge %d Bretter", 65], ["mach:brot", 4, "Backe %d Brote", 70], ["mach:eisen", 4, "Schmelze %d Eisenbarren", 90], ["lausch", 4, "Belausche %d Leute", 45],
	["stimme", 3, "Beurteile %d Zettel am Brett", 60], ["fang", 2, "Fange %d entlaufene Tiere", 70], ["bau", 8, "Bring %d Material zum Bauplatz", 85], ["wurf", 3, "Triff %d Mal jemanden am Pranger", 40]]

# Gemeinschaftsbau: Material je Stufe
const BAU := [["Fundament", {"stein": 20, "holz": 15}], ["Balken", {"brett": 20, "eisen": 5}], ["Dach und Wände", {"stein": 15, "brett": 15, "weizen": 20, "hufeisen": 2}]]

const MIETE := 15                   # Gold für einen Stand
const STAND_ZEIT := 3600.0 * 6
const SCHIMPF := ["arsch", "fick", "hure", "nazi", "hitler", "fotze", "schlampe", "wichs", "nigg", "neger", "schwuchtel", "fuck", "bitch", "cunt", "porn", "http", "www.", ".com", ".ch/"]


static func ware(id: String, n := 1) -> String:
	return "%d %s" % [n, WAREN[id][0 if n == 1 else 1]]


static func stufe(xp: float) -> int:
	return clampi(int(pow(xp / 22.0, 0.5)) + 1, 1, MAX_STUFE)


static func xp_fuer(s: int) -> float:
	return 22.0 * (s - 1) * (s - 1)


static func platz(k: Dictionary) -> int:
	return PLATZ + int(k.get("tasche", 0)) * 12


static func voll(k: Dictionary) -> int:
	var n := 0
	for i in k["inv"]:
		n += int(k["inv"][i])
	return n


static func sauber(s: String, n: int) -> String:
	## Fremden Text entschärfen: Länge, Steuerzeichen, Schimpfwörter
	var o := ""
	for c in s.strip_edges().left(n):
		var u := c.unicode_at(0)
		o += c if u >= 32 and u != 127 and c != "[" and c != "]" else " "
	var klein := o.to_lower().replace(" ", "").replace("1", "i").replace("3", "e").replace("0", "o").replace("4", "a").replace("$", "s")
	for w in SCHIMPF:
		if klein.contains(w) or o.to_lower().contains(w):
			return "Quak quak quak!"
	return o.strip_edges()


static func geruecht_text(g: Dictionary) -> String:
	match str(g.get("typ", "")):
		"preis":
			var h: Dictionary = HAENDLER[g["wer"]]
			return ("%s zahlt bald das Doppelte für %s!" if g["hoch"] else "%s will bald kaum noch etwas für %s zahlen!") % [h["name"], WAREN[g["ware"]][1]]
		"schatz":
			return "Da liegt ein Schatz vergraben, %s!" % Welt.VERSTECKE[int(g["wo"])][0]
	return str(g.get("text", ""))
