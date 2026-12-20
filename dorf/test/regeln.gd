extends Node
## Prüft die Spielregeln ohne Grafik, mit zwei simulierten Spielern:
##   godot --headless --path . res://dorf/test/regeln.tscn
var post := {1: [], 2: []}
var d: Dienst
var fehler := 0
var wege := {}

func an(id: int, cmd: String, a: Array) -> void: post[id].append([cmd, a.duplicate(true)])
func alle(cmd: String, a: Array) -> void:
	for id in d.spieler: an(id, cmd, a)
func schnapp(_id: int, _x) -> void: pass
func statistik(_e, _p, _d) -> void: pass

func ok(b: bool, was: String) -> void:
	if not b: fehler += 1
	print("  ok     " if b else "  FEHLER ", was)

func lauf(sek: float) -> void:
	for i in int(sek / 0.05): d._physics_process(0.05)

func stell(id: int, x: float, z: float) -> void:
	d.spieler[id]["pos"] = Vector3(x, 0, z)

func zum(id: int, art: String, nr := -1) -> String:
	for n in d.landschaft_dinge:
		var k: Dictionary = d.landschaft_dinge[n]
		if k["art"] == art and k["leer"] <= 0.0 and (nr < 0 or k["nr"] == nr):
			stell(id, k["pos"].x + 1.0, k["pos"].z + 1.0)
			return n
	return ""

func letzte(id: int, cmd: String) -> Array:
	for i in range(post[id].size() - 1, -1, -1):
		if post[id][i][0] == cmd: return post[id][i][1]
	return []

func neu(pfad: String) -> void:
	var sz: Node3D = load("res://dorf/dorf.tscn").instantiate()
	var w := Welt.new()
	w.lesen(sz)
	var dinge := {}
	for n in sz.find_children("*", "Node3D", true, false):
		if n.has_meta("art"): dinge[str(n.name)] = n
	d = Dienst.new()
	d.spiel = self
	d.set_physics_process(false)
	add_child(d)
	d.set_physics_process(false)
	d.start(w, dinge, pfad)
	sz.free()

func _ready() -> void:
	var pfad := OS.get_environment("TMPDIR") + "/regeln.json"
	DirAccess.remove_absolute(pfad)
	neu(pfad)
	var look := {"haut": 1, "haar": 2, "stoff": 3, "frisur": 1, "hut": 0}
	d.befehl(1, "hallo", ["a".repeat(48), "Anna", look, Daten.VERSION, {}])
	d.befehl(2, "hallo", ["b".repeat(48), "anna", look, Daten.VERSION, {}])
	var a: Dictionary = d.spieler[1]
	var b: Dictionary = d.spieler[2]
	ok(d.spieler.size() == 2 and b["name"] == "anna 2", "beitreten, doppelter Name wird nummeriert: " + b["name"])
	post[4] = []
	d.befehl(4, "hallo", ["c", "X", {"haut": [], "bart": "ja"}, [], 3])
	ok(not d.spieler.has(4), "kaputte Anmeldung abgewiesen")
	post[4] = []
	# Alle wichtigen Orte sind zu Fuss erreichbar
	var schlecht: Array = []
	for n in d.landschaft_dinge:
		var k: Dictionary = d.landschaft_dinge[n]
		var w := d.welt.weg(Vector3(0, 0, 9), k["pos"])
		var e: Vector3 = w[-1] if w.size() else Vector3(0, 0, 9)
		var r: float = 6.5 if k["art"] in ["fisch", "hechtplatz"] else 8.0 if k["art"] == "bau" else 5.6 if k["art"] == "brunnen" else 4.2
		if Vector2(e.x - k["pos"].x, e.z - k["pos"].z).length() > r: schlecht.append([n, k["pos"], e])
	for v in Welt.VERSTECKE:
		var w := d.welt.weg(Vector3(0, 0, 9), Vector3(v[1].x, 0, v[1].y))
		if w.is_empty() or Vector2(w[-1].x - v[1].x, w[-1].z - v[1].y).length() > 2.5: schlecht.append([v])
	ok(schlecht.is_empty(), "alle Orte erreichbar %s" % [schlecht])
	# Sammeln
	var n := zum(1, "baum")
	d.befehl(1, "tu", [n])
	for i in 60:
		lauf(0.5)
		d.befehl(1, "schwung", [])
		if a["akt"].is_empty(): d.befehl(1, "tu", [zum(1, "baum")])
	ok(int(a["k"]["inv"].get("holz", 0)) >= 8, "Holz gehackt: %s, xp %s" % [a["k"]["inv"], a["k"]["xp"]])
	ok(int(a["k"]["kette"]) == 1, "erster Auftrag erledigt")
	d.befehl(1, "halt", [])
	d.befehl(1, "tu", [zum(1, "eiche")])
	ok(a["akt"].is_empty() and "Stufe" in str(letzte(1, "meldung")), "Eiche braucht Stufe 8")
	d.befehl(1, "tu", ["baum_a_1"])
	ok(a["akt"].is_empty(), "aus der Ferne sammeln geht nicht")
	# Händler
	stell(1, -9.5, -5.0)
	var g0: int = a["k"]["gold"]
	d.befehl(1, "laden", ["runa"])
	var p1: int = letzte(1, "laden")[1]["holz"][0]
	d.befehl(1, "verkauf", ["runa", "holz", 6])
	ok(a["k"]["gold"] > g0, "6 Holz verkauft: %d → %d Gold, Preis %d → %d" % [g0, a["k"]["gold"], p1, letzte(1, "laden")[1]["holz"][0]])
	d.befehl(1, "verkauf", ["hagen", "holz", 1])
	ok(d.verkauf(a, "runa", "holz") > d.ankauf(a, "runa", "holz"), "kein Gewinn durch Hin- und Herhandeln")
	for wer in Daten.HAENDLER:
		for w in Daten.HAENDLER[wer]["verkauft"]:
			a["k"]["ansehen"] = 100.0
			if d.verkauf(a, wer, w) <= d.ankauf(a, wer, w): ok(false, "Preisloch bei %s/%s" % [wer, w])
	a["k"]["ansehen"] = 50.0
	# Kochen
	a["k"]["inv"] = {"forelle": 8, "erz": 4}
	zum(1, "koch")
	d.befehl(1, "mach", [0, 8])
	lauf(14)
	ok(int(a["k"]["inv"].get("bratfisch", 0)) + int(a["k"]["inv"].get("verkohlt", 0)) == 8, "8 Fische gebraten: %s" % a["k"]["inv"])
	zum(1, "esse")
	d.befehl(1, "mach", [4, 2])
	lauf(5)
	ok(a["k"]["inv"].get("eisen", 0) == 2, "Eisen geschmolzen")
	# Stand
	a["k"]["gold"] = 100
	d.befehl(1, "miete", [0])
	d.befehl(1, "anbieten", ["eisen", 2, 20])
	b["k"]["gold"] = 100
	d.befehl(2, "standkauf", [0, 0, 1, "eisen", 19])
	ok(b["k"]["inv"].get("eisen", 0) == 0, "falscher Preis wird abgelehnt")
	d.befehl(2, "standkauf", [0, 0, 1, "eisen", 20])
	ok(b["k"]["inv"].get("eisen", 0) == 1 and b["k"]["gold"] == 80 and a["k"]["gold"] == 105, "Kauf am Spielerstand")
	lauf(400)
	ok(d.staende[0]["waren"].is_empty(), "Dorfbewohner kaufen den Rest")
	# Handel
	stell(1, 2, 9); stell(2, 3, 9)
	a["k"]["inv"] = {"bratfisch": 3}; a["k"]["gold"] = 50; b["k"]["inv"] = {"eisen": 1}; b["k"]["gold"] = 80
	d.befehl(1, "handeln", [2]); d.befehl(2, "handeln", [1])
	ok(not a["handel"].is_empty() and not b["handel"].is_empty(), "Handel begonnen")
	d.befehl(1, "bieten", [{"bratfisch": 99, "quatsch": 3}, 10]); d.befehl(2, "bieten", [{"eisen": 1}, -50])
	lauf(1.2)
	d.befehl(1, "einverstanden", [])
	d.befehl(2, "bieten", [{}, 0])
	ok(not a["handel"]["ok"], "Änderung hebt die Zusage auf")
	d.befehl(2, "bieten", [{"eisen": 1}, 5]); lauf(1.2)
	d.befehl(1, "einverstanden", []); d.befehl(2, "einverstanden", [])
	ok(a["k"]["inv"] == {"eisen": 1} and b["k"]["inv"] == {"bratfisch": 3} and a["k"]["gold"] == 45 and b["k"]["gold"] == 85, "Handschlag: %s %s / %s %s" % [a["k"]["inv"], a["k"]["gold"], b["k"]["inv"], b["k"]["gold"]])
	# Lauschen
	var gehoert := 0
	for i in 40:
		for m in d.npcs.values():
			if m["art"] == "dorf":
				stell(1, m["pos"].x + 1, m["pos"].z)
				var vor: int = post[1].size()
				d.befehl(1, "lausch", [m["id"]])
				for e in post[1].slice(vor):
					if e[0] == "geruecht": gehoert += 1
				break
		lauf(6)
	ok(gehoert > 3, "Gerüchte gehört: %d, z. B. %s" % [gehoert, a["kennt"][0]["text"] if a["kennt"].size() else "-"])
	# Brett: Lüge fliegt auf
	zum(1, "brett"); zum(2, "brett")
	d.zettel.clear(); d.lagen.clear()
	a["zettel_t"] = -1.0
	d.befehl(1, "zettel", [{"typ": "preis", "wer": "bodo", "ware": "brot", "hoch": true}])
	d.befehl(2, "stimme", [d.zettel[0]["nr"], false])
	d.zettel[0]["zug"] = 1e9
	b["k"]["gold"] = 0
	lauf(241)
	ok(d.zettel[-1].get("ende") == "GELOGEN" and a["pranger"] > 0.0 and b["k"]["gold"] > 0, "Lüge erwischt: Pranger für Anna, %d Gold für die Zweiflerin" % b["k"]["gold"])
	b["k"]["inv"] = {"tomate": 2}
	stell(2, a["pos"].x + 5, a["pos"].z)
	d.befehl(2, "wirf", [1])
	ok(b["k"]["inv"]["tomate"] == 1 and letzte(1, "wurf").size() == 3, "Tomate getroffen")
	d.position(1, 0, 20, 0, 1)
	ok(a["pos"].distance_to(Vector3(0, 0, 20)) > 5, "vom Pranger weglaufen geht nicht")
	lauf(21)
	ok(a["pranger"] <= 0.0 and d.welt.frei(a["pos"].x, a["pos"].z), "wieder frei, steht an %s" % a["pos"])
	# Wahrheit
	d.zettel.clear(); d.lagen.clear(); zum(1, "brett")
	d.lagen.append({"typ": "preis", "wer": "kaethe", "ware": "pilz", "hoch": true, "ab": d.zeit + 200, "bis": d.zeit + 400, "kund": false})
	a["zettel_t"] = -1.0; var an0: float = a["k"]["ansehen"]
	d.befehl(1, "zettel", [{"typ": "preis", "wer": "kaethe", "ware": "pilz", "hoch": true}])
	var pr0 := d.ankauf(a, "kaethe", "pilz")
	lauf(241)
	ok(a["k"]["ansehen"] > an0 and d.ankauf(a, "kaethe", "pilz") > pr0 * 1.6, "wahres Gerücht: Ansehen steigt, Preis %d → %d" % [pr0, d.ankauf(a, "kaethe", "pilz")])
	d.zettel.clear(); a["zettel_t"] = -1.0; zum(1, "brett")
	d.befehl(1, "zettel", [{"text": "Wer will Fisch? [b]Du Arschloch[/b]"}])
	ok(d.zettel[0]["text"] == "Quak quak quak!", "Schimpfwort entschärft")
	# Schatz, Klauen, Bau
	d.schaetze = [0]; stell(1, Welt.VERSTECKE[0][1].x, Welt.VERSTECKE[0][1].y); g0 = a["k"]["gold"]
	d.befehl(1, "grab", [])
	ok(a["k"]["gold"] >= g0 + 45, "Schatz gefunden: +%d" % (a["k"]["gold"] - g0))
	var gut := 0; var erw := 0
	for i in 60:
		for m in d.npcs.values():
			if m["art"] == "dorf":
				stell(1, m["pos"].x + 1, m["pos"].z); g0 = a["k"]["gold"]
				d.befehl(1, "klau", [m["id"]])
				if a["pranger"] > 0: erw += 1
				elif a["k"]["gold"] > g0: gut += 1
				break
		lauf(21)
	ok(gut > 5 and erw > 5, "Klauen: %d geklappt, %d erwischt" % [gut, erw])
	a["pranger"] = 0.0
	for st in Daten.BAU.size():
		for w in Daten.BAU[st][1]:
			zum(1, "bau", int(d.bau["fertig"]) % 3); a["k"]["inv"] = {w: 99}
			d.befehl(1, "bau", [w, 99])
	ok(d.bau["fertig"] == 1 and d._fest(), "Haus gebaut, Fest läuft")
	# Tiere und Ereignisse
	var arten := {}
	for i in 14:
		d._ereignis_los()
		for m in d.npcs.values():
			if m["art"] == "schwein" and not m["daheim"] or m["art"] == "ente":
				arten[m["art"]] = true
				a["k"]["inv"] = {"salat": 1}; stell(1, m["pos"].x, m["pos"].z); a["fang_t"] = 0.0
				d.befehl(1, "fang", [m["id"]])
		lauf(30)
	ok(arten.size() == 2, "Schweine und Ente gefangen")
	for m in d.npcs.values():
		if m["art"] == "troll":
			m["hunger"] = 1; stell(1, m["pos"].x, m["pos"].z - 2); a["k"]["inv"] = {"eintopf": 1}; g0 = a["k"]["gold"]
			d.befehl(1, "fuettern", ["eintopf"])
			ok(a["k"]["gold"] > g0 and m["hunger"] == 0, "Troll gefüttert")
	# Unfug von aussen darf nichts umwerfen
	for c in ["tu", "mach", "kauf", "verkauf", "laden", "miete", "anbieten", "abraeumen", "standkauf", "handeln", "bieten", "einverstanden", "lausch", "zettel", "stimme", "wirf", "klau", "bau", "chat", "fang", "iss", "fuettern", "werkzeug", "gibtsnicht", "rang"]:
		for x in [[], [null], [-5, -5, -5], ["x", "y", "z"], [{}, {}, {}], [1e18, NAN, "holz"], [[1], [2], [3]], [{"typ": "preis", "wer": 3}], [{"typ": "preis", "wer": "kaethe", "ware": "brot", "hoch": "x"}], [{"holz": "viel"}, 1], [{"holz": {}}, 1], [0, 0, 99, "holz", 0], ["kaethe", "holz", "viel"]]:
			d.spieler[1]["flut"] = 0.0
			d.befehl(1, c, x)
	ok(true, "Unsinnige Befehle überstanden")
	d.position(1, NAN, 0, 0, 0); d.position(1, 70, 70, 0, 0)
	ok(letzte(1, "zurueck").size() == 1, "Teleportieren wird zurückgesetzt")
	var sum := 0
	for w in a["k"]["inv"]: sum += 1 if a["k"]["inv"][w] < 0 else 0
	ok(sum == 0 and a["k"]["gold"] >= 0, "keine negativen Bestände")
	# Speichern
	a["k"]["gold"] = 777; d.weg(1); ok(d.spieler.size() == 1, "gegangen")
	d.sichern(); d.queue_free(); neu(pfad)
	post[1].clear()
	d.befehl(1, "hallo", ["a".repeat(48), "Anna", look, Daten.VERSION, {}])
	ok(d.spieler[1]["k"]["gold"] == 777 and d.bau["fertig"] == 1 and not letzte(1, "willkommen")[2], "Spielstand nach Neustart wieder da")
	print("FERTIG, Fehler: ", fehler)
	get_tree().quit(1 if fehler else 0)
