class_name Dienst
extends Node
## Die Spielregeln. Läuft auf dem Server für alle (oder allein im eigenen Spiel) und hat immer recht:
## Der Spieler bittet mit befehl(id, name, args), der Dienst prüft und antwortet über spiel.an(id, …).
## Was die Regeln bezwecken, steht in docs/SPIELREGELN.md.

const TAKT := 1.7                   # Sekunden pro Versuch beim Sammeln
const REICH := 4.2                  # so nah muss man dran sein

var spiel                           # main.gd: an(id, befehl, args), alle(befehl, args), schnapp(id, daten)
var landschaft_dinge := {}          # Name → {art, pos, vorrat, …}
var welt: Welt
var spieler := {}                   # id → Dictionary
var konten := {}                    # Hash des Geräte-Tokens → Konto (wird gespeichert)
var npcs := {}                      # id (negativ) → Dictionary
var staende: Array = []             # gemietete Stände
var zettel: Array = []
var markt := {}                     # "haendler:ware" → Faktor
var lagen: Array = []               # kommende und laufende Preis-Ereignisse
var schaetze: Array = []            # Nummern aus Welt.VERSTECKE
var bau := {"fertig": 0, "stufe": 0, "lager": {}}
var fest_bis := 0.0
var speicher := ""
var zeit := 0.0
var zufall := RandomNumberGenerator.new()
var _naechster := -100
var _zettel_nr := 1
var _schnapp := 0.0
var _voll := 0.0
var _sichern := 12.0
var _stopp := 0.4
var _minute := 0.0
var _ereignis := 50.0
var _alt := {}
var _pranger: Array = []


func start(w: Welt, dinge: Dictionary, pfad := "") -> void:
	welt = w
	speicher = pfad
	zufall.randomize()
	for n in dinge:
		var k: Node3D = dinge[n]
		var d := {"art": k.get_meta("art"), "pos": Vector3(k.position.x, 0, k.position.z), "yaw": k.rotation.y, "nr": int(k.get_meta("nr", 0)), "wer": k.get_meta("wer", ""), "leer": 0.0}
		if Daten.ARTEN.has(d["art"]):
			d["vorrat"] = Daten.ARTEN[d["art"]][6]
		landschaft_dinge[n] = d
	for i in 6:
		staende.append({})
	_laden()
	for n in landschaft_dinge:
		var d: Dictionary = landschaft_dinge[n]
		if d["art"] == "haendler":
			var h: Dictionary = Daten.HAENDLER[d["wer"]]
			var b := Basis(Vector3.UP, d["yaw"])
			var p: Vector3 = d["pos"] + b * Vector3(0, 0, -0.75 if d["wer"] != "bodo" else -1.0)
			_npc(h["name"], h["look"], p, d["yaw"] + PI, "haendler", {"wer": d["wer"], "steht": true, "amt": h["amt"]})
	for e in Daten.DORF:
		var p := _platz()
		_npc(e[0], e[1], p, zufall.randf() * TAU, "dorf", {})
	_npc("Grummel", Daten.TROLL_LOOK, Vector3(6.2, 0, 60), 0.0, "troll", {"steht": true, "amt": "Brückentroll"})
	for i in 4:
		_npc("Schwein", {}, Vector3(34 + i * 1.6, 0, 26 + (i % 2) * 3), 0.0, "schwein", {"daheim": true})
	for i in 5:
		_npc("Huhn", {}, Vector3(27 + i * 1.3, 0, 22 + (i % 3)), 0.0, "huhn", {})
	_neue_lage()
	_neue_lage()
	schaetze.append(zufall.randi() % Welt.VERSTECKE.size())
	for i in 2:
		_npc_zettel()


func _npc(nm: String, look: Dictionary, p: Vector3, yaw: float, art: String, mehr: Dictionary) -> int:
	_naechster -= 1
	p.y = welt.hoehe(p.x, p.z)
	var n := {"id": _naechster, "name": nm, "look": look, "art": art, "pos": p, "yaw": yaw, "pose": "idle", "tool": "", "weg": [], "warte": zufall.randf_range(1, 8), "geruecht": {}, "tempo": 1.5}
	n.merge(mehr, true)
	npcs[_naechster] = n
	return _naechster


func _platz() -> Vector3:
	var orte := [[0, 0, 13], [0, 0, 13], [0, 0, 13], [17, 2, 6], [-28, -8, 5], [0, -27, 4], [5, 30, 4], [-8, 38, 2], [28, 14, 5], [-26, 14, 4]]
	var o: Array = orte[zufall.randi() % orte.size()]
	for i in 12:
		var p := Vector3(o[0] + zufall.randf_range(-1, 1) * o[2], 0, o[1] + zufall.randf_range(-1, 1) * o[2])
		if welt.frei(p.x, p.z):
			return p
	return Vector3(3, 0, 7)


# ======================================================================
# Kommen und gehen
# ======================================================================

func befehl(id: int, cmd: String, a: Array) -> void:
	if cmd == "hallo":
		_hallo(id, a)
		return
	var p: Dictionary = spieler.get(id, {})
	if p.is_empty():
		return
	# Bremse gegen Überflutung
	p["flut"] = p.get("flut", 0.0) + 1.0
	if p["flut"] > 40.0:
		return
	if FORM.has(cmd):
		var g = _geprueft(FORM[cmd], a)
		if g != null:
			call("_b_" + cmd, p, g)


## Was ein Befehl mitbringen muss: w = Wort, z = Zahl, j = Ja/Nein, d = Wörterbuch.
## Alles andere wird verworfen, bevor eine Regel es sieht (der Server ist öffentlich erreichbar).
const FORM := {"tu": "w", "halt": "", "schwung": "", "mach": "zz", "laden": "w", "verkauf": "wwz", "kauf": "wwz",
	"werkzeug": "w", "tasche": "", "iss": "w", "miete": "z", "anbieten": "wzz", "abraeumen": "z", "standkauf": "zzzwz",
	"handeln": "z", "bieten": "dz", "einverstanden": "", "handelweg": "", "lausch": "z", "zettel": "d", "stimme": "zj",
	"abreissen": "z", "wirf": "z", "klau": "z", "grab": "", "neuauftrag": "", "bau": "wz", "chat": "w", "rang": "",
	"fang": "z", "fuettern": "w"}


func _geprueft(form: String, a: Array):
	if a.size() < form.length():
		return null
	var o: Array = []
	for i in form.length():
		var x = a[i]
		match form[i]:
			"w":
				if not x is String or x.length() > 400:
					return null
				o.append(x)
			"z":
				if not _zahl_ok(x):
					return null
				o.append(int(x))
			"j":
				if not x is bool:
					return null
				o.append(x)
			"d":
				if not x is Dictionary or x.size() > 40:
					return null
				for k in x:
					if not k is String or not (x[k] is bool or x[k] is String and x[k].length() <= 400 or _zahl_ok(x[k])):
						return null
				o.append(x)
	return o


func _zahl_ok(x) -> bool:
	return x is int and absi(x) < 1000000000 or x is float and is_finite(x) and absf(x) < 1e9


func _hallo(id: int, a: Array) -> void:
	if a.size() < 5 or spieler.has(id) or not a[0] is String or not a[1] is String or not a[2] is Dictionary:
		return
	if not _zahl_ok(a[3]) or int(a[3]) != Daten.VERSION:
		spiel.an(id, "raus", ["Es gibt eine neue Version von Muncler. Bitte lade die Seite neu."])
		return
	if spieler.size() >= Daten.MAX_SPIELER:
		spiel.an(id, "raus", ["Das Dorf ist gerade voll. Versuch es in ein paar Minuten nochmals."])
		return
	var h: String = (str(a[0]).left(64) + "munkelbach").sha256_text().left(24)
	for q in spieler.values():
		if q["hash"] == h:
			spiel.an(int(q["id"]), "raus", ["Du spielst jetzt in einem anderen Fenster weiter."])
			weg(int(q["id"]))
			break
	var nm := Daten.sauber(str(a[1]), 14)
	if nm.length() < 2:
		nm = "Wanderer"
	var basis := nm
	var i := 2
	while _name_belegt(nm, h):
		nm = "%s %d" % [basis.left(11), i]
		i += 1
	var l := {}
	for k in [["haut", 5], ["haar", 6], ["stoff", 8], ["frisur", 6], ["hut", 5]]:
		l[k[0]] = clampi(int(a[2].get(k[0], 0)), 0, k[1] - 1) if _zahl_ok(a[2].get(k[0], 0)) else 0
	l["bart"] = a[2].get("bart", false) is bool and a[2].get("bart", false)
	l["art"] = "kleid" if str(a[2].get("art", "")) == "kleid" else "tunika"
	l["rucksack"] = true
	var neu := not konten.has(h)
	if neu:
		konten[h] = {"gold": 10, "xp": {}, "inv": {"tomate": 2}, "wz": {"axt": 1, "angel": 1, "hacke": 1}, "tasche": 0, "ansehen": 50.0, "kette": 0, "auftrag": {}, "kasse": 0, "seit": int(Time.get_unix_time_from_system())}
	var k: Dictionary = konten[h]
	k["name"] = nm
	k["look"] = l
	k["zuletzt"] = int(Time.get_unix_time_from_system())
	var pos := Vector3(zufall.randf_range(-2.5, 2.5), 0, zufall.randf_range(8, 11))
	var p := {"id": id, "hash": h, "name": nm, "look": l, "k": k, "pos": pos, "yaw": 0.0, "pose": "idle", "tool": "", "ausd": 100.0, "akt": {}, "t_pos": zeit, "flut": 0.0, "handel": {}, "pranger": 0.0, "schwips": 0.0,
		"joined": Time.get_unix_time_from_system(), "kennt": [], "dreck": 0}
	spieler[id] = p
	spiel.an(id, "willkommen", [id, nm, neu, pos])
	for n in npcs.values():
		spiel.an(id, "neu", [_steck(n)])
	for q in spieler.values():
		spiel.an(id, "neu", [_steck(q)])
		if q != p:
			spiel.an(int(q["id"]), "neu", [_steck(p)])
	for n in landschaft_dinge:
		if landschaft_dinge[n]["leer"] > 0.0:
			spiel.an(id, "ding", [n, false])
	spiel.an(id, "staende", [_staende_kurz()])
	spiel.an(id, "brett", [_brett()])
	spiel.an(id, "bau", [bau, _fest()])
	_ich(p)
	if int(k["kasse"]) > 0:
		_sag(p, "Dein Stand hat %d Gold verdient, während du weg warst!" % int(k["kasse"]), "gold")
		k["gold"] = int(k["gold"]) + int(k["kasse"])
		k["kasse"] = 0
		_ich(p)
	_alle_sagen("%s ist im Dorf angekommen." % nm)
	spiel.statistik("join", p, a[4] if a[4] is Dictionary else {})


func _name_belegt(nm: String, h: String) -> bool:
	for k in konten:
		if k != h and str(konten[k].get("name", "")).to_lower() == nm.to_lower():
			return true
	for n in npcs.values():
		if str(n["name"]).to_lower() == nm.to_lower():
			return true
	return false


func weg(id: int) -> void:
	if not spieler.has(id):
		return
	var p: Dictionary = spieler[id]
	_handel_ende(p, "%s ist gegangen." % p["name"])
	spieler.erase(id)
	_alt.erase(id)
	spiel.statistik("leave", p, {"seconds": int(Time.get_unix_time_from_system() - p["joined"]), "points": int(p["k"]["gold"])})
	spiel.alle("weg", [id])


func _steck(n: Dictionary) -> Array:
	return [n["id"], n["name"], n["look"], n.get("art", "spieler"), n["pos"], n["yaw"], n.get("amt", ""), n.get("wer", "")]


func _ich(p: Dictionary) -> void:
	## Alles, was nur den Spieler selbst angeht
	var k: Dictionary = p["k"]
	spiel.an(p["id"], "ich", [{"gold": int(k["gold"]), "xp": k["xp"], "inv": k["inv"], "wz": k["wz"], "tasche": int(k["tasche"]), "ansehen": int(round(k["ansehen"])), "auftrag": _auftrag_text(p), "kennt": p["kennt"], "name": p["name"]}])


func _sag(p: Dictionary, text: String, art := "info") -> void:
	spiel.an(p["id"], "meldung", [text, art])


func _alle_sagen(text: String, art := "dorf") -> void:
	spiel.alle("chat", [0, "", text, art])


func _sprechblase(id: int, text: String) -> void:
	spiel.alle("blase", [id, text])


func _ereignis_kund(text: String, pos = null) -> void:
	spiel.alle("ausruf", [text, pos])
	_alle_sagen(text, "ausruf")


# ======================================================================
# Bewegung, Takt
# ======================================================================

func position(id: int, x: float, z: float, yaw: float, pose: int) -> void:
	var p: Dictionary = spieler.get(id, {})
	if p.is_empty() or is_nan(x) or is_nan(z) or is_nan(yaw) or p["pranger"] > 0.0:
		return
	var v := Vector3(clampf(x, -Welt.HALB, Welt.HALB), 0, clampf(z, -Welt.HALB, Welt.HALB))
	var dt: float = minf(zeit - p["t_pos"], 1.5) + 0.12
	var d := Vector2(v.x - p["pos"].x, v.z - p["pos"].z).length()
	if d > dt * 8.5 + 0.8 or welt.nass(v.x, v.z) and d > 0.01:
		spiel.an(id, "zurueck", [p["pos"]])
		return
	p["t_pos"] = zeit
	v.y = welt.hoehe(v.x, v.z)
	p["pos"] = v
	p["yaw"] = wrapf(yaw, -PI, PI)
	if d > 0.25 and not p["akt"].is_empty():
		_halt(p)
	if p["akt"].is_empty():
		p["pose"] = ["idle", "walk", "run", "sit", "cheer", "throw"][clampi(pose, 0, 5)]
		p["tool"] = ""


func _physics_process(delta: float) -> void:
	zeit += delta
	for p in spieler.values():
		p["flut"] = maxf(0.0, p["flut"] - delta * 14.0)
		p["schwips"] = maxf(0.0, p["schwips"] - delta)
		if p["pranger"] > 0.0:
			p["pranger"] -= delta
			if p["pranger"] <= 0.0:
				_frei(p)
		elif not p["akt"].is_empty():
			_arbeiten(p, delta)
	for n in npcs.values():
		_npc_takt(n, delta)
	for n in landschaft_dinge:
		var d: Dictionary = landschaft_dinge[n]
		if d["leer"] > 0.0:
			d["leer"] -= delta
			if d["leer"] <= 0.0:
				d["vorrat"] = Daten.ARTEN[d["art"]][6]
				spiel.alle("ding", [n, true])
	_schnapp -= delta
	if _schnapp <= 0.0:
		_schnapp = 0.1
		_schnappschuss()
	_minute -= delta
	if _minute <= 0.0:
		_minute = 1.0
		_sekunde()
	_ereignis -= delta
	if _ereignis <= 0.0:
		_ereignis = zufall.randf_range(95, 165)
		if not spieler.is_empty():
			_ereignis_los()
	_sichern -= delta
	if _sichern <= 0.0:
		_sichern = 15.0
		sichern()
	_stopp -= delta
	if _stopp <= 0.0:
		_stopp = 0.4
		# Vor dem Beenden legt der Dienst auf dem Server diese Datei an: sofort sichern, dann wegräumen
		if speicher != "" and FileAccess.file_exists(speicher + ".stopp"):
			sichern()
			DirAccess.remove_absolute(speicher + ".stopp")


const POSEN := ["idle", "walk", "run", "sit", "cheer", "throw", "chop", "mine", "fish", "work", "hammer", "talk", "pranger", "whisper", "carry", "stemm"]
const TOOLS := ["", "axt", "angel", "hacke", "hammer", "bier"]


func _schnappschuss() -> void:
	## Nur was sich geändert hat; alle drei Sekunden alles
	_voll -= 0.1
	var alles := _voll <= 0.0
	if alles:
		_voll = 3.0
	var d := PackedFloat32Array()
	for m in [spieler, npcs]:
		for e in m.values():
			var z := [snappedf(e["pos"].x, 0.01), snappedf(e["pos"].z, 0.01), snappedf(e["yaw"], 0.02), POSEN.find(e["pose"]) + 32 * maxi(0, TOOLS.find(e["tool"]))]
			if alles or _alt.get(e["id"]) != z:
				_alt[e["id"]] = z
				d.append_array([e["id"], z[0], z[1], z[2], z[3]])
	if d.size():
		for id in spieler:
			spiel.schnapp(id, d)


func _nah(p: Dictionary, pos: Vector3, r := REICH) -> bool:
	return Vector2(p["pos"].x - pos.x, p["pos"].z - pos.z).length() < r


func _stufe(p: Dictionary, f: String) -> int:
	return Daten.stufe(float(p["k"]["xp"].get(f, 0)))


func _xp(p: Dictionary, f: String, n: float) -> void:
	var vor := _stufe(p, f)
	if _fest():
		n *= 2.0
	p["k"]["xp"][f] = float(p["k"]["xp"].get(f, 0)) + n
	spiel.an(p["id"], "xp", [f, n])
	var nach := _stufe(p, f)
	if nach > vor:
		spiel.an(p["id"], "stufe", [f, nach])
		if nach % 5 == 0:
			_alle_sagen("%s hat %s Stufe %d erreicht!" % [p["name"], Daten.FAEHIG[f][0], nach])


func _gib(p: Dictionary, w: String, n: int) -> int:
	var k: Dictionary = p["k"]
	n = mini(n, Daten.platz(k) - Daten.voll(k))
	if n > 0:
		k["inv"][w] = int(k["inv"].get(w, 0)) + n
	return maxi(n, 0)


func _nimm(p: Dictionary, w: String, n: int) -> bool:
	var inv: Dictionary = p["k"]["inv"]
	if n <= 0 or int(inv.get(w, 0)) < n:
		return false
	inv[w] = int(inv[w]) - n
	if inv[w] <= 0:
		inv.erase(w)
	return true


func _gold(p: Dictionary, n: int) -> void:
	p["k"]["gold"] = maxi(0, int(p["k"]["gold"]) + n)


func _ansehen(p: Dictionary, n: float) -> void:
	p["k"]["ansehen"] = clampf(float(p["k"]["ansehen"]) + n, 0.0, 100.0)


# ======================================================================
# Sammeln und Herstellen
# ======================================================================

func _b_tu(p: Dictionary, a: Array) -> void:
	if a.is_empty() or p["pranger"] > 0.0:
		return
	var n := str(a[0])
	var d: Dictionary = landschaft_dinge.get(n, {})
	if d.is_empty() or not Daten.ARTEN.has(d["art"]):
		return
	var r: Array = Daten.ARTEN[d["art"]]
	if not _nah(p, d["pos"], 6.5 if d["art"] in ["fisch", "hechtplatz"] else REICH):
		return
	if _stufe(p, r[0]) < r[1]:
		_sag(p, "Dafür brauchst du %s Stufe %d." % [Daten.FAEHIG[r[0]][0], r[1]], "nein")
		return
	if d["leer"] > 0.0:
		_sag(p, "Hier ist gerade nichts zu holen.", "nein")
		return
	if Daten.voll(p["k"]) >= Daten.platz(p["k"]):
		_sag(p, "Deine Tasche ist voll! Verkauf etwas am Markt.", "nein")
		return
	p["akt"] = {"was": "sammeln", "ding": n, "t": TAKT, "bonus": false}
	p["pose"] = r[5]
	p["tool"] = r[4]
	p["yaw"] = atan2(-(d["pos"].x - p["pos"].x), -(d["pos"].z - p["pos"].z))
	spiel.an(p["id"], "arbeit", [n, TAKT])


func _b_halt(p: Dictionary, _a: Array) -> void:
	_halt(p)


func _halt(p: Dictionary) -> void:
	if not p["akt"].is_empty():
		p["akt"] = {}
		p["pose"] = "idle"
		p["tool"] = ""
		spiel.an(p["id"], "arbeit", ["", 0.0])


func _b_schwung(p: Dictionary, _a: Array) -> void:
	## Im richtigen Moment geklickt: einmal pro Takt, nur im letzten Drittel
	var k: Dictionary = p["akt"]
	if not k.is_empty() and not k["bonus"] and k["t"] < TAKT * 0.5:
		k["bonus"] = true


func _arbeiten(p: Dictionary, delta: float) -> void:
	var k: Dictionary = p["akt"]
	k["t"] -= delta
	if k["t"] > 0.0:
		return
	if k["was"] == "machen":
		_herstellen(p)
		return
	var d: Dictionary = landschaft_dinge[k["ding"]]
	var r: Array = Daten.ARTEN[d["art"]]
	var s := _stufe(p, r[0])
	var g: int = int(p["k"]["wz"].get(r[4], 1))
	var c: float = 0.38 + 0.02 * (s - r[1]) + 0.11 * (g - 1) + (0.35 if k["bonus"] else 0.0)
	var geklickt: bool = k["bonus"]
	k["t"] = TAKT
	k["bonus"] = false
	if d["leer"] > 0.0:
		_halt(p)
		return
	if zufall.randf() < c:
		var w: String = r[3][0]
		var n := 2 if zufall.randf() < 0.04 * (g - 1) + s * 0.004 else 1
		n = _gib(p, w, n)
		_xp(p, r[0], r[2])
		spiel.an(p["id"], "fund", [w, n, geklickt])
		_zaehl(p, "nimm:" + w, n)
		if zufall.randf() < 0.02:
			var gl := zufall.randi_range(5, 25)
			_gold(p, gl)
			_sag(p, "Glückstag! Zwischen %s lagen %d Gold." % [["den Wurzeln", "den Steinen", "altem Kram"][zufall.randi() % 3], gl], "gold")
		d["vorrat"] -= 1
		if d["vorrat"] <= 0:
			d["leer"] = r[7]
			spiel.alle("ding", [k["ding"], false])
			_halt(p)
		_ich(p)
		if Daten.voll(p["k"]) >= Daten.platz(p["k"]):
			_sag(p, "Deine Tasche ist voll!", "nein")
			_halt(p)
	spiel.an(p["id"], "takt", [TAKT])


func _ding_nah(p: Dictionary, art: String, r := REICH) -> String:
	for n in landschaft_dinge:
		if landschaft_dinge[n]["art"] == art and _nah(p, landschaft_dinge[n]["pos"], r):
			return n
	return ""


func _b_mach(p: Dictionary, a: Array) -> void:
	if a.size() < 2 or p["pranger"] > 0.0:
		return
	var i := int(a[0])
	if i < 0 or i >= Daten.REZEPTE.size():
		return
	var r: Array = Daten.REZEPTE[i]
	var n := _ding_nah(p, r[0])
	if n == "":
		return
	if _stufe(p, r[4]) < r[5]:
		_sag(p, "Dafür brauchst du %s Stufe %d." % [Daten.FAEHIG[r[4]][0], r[5]], "nein")
		return
	p["akt"] = {"was": "machen", "rezept": i, "anzahl": clampi(int(a[1]), 1, 60), "t": 1.5, "bonus": false}
	p["pose"] = "hammer" if r[0] == "esse" else "work"
	p["tool"] = "hammer" if r[0] == "esse" else ""
	var d: Dictionary = landschaft_dinge[n]
	p["yaw"] = atan2(-(d["pos"].x - p["pos"].x), -(d["pos"].z - p["pos"].z))
	spiel.an(p["id"], "arbeit", ["~" + r[1], 1.5])


func _herstellen(p: Dictionary) -> void:
	var k: Dictionary = p["akt"]
	var r: Array = Daten.REZEPTE[k["rezept"]]
	for z in r[3]:
		if int(p["k"]["inv"].get(z, 0)) < r[3][z]:
			_sag(p, "Dir fehlt: %s." % Daten.ware(z, r[3][z]), "nein")
			_halt(p)
			return
	for z in r[3]:
		_nimm(p, z, r[3][z])
	var s := _stufe(p, r[4])
	var w: String = r[1]
	if r[7] and zufall.randf() < clampf(0.42 - 0.035 * (s - r[5]), 0.02, 0.6):
		w = "verkohlt"
		_xp(p, r[4], r[6] * 0.25)
	else:
		_xp(p, r[4], r[6])
		_zaehl(p, "mach:" + w, 1)
	_gib(p, w, r[2])
	spiel.an(p["id"], "fund", [w, r[2], false])
	_ich(p)
	k["anzahl"] -= 1
	k["t"] = 1.5
	if k["anzahl"] <= 0:
		_halt(p)
	else:
		spiel.an(p["id"], "takt", [1.5])


# ======================================================================
# Handel mit Händlern
# ======================================================================

func _faktor(wer: String, w: String) -> float:
	var f: float = markt.get(wer + ":" + w, 1.0)
	for l in lagen:
		if l["wer"] == wer and l["ware"] == w and l["ab"] <= zeit:
			f *= 2.0 if l["hoch"] else 0.5
	return f


func ankauf(p: Dictionary, wer: String, w: String) -> int:
	## Was der Händler dem Spieler zahlt (gutes Ansehen zahlt sich aus)
	var h: Dictionary = Daten.HAENDLER[wer]
	var g: float = h.get("alles", 0.0)
	if h.has("kauft"):
		g = h["kauft"].get(w, 0.0)
	if g <= 0.0:
		return 0
	return maxi(1, int(round(Daten.WAREN[w][2] * g * _faktor(wer, w) * (0.85 + 0.003 * float(p["k"]["ansehen"])))))


func verkauf(p: Dictionary, wer: String, w: String) -> int:
	return maxi(ankauf(p, wer, w) + 1, int(ceil(Daten.WAREN[w][2] * 1.6 * maxf(0.8, _faktor(wer, w)) * (1.15 - 0.003 * float(p["k"]["ansehen"])))))


func _haendler_nah(p: Dictionary, wer: String) -> Dictionary:
	for n in npcs.values():
		if n.get("wer", "") == wer and _nah(p, n["pos"], 5.0):
			return n
	return {}


func _laden_zeigen(p: Dictionary, wer: String) -> void:
	var h: Dictionary = Daten.HAENDLER[wer]
	var kauft := {}
	for w in Daten.WAREN:
		var pr := ankauf(p, wer, w)
		if pr > 0:
			kauft[w] = [pr, signf(snappedf(_faktor(wer, w) - 1.0, 0.1))]
	var gibt := {}
	for w in h["verkauft"]:
		gibt[w] = verkauf(p, wer, w)
	spiel.an(p["id"], "laden", [wer, kauft, gibt])


func _b_laden(p: Dictionary, a: Array) -> void:
	if a.size() and Daten.HAENDLER.has(str(a[0])) and not _haendler_nah(p, str(a[0])).is_empty():
		_laden_zeigen(p, str(a[0]))


func _b_verkauf(p: Dictionary, a: Array) -> void:
	if a.size() < 3 or not Daten.HAENDLER.has(str(a[0])) or not Daten.WAREN.has(str(a[1])) or _haendler_nah(p, str(a[0])).is_empty():
		return
	var wer := str(a[0])
	var w := str(a[1])
	var n := clampi(int(a[2]), 1, 200)
	var summe := 0
	var zahl := 0
	for i in n:
		var pr := ankauf(p, wer, w)
		if pr <= 0 or not _nimm(p, w, 1):
			break
		summe += pr
		zahl += 1
		markt[wer + ":" + w] = maxf(0.4, float(markt.get(wer + ":" + w, 1.0)) * 0.975)
	if zahl == 0:
		return
	_gold(p, summe)
	_zaehl(p, "verkauf:" + w, zahl)
	_sag(p, "%s verkauft: +%d Gold" % [Daten.ware(w, zahl), summe], "gold")
	_ich(p)
	_laden_zeigen(p, wer)


func _b_kauf(p: Dictionary, a: Array) -> void:
	if a.size() < 3 or not Daten.HAENDLER.has(str(a[0])) or _haendler_nah(p, str(a[0])).is_empty():
		return
	var wer := str(a[0])
	var w := str(a[1])
	if not w in Daten.HAENDLER[wer]["verkauft"]:
		return
	for i in clampi(int(a[2]), 1, 50):
		var pr := verkauf(p, wer, w)
		if int(p["k"]["gold"]) < pr:
			_sag(p, "So viel Gold hast du nicht.", "nein")
			break
		if _gib(p, w, 1) == 0:
			_sag(p, "Deine Tasche ist voll.", "nein")
			break
		_gold(p, -pr)
		markt[wer + ":" + w] = minf(1.8, float(markt.get(wer + ":" + w, 1.0)) * 1.02)
	_ich(p)
	_laden_zeigen(p, wer)


func _b_werkzeug(p: Dictionary, a: Array) -> void:
	if a.is_empty() or _haendler_nah(p, "hagen").is_empty() or not Daten.WERKZEUG.has(str(a[0])):
		return
	var w := str(a[0])
	var g := int(p["k"]["wz"].get(w, 1)) + 1
	if g > 4:
		return
	var pr: int = Daten.WERKZEUG[w][1][g]
	if int(p["k"]["gold"]) < pr:
		_sag(p, "Dafür brauchst du %d Gold." % pr, "nein")
		return
	_gold(p, -pr)
	p["k"]["wz"][w] = g
	_sag(p, "Neu: %s %s!" % [Daten.GUETE[g], Daten.WERKZEUG[w][0]], "gut")
	spiel.an(p["id"], "klang", ["end"])
	_ich(p)
	_laden_zeigen(p, "hagen")


func _b_tasche(p: Dictionary, _a: Array) -> void:
	if _haendler_nah(p, "quack").is_empty():
		return
	var g := int(p["k"]["tasche"]) + 1
	if g >= Daten.TASCHE.size():
		return
	if int(p["k"]["gold"]) < Daten.TASCHE[g]:
		_sag(p, "Dafür brauchst du %d Gold." % Daten.TASCHE[g], "nein")
		return
	_gold(p, -Daten.TASCHE[g])
	p["k"]["tasche"] = g
	_sag(p, "Deine Tasche fasst jetzt %d Dinge!" % Daten.platz(p["k"]), "gut")
	_ich(p)
	_laden_zeigen(p, "quack")


func _b_iss(p: Dictionary, a: Array) -> void:
	if a.is_empty() or not Daten.WAREN.has(str(a[0])):
		return
	var w := str(a[0])
	if Daten.WAREN[w][3] <= 0 or not _nimm(p, w, 1):
		return
	if w == "bier":
		p["schwips"] = minf(120.0, p["schwips"] + 45.0)
		_sag(p, "Hicks! Du munkelst jetzt besonders gut.", "gut")
	spiel.an(p["id"], "gegessen", [w, Daten.WAREN[w][3]])
	_ich(p)


# ======================================================================
# Stände der Spieler: verkaufen auch, wenn man weg ist
# ======================================================================

func _staende_kurz() -> Array:
	var o: Array = []
	for s in staende:
		o.append({} if s.is_empty() else {"name": s["name"], "waren": s["waren"], "hash": s["hash"].left(8)})
	return o


func _stand_meiner(p: Dictionary) -> int:
	for i in staende.size():
		if staende[i].get("hash", "") == p["hash"]:
			return i
	return -1


func _b_miete(p: Dictionary, a: Array) -> void:
	var i := int(a[0]) if a.size() else -1
	if i < 0 or i >= staende.size() or not staende[i].is_empty():
		return
	if _stand_meiner(p) >= 0:
		_sag(p, "Du hast schon einen Stand.", "nein")
		return
	if int(p["k"]["gold"]) < Daten.MIETE:
		_sag(p, "Ein Stand kostet %d Gold." % Daten.MIETE, "nein")
		return
	_gold(p, -Daten.MIETE)
	staende[i] = {"hash": p["hash"], "name": p["name"], "waren": [], "bis": Time.get_unix_time_from_system() + Daten.STAND_ZEIT}
	_alle_sagen("%s eröffnet einen Stand auf dem Markt!" % p["name"])
	_ich(p)
	spiel.alle("staende", [_staende_kurz()])


func _b_anbieten(p: Dictionary, a: Array) -> void:
	var i := _stand_meiner(p)
	if i < 0 or a.size() < 3 or not Daten.WAREN.has(str(a[0])):
		return
	var w := str(a[0])
	var n := clampi(int(a[1]), 1, 99)
	var pr := clampi(int(a[2]), 1, 9999)
	var waren: Array = staende[i]["waren"]
	if waren.size() >= 6:
		_sag(p, "Mehr als 6 Angebote passen nicht auf den Stand.", "nein")
		return
	if not _nimm(p, w, n):
		return
	waren.append([w, n, pr])
	_zaehl(p, "stand", 1)
	_ich(p)
	spiel.alle("staende", [_staende_kurz()])


func _b_abraeumen(p: Dictionary, a: Array) -> void:
	var i := _stand_meiner(p)
	if i < 0 or a.is_empty():
		return
	var waren: Array = staende[i]["waren"]
	var j := int(a[0])
	if j == -1:
		if not waren.is_empty():
			_sag(p, "Räum zuerst deine Waren weg.", "nein")
			return
		staende[i] = {}
	elif j >= 0 and j < waren.size():
		var n := _gib(p, waren[j][0], int(waren[j][1]))
		waren[j][1] = int(waren[j][1]) - n
		if waren[j][1] <= 0:
			waren.remove_at(j)
	_ich(p)
	spiel.alle("staende", [_staende_kurz()])


func _b_standkauf(p: Dictionary, a: Array) -> void:
	if a.size() < 5:
		return
	var i := int(a[0])
	var j := int(a[1])
	if i < 0 or i >= staende.size() or staende[i].is_empty() or staende[i]["hash"] == p["hash"]:
		return
	var waren: Array = staende[i]["waren"]
	# Ware und Preis mitschicken: Hat sich der Stand geändert, gibt es keinen falschen Kauf
	if j < 0 or j >= waren.size() or waren[j][0] != str(a[3]) or int(waren[j][2]) != int(a[4]):
		return
	var n := mini(clampi(int(a[2]), 1, 99), int(waren[j][1]))
	n = mini(n, Daten.platz(p["k"]) - Daten.voll(p["k"]))
	n = mini(n, int(p["k"]["gold"]) / int(waren[j][2]))
	if n <= 0:
		_sag(p, "Zu wenig Gold oder Platz.", "nein")
		return
	_gold(p, -n * int(waren[j][2]))
	_gib(p, waren[j][0], n)
	_stand_verkauft(i, j, n, p["name"])
	_ich(p)


func _stand_verkauft(i: int, j: int, n: int, wer: String) -> void:
	var s: Dictionary = staende[i]
	var w: Array = s["waren"][j]
	var geld := n * int(w[2])
	w[1] = int(w[1]) - n
	if w[1] <= 0:
		s["waren"].remove_at(j)
	var da := false
	for q in spieler.values():
		if q["hash"] == s["hash"]:
			da = true
			_gold(q, geld)
			_sag(q, "%s kauft %s an deinem Stand: +%d Gold" % [wer, Daten.ware(w[0], n), geld], "gold")
			_ich(q)
	if not da and konten.has(s["hash"]):
		konten[s["hash"]]["kasse"] = int(konten[s["hash"]].get("kasse", 0)) + geld
	spiel.alle("staende", [_staende_kurz()])


func _kunden() -> void:
	## Dorfbewohner kaufen an den Ständen, je günstiger desto eher
	for i in staende.size():
		var s: Dictionary = staende[i]
		if s.is_empty():
			continue
		if Time.get_unix_time_from_system() > s["bis"] and s["waren"].is_empty():
			staende[i] = {}
			spiel.alle("staende", [_staende_kurz()])
			continue
		for j in s["waren"].size():
			var w: Array = s["waren"][j]
			var fair: float = Daten.WAREN[w[0]][2] * 1.15
			if zufall.randf() < 0.045 * clampf(2.2 - float(w[2]) / fair * 1.2, 0.0, 1.6):
				_stand_verkauft(i, j, 1, Daten.DORF[zufall.randi() % Daten.DORF.size()][0])
				break


# ======================================================================
# Handel von Hand zu Hand
# ======================================================================

func _b_handeln(p: Dictionary, a: Array) -> void:
	var q: Dictionary = spieler.get(int(a[0]) if a.size() else 0, {})
	if q.is_empty() or q == p or not _nah(p, q["pos"], 6.0) or not p["handel"].is_empty() or p["pranger"] > 0.0:
		return
	if not q["handel"].is_empty():
		_sag(p, "%s handelt gerade mit jemand anderem." % q["name"], "nein")
		return
	if q.get("anfrage", 0) == p["id"]:
		pass
	if p.get("angefragt_von", 0) == q["id"]:
		p["angefragt_von"] = 0
		p["handel"] = {"mit": q["id"], "ware": {}, "gold": 0, "ok": false}
		q["handel"] = {"mit": p["id"], "ware": {}, "gold": 0, "ok": false}
		_handel_zeigen(p, q)
		return
	q["angefragt_von"] = p["id"]
	spiel.an(q["id"], "anfrage", [p["id"], p["name"]])
	_sag(p, "Du fragst %s, ob ihr handeln wollt." % q["name"])


func _handel_zeigen(p: Dictionary, q: Dictionary) -> void:
	spiel.an(p["id"], "handel", [q["name"], p["handel"], q["handel"]])
	spiel.an(q["id"], "handel", [p["name"], q["handel"], p["handel"]])


func _b_bieten(p: Dictionary, a: Array) -> void:
	if p["handel"].is_empty() or a.size() < 2 or not a[0] is Dictionary:
		return
	var q: Dictionary = spieler.get(p["handel"]["mit"], {})
	if q.is_empty():
		return
	var ware := {}
	for w in a[0]:
		if Daten.WAREN.has(str(w)):
			var n := clampi(int(a[0][w]) if _zahl_ok(a[0][w]) else 0, 0, int(p["k"]["inv"].get(w, 0)))
			if n > 0:
				ware[str(w)] = n
	p["handel"]["ware"] = ware
	p["handel"]["gold"] = clampi(int(a[1]), 0, int(p["k"]["gold"]))
	# Jede Änderung hebt beide Zusagen auf (Schutz vor Tricks in letzter Sekunde)
	p["handel"]["ok"] = false
	q["handel"]["ok"] = false
	q["handel"]["frisch"] = zeit
	_handel_zeigen(p, q)


func _b_einverstanden(p: Dictionary, _a: Array) -> void:
	if p["handel"].is_empty():
		return
	var q: Dictionary = spieler.get(p["handel"]["mit"], {})
	if q.is_empty() or zeit - float(p["handel"].get("frisch", -9.0)) < 1.0:
		return
	p["handel"]["ok"] = true
	if not q["handel"]["ok"]:
		_handel_zeigen(p, q)
		return
	var hp: Dictionary = p["handel"]
	var hq: Dictionary = q["handel"]
	var np := 0
	var nq := 0
	for w in hp["ware"]:
		np += hp["ware"][w]
		if int(p["k"]["inv"].get(w, 0)) < hp["ware"][w]:
			_handel_ende(p, "Der Handel ist geplatzt.")
			return
	for w in hq["ware"]:
		nq += hq["ware"][w]
		if int(q["k"]["inv"].get(w, 0)) < hq["ware"][w]:
			_handel_ende(p, "Der Handel ist geplatzt.")
			return
	if int(p["k"]["gold"]) < hp["gold"] or int(q["k"]["gold"]) < hq["gold"] or Daten.voll(p["k"]) - np + nq > Daten.platz(p["k"]) or Daten.voll(q["k"]) - nq + np > Daten.platz(q["k"]):
		_handel_ende(p, "Zu wenig Platz oder Gold: Der Handel ist geplatzt.")
		return
	for w in hp["ware"]:
		_nimm(p, w, hp["ware"][w])
	for w in hq["ware"]:
		_nimm(q, w, hq["ware"][w])
	for w in hp["ware"]:
		_gib(q, w, hp["ware"][w])
	for w in hq["ware"]:
		_gib(p, w, hq["ware"][w])
	_gold(p, hq["gold"] - hp["gold"])
	_gold(q, hp["gold"] - hq["gold"])
	_handel_ende(p, "Handschlag! Der Handel gilt.")
	for x in [p, q]:
		_ich(x)
		spiel.an(x["id"], "klang", ["kaching"])


func _b_handelweg(p: Dictionary, _a: Array) -> void:
	_handel_ende(p, "%s hat den Handel abgebrochen." % p["name"])


func _handel_ende(p: Dictionary, text: String) -> void:
	if p["handel"].is_empty():
		return
	var q: Dictionary = spieler.get(p["handel"]["mit"], {})
	p["handel"] = {}
	spiel.an(p["id"], "handel", ["", {}, {}])
	_sag(p, text)
	if not q.is_empty():
		q["handel"] = {}
		spiel.an(q["id"], "handel", ["", {}, {}])
		_sag(q, text)


# ======================================================================
# Munkeln: Gerüchte, Anschlagbrett, Pranger
# ======================================================================

func _neue_lage() -> void:
	## Ein echtes Preis-Ereignis in der Zukunft. Wer davon hört, kann sich vorbereiten.
	var hs := ["kaethe", "hagen", "bodo", "runa"]
	var wer: String = hs[zufall.randi() % hs.size()]
	var ks: Array = Daten.HAENDLER[wer]["kauft"].keys()
	var w: String = ks[zufall.randi() % ks.size()]
	for l in lagen:
		if l["wer"] == wer and l["ware"] == w:
			return
	var ab := zeit + zufall.randf_range(100, 260)
	lagen.append({"typ": "preis", "wer": wer, "ware": w, "hoch": zufall.randf() < 0.72, "ab": ab, "bis": ab + 200.0, "kund": false})


func _stimmt(g: Dictionary) -> bool:
	if g["typ"] == "preis":
		for l in lagen:
			if l["wer"] == g["wer"] and l["ware"] == g["ware"] and l["hoch"] == g["hoch"] and not l.get("erlogen", false):
				return true
		return false
	if g["typ"] == "schatz":
		return int(g["wo"]) in schaetze
	return false


func _zufallsgeruecht(wahr: bool) -> Dictionary:
	if wahr:
		var l := lagen.filter(func(x): return not x.get("erlogen", false))
		if zufall.randf() < 0.35 and not schaetze.is_empty() or l.is_empty() and not schaetze.is_empty():
			return {"typ": "schatz", "wo": schaetze[zufall.randi() % schaetze.size()]}
		if not l.is_empty():
			var x: Dictionary = l[zufall.randi() % l.size()]
			return {"typ": "preis", "wer": x["wer"], "ware": x["ware"], "hoch": x["hoch"]}
	for i in 12:
		var g := {"typ": "schatz", "wo": zufall.randi() % Welt.VERSTECKE.size()}
		if zufall.randf() < 0.7:
			var wer: String = ["kaethe", "hagen", "bodo", "runa"][zufall.randi() % 4]
			var ks: Array = Daten.HAENDLER[wer]["kauft"].keys()
			g = {"typ": "preis", "wer": wer, "ware": ks[zufall.randi() % ks.size()], "hoch": zufall.randf() < 0.7}
		if not _stimmt(g):
			return g
	return {"typ": "schatz", "wo": 0}


func _b_lausch(p: Dictionary, a: Array) -> void:
	var n: Dictionary = npcs.get(int(a[0]) if a.size() else 0, {})
	if n.is_empty() or n["art"] not in ["dorf", "haendler", "troll"] or not _nah(p, n["pos"], 5.0) or p["pranger"] > 0.0:
		return
	if zeit < p.get("lausch_t", 0.0):
		return
	p["lausch_t"] = zeit + 2.5
	n["warte"] = maxf(n["warte"], 5.0)
	n["weg"] = []
	n["yaw"] = atan2(-(p["pos"].x - n["pos"].x), -(p["pos"].z - n["pos"].z)) if n["art"] != "haendler" else n["yaw"]
	n["pose"] = "whisper"
	if n["geruecht"].is_empty() or zeit > n["geruecht"]["bis"]:
		var wahr := zufall.randf() < 0.6
		var g := _zufallsgeruecht(wahr)
		n["geruecht"] = {"g": g, "bis": zeit + zufall.randf_range(80, 160), "leer": zufall.randf() < 0.22}
	if n["geruecht"]["leer"]:
		_sprechblase(n["id"], Daten.SMALLTALK[zufall.randi() % Daten.SMALLTALK.size()])
		_sag(p, "%s weiss gerade nichts Neues. Frag jemand anderen." % n["name"])
		return
	var g2: Dictionary = n["geruecht"]["g"]
	var text := Daten.geruecht_text(g2)
	# Je besser man munkelt, desto eher spürt man, ob es stimmt
	var s := _stufe(p, "munkel") + (6 if p["schwips"] > 0.0 else 0)
	var gefuehl := ""
	if zufall.randf() < 0.25 + s * 0.035:
		var richtig := zufall.randf() < 0.62 + s * 0.012
		gefuehl = "echt" if _stimmt(g2) == richtig else "faul"
	var neu := true
	for x in p["kennt"]:
		if x["text"] == text:
			neu = false
	if neu:
		p["kennt"].push_front({"text": text, "von": n["name"], "g": g2, "gefuehl": gefuehl})
		if p["kennt"].size() > 8:
			p["kennt"].pop_back()
		_xp(p, "munkel", 9)
		_zaehl(p, "lausch", 1)
	spiel.an(p["id"], "geruecht", [n["id"], n["name"], text, gefuehl])
	_ich(p)


func _brett() -> Array:
	var o: Array = []
	for z in zettel:
		o.append({"nr": z["nr"], "von": z["von"], "text": z["text"], "typ": z["g"].get("typ", "text"), "ja": z["ja"].size() + z["nja"], "nein": z["nein"].size() + z["nnein"], "rest": int(maxf(0.0, z["bis"] - zeit)), "hash": z["hash"].left(8), "ende": z.get("ende", "")})
	return o


func _anschlagen(h: String, von: String, g: Dictionary, text: String, dauer: float) -> Dictionary:
	var z := {"nr": _zettel_nr, "hash": h, "von": von, "g": g, "text": text, "wahr": _stimmt(g) if g.has("typ") else false, "ja": [], "nein": [], "nja": 0, "nnein": 0, "bis": zeit + dauer, "zug": zeit + 12.0}
	_zettel_nr += 1
	zettel.push_front(z)
	while zettel.size() > 12:
		zettel.pop_back()
	spiel.alle("brett", [_brett()])
	return z


func _npc_zettel() -> void:
	var von: String = Daten.DORF[zufall.randi() % Daten.DORF.size()][0]
	var g := _zufallsgeruecht(zufall.randf() < 0.55)
	_anschlagen("", von, g, Daten.geruecht_text(g), 200.0)


func _b_zettel(p: Dictionary, a: Array) -> void:
	if a.is_empty() or not a[0] is Dictionary or _ding_nah(p, "brett", 6.0) == "":
		return
	if zeit < p.get("zettel_t", -1.0):
		_sag(p, "Die Tinte muss erst trocknen. Noch %d Sekunden." % int(p["zettel_t"] - zeit), "nein")
		return
	for z in zettel:
		if z["hash"] == p["hash"] and not z.has("ende") and z["g"].has("typ"):
			if a[0].has("typ"):
				_sag(p, "Dein letztes Gerücht macht noch die Runde. Warte ab, was passiert.", "nein")
				return
	var e: Dictionary = a[0]
	var g := {}
	var text := ""
	match str(e.get("typ", "")):
		"preis":
			if not Daten.HAENDLER.has(str(e.get("wer", ""))) or not Daten.HAENDLER[str(e["wer"])].has("kauft") or not Daten.HAENDLER[str(e["wer"])]["kauft"].has(str(e.get("ware", ""))):
				return
			g = {"typ": "preis", "wer": str(e["wer"]), "ware": str(e["ware"]), "hoch": e.get("hoch", true) is bool and e.get("hoch", true)}
			text = Daten.geruecht_text(g)
		"schatz":
			g = {"typ": "schatz", "wo": clampi(int(e.get("wo", 0)) if _zahl_ok(e.get("wo", 0)) else 0, 0, Welt.VERSTECKE.size() - 1)}
			text = Daten.geruecht_text(g)
		_:
			text = Daten.sauber(str(e.get("text", "")), 120)
			if text.length() < 3:
				return
	p["zettel_t"] = zeit + (45.0 if g.is_empty() else 30.0)
	var z := _anschlagen(p["hash"], p["name"], g, text, 240.0 if g.has("typ") else 900.0)
	z["ansehen"] = float(p["k"]["ansehen"])
	z["stufe"] = _stufe(p, "munkel") + (6 if p["schwips"] > 0.0 else 0)
	_xp(p, "munkel", 12)
	_zaehl(p, "zettel", 1)
	_alle_sagen("%s hat einen Zettel ans Brett geklebt." % p["name"])
	spiel.statistik("note", p, {"kind": g.get("typ", "text"), "true": z["wahr"]})
	_ich(p)


func _b_stimme(p: Dictionary, a: Array) -> void:
	if a.size() < 2 or _ding_nah(p, "brett", 6.0) == "":
		return
	for z in zettel:
		if z["nr"] != int(a[0]) or z.has("ende"):
			continue
		if z["hash"] == p["hash"]:
			_sag(p, "Über den eigenen Zettel abstimmen? Netter Versuch.", "nein")
			return
		z["ja"].erase(p["hash"])
		z["nein"].erase(p["hash"])
		z["ja" if bool(a[1]) else "nein"].append(p["hash"])
		if not z.has("gezaehlt"):
			z["gezaehlt"] = []
		if not p["hash"] in z["gezaehlt"]:
			z["gezaehlt"].append(p["hash"])
			_zaehl(p, "stimme", 1)
		# Freie Zettel: genug Quatsch-Stimmen, und er fliegt weg
		if not z["g"].has("typ") and z["nein"].size() >= 3 and z["nein"].size() > z["ja"].size() * 2:
			zettel.erase(z)
		spiel.alle("brett", [_brett()])
		_ich(p)
		return


func _b_abreissen(p: Dictionary, a: Array) -> void:
	for z in zettel:
		if a.size() and z["nr"] == int(a[0]) and z["hash"] == p["hash"] and not z["g"].has("typ"):
			zettel.erase(z)
			spiel.alle("brett", [_brett()])
			return


func _spieler_von(h: String) -> Dictionary:
	for q in spieler.values():
		if q["hash"] == h:
			return q
	return {}


func _zettel_takt() -> void:
	var geaendert := false
	for z in zettel.duplicate():
		if z.has("ende"):
			if zeit > z["bis"] + 60.0:
				zettel.erase(z)
				geaendert = true
			continue
		if not z["g"].has("typ"):
			if zeit > z["bis"]:
				zettel.erase(z)
				geaendert = true
			continue
		# Auch das Dorf hat eine Meinung; wer Ansehen hat und gut munkelt, dem glaubt man
		if zeit > z["zug"]:
			z["zug"] = zeit + zufall.randf_range(18, 34)
			var glaub := 0.5 + (float(z.get("ansehen", 50.0)) - 50.0) * 0.004 + float(z.get("stufe", 5)) * 0.008
			glaub += 0.16 if z["wahr"] else -0.10
			if zufall.randf() < clampf(glaub, 0.1, 0.9):
				z["nja"] += 1
			else:
				z["nnein"] += 1
			geaendert = true
			# Geglaubter Unsinn bewegt die Preise: Das ist der Lohn der Lüge
			if not z["wahr"] and not z.has("wirkt") and z["g"]["typ"] == "preis" and z["nja"] + z["ja"].size() >= 2 and z["nja"] + z["ja"].size() > z["nnein"] + z["nein"].size():
				z["wirkt"] = true
				lagen.append({"typ": "preis", "wer": z["g"]["wer"], "ware": z["g"]["ware"], "hoch": z["g"]["hoch"], "ab": zeit, "bis": zeit + 120.0, "erlogen": true, "kund": true})
				var au := _spieler_von(z["hash"])
				if not au.is_empty():
					_sag(au, "Das Dorf glaubt dein Gerücht! %s zahlt jetzt %s für %s. Schnell!" % [Daten.HAENDLER[z["g"]["wer"]]["name"], "mehr" if z["g"]["hoch"] else "weniger", Daten.WAREN[z["g"]["ware"]][1]], "gut")
		if zeit > z["bis"]:
			_aufloesen(z)
			geaendert = true
	if geaendert:
		spiel.alle("brett", [_brett()])


func _aufloesen(z: Dictionary) -> void:
	var ja: int = z["ja"].size() + z["nja"]
	var nein: int = z["nein"].size() + z["nnein"]
	var au := _spieler_von(z["hash"])
	z["bis"] = zeit
	for h in z["ja" if z["wahr"] else "nein"]:
		var q := _spieler_von(h)
		if not q.is_empty():
			var lohn := 18 + _stufe(q, "munkel") * 2
			_gold(q, lohn)
			_xp(q, "munkel", 22)
			_sag(q, "Gutes Gespür! Der Zettel von %s war %s. +%d Gold" % [z["von"], "wahr" if z["wahr"] else "gelogen", lohn], "gold")
			_ich(q)
	for h in z["nein" if z["wahr"] else "ja"]:
		var q := _spieler_von(h)
		if not q.is_empty():
			_xp(q, "munkel", 4)
			_sag(q, "Reingefallen! Der Zettel von %s war %s." % [z["von"], "wahr" if z["wahr"] else "gelogen"], "nein")
	if z["wahr"]:
		z["ende"] = "STIMMT"
		if not au.is_empty():
			var lohn := 15 + ja * 6
			_gold(au, lohn)
			_ansehen(au, 6)
			_xp(au, "munkel", 30)
			_sag(au, "Dein Gerücht hat gestimmt! Das Dorf dankt: +%d Gold, Ansehen steigt." % lohn, "gold")
			_ich(au)
	elif nein > ja:
		z["ende"] = "GELOGEN"
		if not au.is_empty():
			_ansehen(au, -12)
			_ereignis_kund("%s wurde beim Lügen erwischt und muss an den Pranger!" % au["name"])
			_an_pranger(au, 20.0)
			_ich(au)
	else:
		z["ende"] = "ERFUNDEN"
		if not au.is_empty():
			var lohn := 20 + ja * 5
			_gold(au, lohn)
			_xp(au, "munkel", 45)
			_sag(au, "Alle haben es geglaubt, du Schlitzohr! +%d Gold" % lohn, "gold")
			_ich(au)


func _an_pranger(p: Dictionary, sek: float) -> void:
	_handel_ende(p, "Der Handel ist geplatzt.")
	_halt(p)
	var n := ""
	for x in landschaft_dinge:
		if landschaft_dinge[x]["art"] == "pranger":
			n = x
	var d: Dictionary = landschaft_dinge[n]
	p["pranger"] = sek
	p["pos"] = d["pos"] + Basis(Vector3.UP, d["yaw"]) * Vector3(0, 0, -0.34)
	p["pos"].y = 0.42
	p["yaw"] = d["yaw"] + PI
	p["pose"] = "pranger"
	p["tool"] = ""
	spiel.an(p["id"], "pranger", [sek, p["pos"], p["yaw"]])


func _frei(p: Dictionary) -> void:
	p["pranger"] = 0.0
	p["pose"] = "idle"
	p["pos"] = p["pos"] + Basis(Vector3.UP, p["yaw"]) * Vector3(0, 0, -2.3)
	p["pos"] = welt.schieben(Vector3(p["pos"].x, 0, p["pos"].z), 0.4)
	p["t_pos"] = zeit
	spiel.an(p["id"], "pranger", [0.0, p["pos"], p["yaw"]])


func _b_wirf(p: Dictionary, a: Array) -> void:
	var id := int(a[0]) if a.size() else 0
	var q: Dictionary = spieler.get(id, npcs.get(id, {}))
	if q.is_empty() or not _nah(p, q["pos"], 14.0) or p["pranger"] > 0.0 or zeit < p.get("wurf_t", 0.0):
		return
	var w := "tomate" if int(p["k"]["inv"].get("tomate", 0)) > 0 else "verkohlt"
	if not _nimm(p, w, 1):
		_sag(p, "Du hast nichts zum Werfen. Tomaten gibt es bei Käthe.", "nein")
		return
	p["wurf_t"] = zeit + 0.7
	p["pose"] = "throw"
	spiel.alle("wurf", [p["id"], q["id"], w])
	if float(q.get("pranger", 0.0)) > 0.0:
		_zaehl(p, "wurf", 1)
		_xp(p, "munkel", 5)
		_gold(q, 1)
		_sag(q, "Platsch! Immerhin liegt 1 Gold Trinkgeld dabei.", "gold")
		_ich(q)
	elif npcs.has(id) and q["art"] in ["dorf", "haendler"]:
		_sprechblase(id, ["He! Mein gutes Hemd!", "Frechheit!", "Die war noch gut!", "Das merke ich mir!"][zufall.randi() % 4])
		_ansehen(p, -1.5)
	_ich(p)


func _b_klau(p: Dictionary, a: Array) -> void:
	## Taschendiebstahl: schnelles Gold, aber wer erwischt wird, landet am Pranger
	var n: Dictionary = npcs.get(int(a[0]) if a.size() else 0, {})
	if n.is_empty() or n["art"] != "dorf" or not _nah(p, n["pos"], 4.0) or p["pranger"] > 0.0:
		return
	if zeit < p.get("klau_t", 0.0):
		_sag(p, "Zu auffällig. Warte einen Moment.", "nein")
		return
	p["klau_t"] = zeit + 5.0
	var s := _stufe(p, "munkel")
	var c: float = 0.56 + s * 0.008 - (0.35 if str(n["look"].get("art", "")) == "ritter" else 0.0)
	if zeit < n.get("wachsam", 0.0):
		c -= 0.3
	n["wachsam"] = zeit + 60.0
	if zufall.randf() < c:
		var g := zufall.randi_range(4, 11) + s / 3
		_gold(p, g)
		_xp(p, "munkel", 14)
		_sag(p, "Du ziehst %s %d Gold aus der Tasche. Psst!" % [n["name"], g], "gold")
		spiel.an(p["id"], "klang", ["kaching"])
	else:
		_ansehen(p, -9)
		_sprechblase(n["id"], "DIEB! Haltet den Dieb!")
		_ereignis_kund("%s wollte %s beklauen und landet am Pranger!" % [p["name"], n["name"]])
		_an_pranger(p, 18.0)
	_ich(p)


func _b_grab(p: Dictionary, _a: Array) -> void:
	if p["pranger"] > 0.0 or zeit < p.get("grab_t", 0.0):
		return
	p["grab_t"] = zeit + 3.0
	for i in Welt.VERSTECKE.size():
		var v: Vector2 = Welt.VERSTECKE[i][1]
		if _nah(p, Vector3(v.x, 0, v.y), 3.5):
			if i in schaetze:
				schaetze.erase(i)
				var g := zufall.randi_range(45, 110)
				_gold(p, g)
				_xp(p, "munkel", 40)
				var w: String = ["eintopf", "eisen", "holzente", "kaese"][zufall.randi() % 4]
				_gib(p, w, 1)
				spiel.an(p["id"], "schatz", [p["pos"]])
				_alle_sagen("%s hat %s einen Schatz ausgegraben: %d Gold!" % [p["name"], Welt.VERSTECKE[i][0], g])
				spiel.statistik("treasure", p, {"value": g})
			else:
				_sag(p, ["Nur Erde. Und ein beleidigter Regenwurm.", "Nichts. Da hat wohl jemand geflunkert.", "Ein alter Schuh. Nicht einmal deine Grösse."][zufall.randi() % 3], "nein")
			_ich(p)
			return


# ======================================================================
# Aufträge, Hausbau, Chat
# ======================================================================

func _auftrag_text(p: Dictionary) -> Array:
	var k: Dictionary = p["k"]
	var i := int(k["kette"])
	if i < Daten.EINSTIEG.size():
		var e: Array = Daten.EINSTIEG[i]
		return [e[0], int(k.get("stand", 0)), e[2], e[3], e[4], i + 1, Daten.EINSTIEG.size()]
	if k["auftrag"].is_empty():
		var j := zufall.randi() % Daten.AUFTRAEGE.size()
		k["auftrag"] = {"nr": j}
		k["stand"] = 0
	var a: Array = Daten.AUFTRAEGE[int(k["auftrag"]["nr"]) % Daten.AUFTRAEGE.size()]
	return [a[2] % a[1], int(k.get("stand", 0)), a[1], a[3], null, 0, 0]


func _zaehl(p: Dictionary, was: String, n: int) -> void:
	var k: Dictionary = p["k"]
	var i := int(k["kette"])
	var ziel := ""
	var soll := 0
	var gold := 0
	if i < Daten.EINSTIEG.size():
		ziel = Daten.EINSTIEG[i][1]
		soll = Daten.EINSTIEG[i][2]
		gold = Daten.EINSTIEG[i][3]
	elif not k["auftrag"].is_empty():
		var a: Array = Daten.AUFTRAEGE[int(k["auftrag"]["nr"]) % Daten.AUFTRAEGE.size()]
		ziel = a[0]
		soll = a[1]
		gold = a[3]
	if ziel != was:
		return
	k["stand"] = int(k.get("stand", 0)) + n
	if k["stand"] >= soll:
		k["stand"] = 0
		k["auftrag"] = {}
		if i < Daten.EINSTIEG.size():
			k["kette"] = i + 1
		_gold(p, gold)
		_ansehen(p, 2)
		spiel.an(p["id"], "geschafft", [gold, int(k["kette"]) == Daten.EINSTIEG.size() and i < Daten.EINSTIEG.size()])
		spiel.statistik("quest", p, {"nr": i, "what": was})


func _b_neuauftrag(p: Dictionary, _a: Array) -> void:
	if int(p["k"]["kette"]) >= Daten.EINSTIEG.size() and zeit > p.get("neu_t", 0.0):
		p["neu_t"] = zeit + 20.0
		p["k"]["auftrag"] = {}
		_ich(p)


func _b_bau(p: Dictionary, a: Array) -> void:
	if a.size() < 2 or _ding_nah(p, "bau", 8.0) == "":
		return
	var w := str(a[0])
	var soll: Dictionary = Daten.BAU[int(bau["stufe"])][1]
	if not soll.has(w):
		return
	var n := mini(mini(clampi(int(a[1]), 1, 99), int(soll[w]) - int(bau["lager"].get(w, 0))), int(p["k"]["inv"].get(w, 0)))
	if n <= 0 or not _nimm(p, w, n):
		return
	bau["lager"][w] = int(bau["lager"].get(w, 0)) + n
	var wert: int = Daten.WAREN[w][2] * n
	_gold(p, int(ceil(wert * 0.7)))
	_xp(p, "schmied", wert * 0.8)
	_ansehen(p, 0.25 * n)
	_zaehl(p, "bau", n)
	_sag(p, "Danke! %s verbaut: +%d Gold und Ansehen" % [Daten.ware(w, n), int(ceil(wert * 0.7))], "gold")
	var fertig := true
	for x in soll:
		if int(bau["lager"].get(x, 0)) < soll[x]:
			fertig = false
	if fertig:
		bau["lager"] = {}
		bau["stufe"] = int(bau["stufe"]) + 1
		if bau["stufe"] >= Daten.BAU.size():
			bau["stufe"] = 0
			bau["fertig"] = int(bau["fertig"]) + 1
			fest_bis = zeit + 480.0
			_ereignis_kund("Haus Nummer %d ist fertig! Dorffest: 8 Minuten doppelte Erfahrung für alle!" % int(bau["fertig"]))
			for q in spieler.values():
				_gold(q, 40)
				_ich(q)
		else:
			_ereignis_kund("Am Bauplatz geht es weiter: Jetzt kommt %s." % Daten.BAU[int(bau["stufe"])][0])
	spiel.alle("bau", [bau, _fest()])
	_ich(p)


func _fest() -> bool:
	return zeit < fest_bis


func _b_chat(p: Dictionary, a: Array) -> void:
	if a.is_empty() or zeit < p.get("chat_t", 0.0):
		return
	var t := Daten.sauber(str(a[0]), 120)
	if t == "":
		return
	p["chat_t"] = zeit + 0.8
	spiel.alle("chat", [p["id"], p["name"], t, "spieler"])
	_sprechblase(p["id"], t)


func _b_rang(p: Dictionary, _a: Array) -> void:
	var l: Array = []
	for k in konten.values():
		var s := 0
		for f in Daten.FAEHIG:
			s += Daten.stufe(float(k["xp"].get(f, 0)))
		l.append([k.get("name", "?"), s, int(k["gold"]), int(k["ansehen"])])
	l.sort_custom(func(x, y): return x[1] > y[1] or x[1] == y[1] and x[2] > y[2])
	spiel.an(p["id"], "rang", [l.slice(0, 20), spieler.size()])


# ======================================================================
# Bewohner, Tiere, Ereignisse
# ======================================================================

func _npc_takt(n: Dictionary, delta: float) -> void:
	if not n["weg"].is_empty():
		var z: Vector3 = n["weg"][0]
		var d := Vector3(z.x - n["pos"].x, 0, z.z - n["pos"].z)
		var l := d.length()
		var s: float = n["tempo"] * delta
		if l <= s:
			n["pos"] = Vector3(z.x, welt.hoehe(z.x, z.z), z.z)
			n["weg"].pop_front()
			if n["weg"].is_empty():
				n["pose"] = "idle"
				n["warte"] = zufall.randf_range(3, 14) if n["art"] == "dorf" else zufall.randf_range(0.3, 3.0)
		else:
			d /= l
			n["pos"] += d * s
			n["pos"].y = welt.hoehe(n["pos"].x, n["pos"].z)
			n["yaw"] = lerp_angle(n["yaw"], atan2(-d.x, -d.z), minf(1.0, delta * 9.0))
			n["pose"] = "run" if n["tempo"] > 2.6 else "walk"
		return
	n["warte"] -= delta
	if n["warte"] > 0.0 or n.get("steht", false) and n["art"] != "haendler":
		return
	match n["art"]:
		"haendler":
			n["warte"] = zufall.randf_range(7, 22)
			n["pose"] = ["talk", "idle", "stemm", "work"][zufall.randi() % 4]
			if zufall.randf() < 0.22 and not spieler.is_empty():
				_sprechblase(n["id"], Daten.HAENDLER[n["wer"]]["sagt"][zufall.randi() % 4])
		"dorf":
			if zufall.randf() < 0.3:
				n["warte"] = zufall.randf_range(4, 9)
				n["pose"] = "talk"
				if zufall.randf() < 0.35:
					_sprechblase(n["id"], Daten.SMALLTALK[zufall.randi() % Daten.SMALLTALK.size()])
			else:
				n["weg"] = welt.weg(n["pos"], _platz())
				n["warte"] = 4.0
		"huhn":
			n["tempo"] = 1.1
			n["weg"] = [welt.schieben(Vector3(clampf(n["pos"].x + zufall.randf_range(-3, 3), 24, 31), 0, clampf(n["pos"].z + zufall.randf_range(-3, 3), 19, 27)), 0.2)]
		"schwein":
			if n["daheim"]:
				n["tempo"] = 0.8
				n["weg"] = [welt.schieben(Vector3(zufall.randf_range(33, 40), 0, zufall.randf_range(25, 31.5)), 0.6)]
			else:
				_flucht(n)
		"ente":
			_flucht(n)


func _flucht(n: Dictionary) -> void:
	## Weg vom nächsten Spieler (Schweine folgen aber dem Salat)
	var bester := {}
	var bd := 11.0
	for p in spieler.values():
		var d := Vector2(p["pos"].x - n["pos"].x, p["pos"].z - n["pos"].z).length()
		if d < bd:
			bd = d
			bester = p
	var ziel := Vector3.ZERO
	if bester.is_empty():
		n["tempo"] = 2.0
		ziel = _platz()
		n["weg"] = welt.weg(n["pos"], ziel)
		return
	if n["art"] == "schwein" and int(bester["k"]["inv"].get("salat", 0)) > 0:
		n["tempo"] = 2.2
		n["weg"] = welt.weg(n["pos"], bester["pos"])
		return
	n["tempo"] = 4.3 if n["art"] == "schwein" else 5.0
	var fort := Vector2(n["pos"].x - bester["pos"].x, n["pos"].z - bester["pos"].z).normalized()
	for i in 10:
		var r := fort.rotated(zufall.randf_range(-1.3, 1.3)) * zufall.randf_range(5, 10)
		ziel = Vector3(clampf(n["pos"].x + r.x, -40, 45), 0, clampf(n["pos"].z + r.y, -30, 38))
		if welt.frei(ziel.x, ziel.z):
			break
	n["weg"] = welt.weg(n["pos"], ziel).slice(0, 3)


func _b_fang(p: Dictionary, a: Array) -> void:
	var id := int(a[0]) if a.size() else 0
	var n: Dictionary = npcs.get(id, {})
	if n.is_empty() or not _nah(p, n["pos"], 3.4) or p["pranger"] > 0.0 or zeit < p.get("fang_t", 0.0):
		return
	p["fang_t"] = zeit + 0.6
	if n["art"] == "schwein" and not n["daheim"]:
		if zufall.randf() < 0.3 and int(p["k"]["inv"].get("salat", 0)) == 0:
			_sag(p, "Flutsch! Das Schwein ist zu schnell. Salat würde helfen.", "nein")
			n["weg"] = []
			n["warte"] = 0.0
			return
		_nimm(p, "salat", 1)
		n["daheim"] = true
		n["weg"] = []
		n["pos"] = Vector3(36, 0, 28)
		_gold(p, 18)
		_ansehen(p, 3)
		_xp(p, "acker", 35)
		_zaehl(p, "fang", 1)
		_sag(p, "Schwein gefangen! +18 Gold, der Bauer strahlt.", "gold")
		_alle_sagen("%s hat ein Schwein zurückgebracht." % p["name"])
	elif n["art"] == "ente":
		npcs.erase(id)
		_alt.erase(id)
		spiel.alle("weg", [id])
		var g := zufall.randi_range(60, 120)
		_gold(p, g)
		_ansehen(p, 4)
		_zaehl(p, "fang", 1)
		_ereignis_kund("%s hat die goldene Ente erwischt: %d Gold!" % [p["name"], g])
	_ich(p)


func _b_fuettern(p: Dictionary, a: Array) -> void:
	## Der Troll will Essen; wer ihm etwas gibt, bekommt Wertvolles aus seiner Sammlung
	var w := str(a[0]) if a.size() else ""
	var t := {}
	for n in npcs.values():
		if n["art"] == "troll":
			t = n
	if t.is_empty() or not _nah(p, t["pos"], 6.0) or not Daten.WAREN.has(w) or Daten.WAREN[w][3] <= 0 or not _nimm(p, w, 1):
		return
	var wert: int = Daten.WAREN[w][2]
	if w == "verkohlt":
		_sprechblase(t["id"], "Mmmh! Knusprig wie bei Mama.")
		wert = 12
	else:
		_sprechblase(t["id"], ["Grummel mag das.", "Mehr!", "Du darfst weiterleben.", "Schmeckt nach Freundschaft."][zufall.randi() % 4])
	if t.get("hunger", 0) > 0:
		t["hunger"] -= 1
		_gold(p, wert * 2)
		_ansehen(p, 2)
		_sag(p, "Grummel zahlt gut: +%d Gold" % (wert * 2), "gold")
		if t["hunger"] <= 0:
			_ereignis_kund("Grummel ist satt! Er schläft wieder, und die Brücke ist sicher.")
	else:
		var g: String = ["stein", "erz", "pilz", "eiche"][zufall.randi() % 4]
		_gib(p, g, 1 + wert / 14)
		_sag(p, "Grummel gibt dir dafür: %s" % Daten.ware(g, 1 + wert / 14), "gut")
	_ich(p)


func _ereignis_los() -> void:
	match zufall.randi() % 4:
		0, 1:
			var n := 0
			for s in npcs.values():
				if s["art"] == "schwein" and s["daheim"] and n < 3:
					n += 1
					s["daheim"] = false
					s["pos"] = welt.schieben(Vector3(32 - n * 2.0, 0, 20.5 - n), 0.4)
					s["weg"] = welt.weg(s["pos"], Vector3(8 + n * 2, 0, 8 - n * 4))
					s["tempo"] = 3.6
			if n > 0:
				_ereignis_kund("Die Schweine sind los! Fang sie ein (Salat hilft).", Vector3(10, 0, 6))
		2:
			for e in npcs.values():
				if e["art"] == "ente":
					return
			var p := _platz()
			_npc("Goldene Ente", {}, p, 0.0, "ente", {"bis": zeit + 100.0, "warte": 0.0})
			spiel.alle("neu", [_steck(npcs[_naechster])])
			_ereignis_kund("Die goldene Ente ist vom Brunnen gehüpft! Wer fängt sie?", p)
		3:
			for t in npcs.values():
				if t["art"] == "troll":
					t["hunger"] = 5
					t["hunger_bis"] = zeit + 150.0
					_sprechblase(t["id"], "HUNGER!!!")
			_ereignis_kund("Grummel der Troll hat Hunger! Bring ihm Essen zur Brücke im Süden, er zahlt doppelt.", Vector3(6, 0, 58))


func _sekunde() -> void:
	for l in lagen.duplicate():
		if l["ab"] <= zeit and not l["kund"]:
			l["kund"] = true
			for n in npcs.values():
				if n.get("wer", "") == l["wer"]:
					_sprechblase(n["id"], "Heute zahle ich das Doppelte für %s!" % Daten.WAREN[l["ware"]][1] if l["hoch"] else "%s? Davon habe ich mehr als genug!" % Daten.WAREN[l["ware"]][1])
		if l["bis"] <= zeit:
			lagen.erase(l)
	if lagen.size() < 3 and zufall.randf() < 0.04:
		_neue_lage()
	if schaetze.size() < 2 and zufall.randf() < 0.008:
		var i := zufall.randi() % Welt.VERSTECKE.size()
		if not i in schaetze:
			schaetze.append(i)
	for m in markt:
		markt[m] = move_toward(markt[m], 1.0, 0.0022)
	_zettel_takt()
	_kunden()
	var offen := 0
	for z in zettel:
		if z["hash"] == "" and not z.has("ende"):
			offen += 1
	if offen < 3 and zufall.randf() < 0.03:
		_npc_zettel()
	for n in npcs.values():
		if n["art"] == "ente" and zeit > n["bis"]:
			npcs.erase(n["id"])
			_alt.erase(n["id"])
			spiel.alle("weg", [n["id"]])
			_alle_sagen("Die goldene Ente sitzt wieder auf dem Brunnen, als wäre nichts gewesen.")
			break
		if n["art"] == "troll" and n.get("hunger", 0) > 0 and zeit > n["hunger_bis"]:
			n["hunger"] = 0
			_alle_sagen("Grummel hat einen Stein gegessen. Auch gut.")


# ======================================================================
# Speichern
# ======================================================================

func sichern() -> void:
	if speicher == "":
		return
	var d := JSON.stringify({"konten": konten, "staende": staende, "bau": bau})
	var tmp := speicher + ".neu"
	var f := FileAccess.open(tmp, FileAccess.WRITE)
	if f == null:
		push_warning("Speichern geht nicht: " + speicher)
		return
	f.store_string(d)
	f.close()
	DirAccess.rename_absolute(tmp, speicher)


func _laden() -> void:
	if speicher == "" or not FileAccess.file_exists(speicher):
		return
	var d = JSON.parse_string(FileAccess.get_file_as_string(speicher))
	if not d is Dictionary:
		# kaputte Datei nie überschreiben
		DirAccess.copy_absolute(speicher, speicher + ".kaputt-%d" % int(Time.get_unix_time_from_system()))
		push_error("Spielstand unlesbar, Kopie angelegt")
		return
	konten = d.get("konten", {})
	var st: Array = d.get("staende", [])
	for i in mini(st.size(), staende.size()):
		staende[i] = st[i]
	bau = d.get("bau", bau)
