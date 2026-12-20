extends Node3D
## Wurzel des Spiels: verbindet Dienst (Regeln) und Spieler, dazu Kamera, Steuerung und alles Sichtbare.
## Auf dem Server läuft nur der Dienst. Allein gespielt laufen beide im selben Programm.

const GEHEN := 3.6
const RENNEN := 6.4

var dienst: Dienst                  # nur auf dem Server oder allein
var land: Landschaft
var welt: Welt
var ui: Oberflaeche
var kamera: Camera3D
var phase := "titel"                # titel, verbinden, dorf
var leute := {}                     # id → Wesen
var held: Wesen
var ich := {}                       # eigener Stand (Gold, Waren, Fähigkeiten …)
var ausdauer := 100.0
var staende: Array = []
var brett: Array = []
var bau := {}
var fest := false
var arbeit := ""                    # woran man gerade arbeitet
var arbeit_t := 0.0
var arbeit_d := 1.7
var geschwungen := false
var am_pranger := 0.0
var schwips := 0.0
var yaw := 0.0                      # Kamera
var neig := -0.27
var abstand := 5.4
var daumen := Vector2.ZERO          # Stick auf dem Handy
var daumen_renn := false
var nahes := {}                     # womit man gerade etwas tun kann
var aussehen := {}
var mein_name := ""
var _weg: Array = []
var _dann := Callable()
var _melden := 0.0
var _pose := 0
var _pose_t := 0.0
var _http: HTTPRequest
var _token := ""
var _ziel_pfeil: MeshInstance3D
var _klick_ring: MeshInstance3D
var _bau_netze := {}
var _waren_netze: Array = []
var _zettel_netze: Array = []
var _cam_ist := 5.4
var _schritt := 0.0
var _arbeit_ton := 0.0
var _allein := false
var _t := 0.0
var _bot_t := 0.0
var _erst := true


func _ready() -> void:
	multiplayer.peer_connected.connect(func(_id): pass)
	multiplayer.peer_disconnected.connect(_peer_weg)
	multiplayer.connected_to_server.connect(_verbunden)
	multiplayer.connection_failed.connect(func(): _trennen("Der Server ist nicht erreichbar."))
	multiplayer.server_disconnected.connect(func(): _trennen("Die Verbindung zum Server ist abgerissen."))
	if Net.dedicated:
		_server()
		return
	process_priority = 5
	var sonne := Licht.aufbauen(self, Net.touch)
	land = Landschaft.new()
	add_child(land)
	land.laden(Net.touch)
	var stimmung := Stimmung.new()
	add_child(stimmung)
	stimmung.aufbauen(land, Licht.sonne(sonne), land.rausch, Net.touch)
	welt = land.welt
	kamera = Camera3D.new()
	kamera.fov = 62
	kamera.far = 420
	kamera.near = 0.1
	add_child(kamera)
	_einstellungen()
	_zeiger()
	get_viewport().size_changed.connect(_groesse)
	_groesse()
	ui = Oberflaeche.new()
	ui.spiel = self
	var cl := CanvasLayer.new()
	add_child(cl)
	cl.add_child(ui)
	_titelfigur()
	Sfx.music(true)
	if Net.opt.has("name"):
		mein_name = Net.opt["name"]
	if Net.solo or Net.bot or Net.opt.has("join"):
		if mein_name == "":
			mein_name = "Testus"
		if Net.opt.has("join"):
			_beitreten(Net.opt["join"])
		else:
			allein()
	if Net.opt.has("shot") or Net.bot:
		_testen()


func _server() -> void:
	var sz: Node3D = (load("res://dorf/dorf.tscn") as PackedScene).instantiate()
	welt = Welt.new()
	welt.lesen(sz)
	var dinge := {}
	for n in sz.find_children("*", "Node3D", true, false):
		if n.has_meta("art"):
			dinge[str(n.name)] = n
	dienst = Dienst.new()
	dienst.spiel = self
	dienst.name = "Dienst"
	add_child(dienst)
	dienst.start(welt, dinge, Net.opt.get("save", ""))
	sz.free()
	var err := Net.host()
	if err != OK:
		push_error("Port %d geht nicht: %s" % [Net.port, error_string(err)])
		get_tree().quit(1)
		return
	print("Munkelbach läuft auf Port %d" % Net.port)
	statistik("server_start", {}, {"version": Daten.VERSION})
	get_tree().auto_accept_quit = false


func _notification(was: int) -> void:
	if was == NOTIFICATION_WM_CLOSE_REQUEST and dienst:
		dienst.sichern()
		get_tree().quit()


# ======================================================================
# Leitung: Befehle hin, Antworten zurück
# ======================================================================

func tu(cmd: String, args := []) -> void:
	if phase != "dorf" and cmd != "hallo":
		return
	if _allein:
		dienst.befehl(1, cmd, args)
	else:
		_s.rpc_id(1, cmd, args)


func an(id: int, cmd: String, args: Array) -> void:
	if _allein:
		_empfang(cmd, args.duplicate(true))
	elif id in multiplayer.get_peers():
		_c.rpc_id(id, cmd, args)


func alle(cmd: String, args: Array) -> void:
	for id in dienst.spieler:
		an(id, cmd, args)


func schnapp(id: int, d: PackedFloat32Array) -> void:
	if _allein:
		_lage(d)
	elif id in multiplayer.get_peers():
		_l.rpc_id(id, d)


@rpc("any_peer", "call_remote", "reliable")
func _s(cmd: String, args: Array) -> void:
	if dienst:
		dienst.befehl(multiplayer.get_remote_sender_id(), cmd.left(20), args)


@rpc("any_peer", "call_remote", "unreliable_ordered")
func _p(x: float, z: float, y: float, pose: int) -> void:
	if dienst:
		dienst.position(multiplayer.get_remote_sender_id(), x, z, y, pose)


@rpc("authority", "call_remote", "reliable")
func _c(cmd: String, args: Array) -> void:
	_empfang(cmd, args)


@rpc("authority", "call_remote", "unreliable_ordered")
func _l(d: PackedFloat32Array) -> void:
	_lage(d)


func _peer_weg(id: int) -> void:
	if dienst:
		dienst.weg(id)


func statistik(e: String, p: Dictionary, d: Dictionary) -> void:
	## Eine Zeile pro Ereignis für das Admin-Panel: Spitzname und zufällige Kennung, keine Adressen
	if not Net.dedicated or not Net.opt.has("stats"):
		return
	var z := {"t": int(Time.get_unix_time_from_system()), "e": e, "office": Net.port, "online": dienst.spieler.size()}
	if not p.is_empty():
		z.merge({"name": p["name"], "pid": p["hash"].left(16), "sid": "%s-%d" % [p["hash"].left(8), int(p["joined"])]})
	for k in d:
		if str(k) in ["platform", "lang", "screen"]:
			z[k] = str(d[k]).left(24)
		elif str(k) in ["touch", "version", "seconds", "points", "kind", "true", "value", "nr", "what"]:
			z[k] = d[k]
	if e == "join":
		z["version"] = Daten.VERSION
	var pf: String = Net.opt["stats"]
	var f := FileAccess.open(pf, FileAccess.READ_WRITE if FileAccess.file_exists(pf) else FileAccess.WRITE)
	if f:
		f.seek_end()
		f.store_line(JSON.stringify(z))


func _status() -> void:
	if not Net.opt.has("stats"):
		return
	var l: Array = []
	for p in dienst.spieler.values():
		l.append({"name": p["name"], "gold": int(p["k"]["gold"]), "since": int(p["joined"])})
	var f := FileAccess.open(str(Net.opt["stats"]).get_base_dir().path_join("status-%d.json" % Net.port), FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify({"t": int(Time.get_unix_time_from_system()), "version": Daten.VERSION, "players": l, "max": Daten.MAX_SPIELER}))


# ======================================================================
# Verbinden
# ======================================================================

func _einstellungen() -> void:
	var cfg := ConfigFile.new()
	cfg.load("user://munkelbach.cfg")
	_token = str(cfg.get_value("ich", "schluessel", ""))
	if _token.length() < 32 or Net.bot:
		_token = Crypto.new().generate_random_bytes(24).hex_encode()
	mein_name = str(cfg.get_value("ich", "name", ""))
	aussehen = cfg.get_value("ich", "aussehen", {"haut": 1, "haar": 0, "stoff": 0, "frisur": 0, "hut": 0, "bart": true, "art": "tunika"})
	if Net.bot:
		aussehen = Figur.zufall(randi())
		aussehen["frisur"] = randi() % 6
		aussehen["hut"] = randi() % 5
		aussehen["bart"] = randi() % 2 == 0


func merken() -> void:
	if Net.bot:
		return
	var cfg := ConfigFile.new()
	cfg.set_value("ich", "schluessel", _token)
	cfg.set_value("ich", "name", mein_name)
	cfg.set_value("ich", "aussehen", aussehen)
	cfg.save("user://munkelbach.cfg")


func online() -> void:
	merken()
	phase = "verbinden"
	if _http == null:
		_http = HTTPRequest.new()
		_http.timeout = 8.0
		add_child(_http)
		_http.request_completed.connect(_vermittelt)
	_http.cancel_request()
	if _http.request("%s/join?v=%d" % [Net.match_url(), Daten.VERSION]) != OK:
		_trennen("Der Server ist nicht erreichbar.")


func _vermittelt(erg: int, status: int, _h: PackedStringArray, body: PackedByteArray) -> void:
	if phase != "verbinden":
		return
	var d = JSON.parse_string(body.get_string_from_utf8()) if erg == HTTPRequest.RESULT_SUCCESS and status == 200 else null
	if not d is Dictionary:
		_trennen("Der Server ist nicht erreichbar.")
	elif not d.get("ok", false):
		_trennen(str(d.get("error", "Das hat nicht geklappt.")))
	else:
		_beitreten(str(d.get("url", "")))


func _beitreten(url: String) -> void:
	phase = "verbinden"
	if Net.join(url) != OK:
		_trennen("Der Server ist nicht erreichbar.")


func _verbunden() -> void:
	_s.rpc_id(1, "hallo", _hallo())


func _hallo() -> Array:
	var g := get_viewport().get_visible_rect().size
	return [_token, mein_name, aussehen, Daten.VERSION, {"platform": "bot" if Net.bot else OS.get_name().to_lower() + ("-touch" if Net.touch else ""), "lang": OS.get_locale_language(), "screen": "%dx%d" % [int(g.x), int(g.y)], "touch": Net.touch}]


func allein() -> void:
	merken()
	_allein = true
	dienst = Dienst.new()
	dienst.spiel = self
	add_child(dienst)
	dienst.start(welt, land.dinge, "" if Net.bot or Net.opt.has("shot") else "user://allein.json")
	dienst.befehl(1, "hallo", _hallo())


func verlassen() -> void:
	_trennen("")


func _trennen(text: String) -> void:
	if _allein and dienst:
		dienst.sichern()
		dienst.queue_free()
		dienst = null
	_allein = false
	Net.leave()
	phase = "titel"
	for w in leute.values():
		w.queue_free()
	leute.clear()
	held = null
	ich = {}
	arbeit = ""
	am_pranger = 0.0
	_weg = []
	ui.alles_zu()
	ui.titel(text)
	_titelfigur()
	if Net.bot:
		print("[Bot] getrennt: ", text)
		get_tree().quit(1)


# ======================================================================
# Nachrichten vom Dienst
# ======================================================================

func _empfang(cmd: String, a: Array) -> void:
	match cmd:
		"willkommen":
			phase = "dorf"
			for w in leute.values():
				w.queue_free()
			leute.clear()
			_figur_weg()
			set_meta("id", a[0])
			mein_name = a[1]
			yaw = 0.0
			ui.im_dorf(a[2])
		"neu":
			_neu(a[0])
		"weg":
			if leute.has(a[0]):
				leute[a[0]].queue_free()
				leute.erase(a[0])
		"ich":
			ich = a[0]
			ui.ich_neu()
		"meldung":
			ui.meldung(a[0], a[1])
			Sfx.play({"nein": "uhoh", "gold": "kaching", "gut": "ding"}.get(a[1], "pop"), -6.0)
		"chat":
			ui.chat(a[1], a[2], a[3])
		"blase":
			if leute.has(a[0]):
				leute[a[0]].sagt(a[1])
		"ausruf":
			ui.ausruf(a[0])
			Sfx.play("horn", -5.0)
			if a[1] is Vector3:
				ui.marke(a[1])
		"ding":
			_ding(a[0], a[1])
		"staende":
			staende = a[0]
			_stand_waren()
			ui.staende_neu()
		"brett":
			brett = a[0]
			_brett_zettel()
			ui.brett_neu()
		"bau":
			bau = a[0]
			fest = a[1]
			_bau_zeigen()
			ui.bau_neu()
		"xp":
			ui.xp(a[0], a[1])
		"stufe":
			ui.stufe(a[0], a[1])
			Sfx.play("end")
			if held:
				_funken(held.position + Vector3(0, 1, 0), Color("ffd257"), 26)
		"arbeit":
			arbeit = a[0]
			arbeit_d = maxf(a[1], 0.1)
			arbeit_t = a[1]
			geschwungen = false
			_arbeit_ton = 0.4
		"takt":
			arbeit_t = a[0]
			arbeit_d = a[0]
			geschwungen = false
		"fund":
			ui.fund(a[0], a[1], a[2])
			Sfx.play("splash" if a[0] in ["forelle", "hecht"] else "pop", -4.0)
		"laden":
			ui.laden(a[0], a[1], a[2])
		"gegessen":
			ausdauer = minf(100.0, ausdauer + a[1])
			if a[0] == "bier":
				schwips = 30.0
			Sfx.play("pop")
		"anfrage":
			ui.anfrage(a[0], a[1])
			Sfx.play("ding")
		"handel":
			ui.handel(a[0], a[1], a[2])
		"geruecht":
			ui.geruecht(a[1], a[2], a[3])
			Sfx.play("blatt")
		"pranger":
			am_pranger = a[0]
			_weg = []
			if held:
				held.position = a[1]
				held.rotation.y = a[2]
				held.figur.setze("pranger" if a[0] > 0.0 else "idle")
				yaw = a[2] + PI * 0.85 if a[0] > 0.0 else a[2]
			ui.pranger(a[0])
		"wurf":
			_wurf(a[0], a[1], a[2])
		"schatz":
			_funken(a[0] + Vector3(0, 0.5, 0), Color("ffd257"), 40)
			Sfx.play("jubel")
		"geschafft":
			ui.geschafft(a[0], a[1])
			Sfx.play("end")
		"klang":
			Sfx.play(a[0])
		"rang":
			ui.rang(a[0], a[1])
		"zurueck":
			if held:
				held.position = a[0]
				_weg = []
		"raus":
			_trennen(a[0])


func _neu(d: Array) -> void:
	if leute.has(d[0]):
		leute[d[0]].queue_free()
	var w := Wesen.new()
	add_child(w)
	w.bauen(d, Net.touch)
	leute[d[0]] = w
	if d[0] == get_meta("id", 0):
		w.selbst = true
		held = w
		if _allein and Net.opt.has("at"):
			var t: PackedStringArray = Net.opt["at"].split(",")
			held.position = welt.schieben(Vector3(float(t[0]), 0, float(t[1])))
			dienst.spieler[1]["pos"] = held.position
			if t.size() > 2:
				yaw = deg_to_rad(float(t[2]))


func _lage(d: PackedFloat32Array) -> void:
	for i in range(0, d.size() - 4, 5):
		var w: Wesen = leute.get(int(d[i]))
		if w == null:
			continue
		if w == held:
			# eigene Figur: nur Arbeitshaltung übernehmen
			var code := int(d[i + 4])
			var p: String = Dienst.POSEN[code % 32]
			if arbeit != "" and p in ["chop", "mine", "fish", "work", "hammer"]:
				held.figur.setze(p)
				held.figur.halten(Dienst.TOOLS[code / 32])
				held.ziel_yaw = d[i + 3]
			continue
		w.melden(d[i + 1], d[i + 2], d[i + 3], int(d[i + 4]))


func _ding(n: String, voll: bool) -> void:
	var k: Node3D = land.dinge.get(n)
	if k == null:
		return
	var st: Node3D = k.get_node_or_null("stumpf")
	if k is MeshInstance3D:
		if not k.has_meta("netz"):
			k.set_meta("netz", k.mesh)
		k.mesh = k.get_meta("netz") if voll else null
	if not voll and k.get_meta("art") in ["baum", "eiche", "stein", "erz"] and st == null:
		var m := MeshInstance3D.new()
		m.name = "stumpf"
		var holz: bool = k.get_meta("art") in ["baum", "eiche"]
		m.mesh = load("res://dorf/modelle/%s.res" % ("stumpf" if holz else "trittstein"))
		if k.get_meta("art") == "eiche":
			m.scale = Vector3.ONE * 1.5
		k.add_child(m)
		_funken(k.position + Vector3(0, 1.5, 0), Color("8fb64a") if holz else Color("b0a8a0"), 22)
		if holz and held and held.position.distance_to(k.position) < 30.0:
			_umfallen(k)
	elif voll and st:
		st.queue_free()
		k.scale *= 0.2
		create_tween().tween_property(k, "scale", k.scale * 5.0, 0.7).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


func _umfallen(k: Node3D) -> void:
	var m := MeshInstance3D.new()
	m.mesh = k.get_meta("netz")
	m.transform = k.transform
	add_child(m)
	var a := m.basis
	var achse := Vector3(randf() - 0.5, 0, randf() - 0.5).normalized()
	var t := create_tween()
	t.tween_method(func(w: float): m.basis = Basis(achse, w) * a, 0.0, PI * 0.48, 1.0).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
	t.tween_property(m, "scale", Vector3.ONE * 0.01, 0.35)
	t.tween_callback(m.queue_free)
	Sfx.play("chop")


func _funken(p: Vector3, farbe: Color, n: int) -> void:
	var f := land._teilchen(n, 0.9, 0.045, farbe, Color(farbe, 0.0))
	f.one_shot = true
	f.explosiveness = 0.9
	f.position = p
	f.direction = Vector3.UP
	f.spread = 75.0
	f.initial_velocity_min = 1.5
	f.initial_velocity_max = 4.0
	f.emitting = true
	get_tree().create_timer(1.6).timeout.connect(f.queue_free)


func _wurf(von: int, nach: int, w: String) -> void:
	if not leute.has(von) or not leute.has(nach):
		return
	var a: Wesen = leute[von]
	var b: Wesen = leute[nach]
	if a == held:
		_pose = 5
		_pose_t = 0.5
		held.figur.setze("throw")
	var m := MeshInstance3D.new()
	m.mesh = load("res://dorf/modelle/i_%s.res" % w)
	m.scale = Vector3.ONE * 0.6
	add_child(m)
	var p := a.position + Vector3(0, 1.5, 0)
	var t := create_tween()
	t.tween_method(func(k: float):
		if is_instance_valid(b):
			var z := b.position + Vector3(0, 1.45 * b.scale.y, 0)
			m.position = p.lerp(z, k) + Vector3(0, sin(k * PI) * 1.3, 0)
			m.rotation = Vector3(k * 9.0, k * 5.0, 0), 0.0, 1.0, 0.5)
	t.tween_callback(func():
		_funken(m.position, Color("d63b2d") if w == "tomate" else Color("2c2522"), 18)
		Sfx.play("splat")
		m.queue_free())


func _stand_waren() -> void:
	for m in _waren_netze:
		m.queue_free()
	_waren_netze.clear()
	for n in land.dinge:
		var k: Node3D = land.dinge[n]
		if k.get_meta("art") != "stand":
			continue
		var s: Dictionary = staende[int(k.get_meta("nr"))] if int(k.get_meta("nr")) < staende.size() else {}
		var i := 0
		for w in s.get("waren", []):
			for j in mini(3, int(w[1])):
				var m := MeshInstance3D.new()
				m.mesh = load("res://dorf/modelle/i_%s.res" % w[0])
				m.position = Vector3(-1.2 + i * 0.48 + (j % 2) * 0.12, 0.97, 0.15 + j * 0.2)
				m.rotation.y = j * 0.7
				m.scale = Vector3.ONE * 0.72
				if w[0] == "schwert":
					m.rotation = Vector3(0, 0, -PI / 2)
				k.add_child(m)
				_waren_netze.append(m)
			i += 1


func _brett_zettel() -> void:
	for m in _zettel_netze:
		m.queue_free()
	_zettel_netze.clear()
	var k: Node3D = null
	for n in land.dinge:
		if land.dinge[n].get_meta("art") == "brett":
			k = land.dinge[n]
	for i in brett.size():
		var m := MeshInstance3D.new()
		m.mesh = load("res://dorf/modelle/i_zettel.res")
		m.position = Vector3(-1.2 + (i % 6) * 0.47, 1.68 - (i / 6) * 0.66 + 0.03 * sin(i * 5.0), 0.06)
		m.rotation.z = 0.13 * sin(int(brett[i]["nr"]) * 3.7)
		k.add_child(m)
		_zettel_netze.append(m)


func _bau_zeigen() -> void:
	var f := int(bau.get("fertig", 0))
	for n in land.dinge:
		var k: Node3D = land.dinge[n]
		if k.get_meta("art") != "bau":
			continue
		var i := int(k.get_meta("nr"))
		var m := "fundament"
		if i == f % 3:
			m = "rohbau" if int(bau.get("stufe", 0)) == 2 else "fundament"
		elif i < f:
			m = ["haus_a", "haus_c", "haus_d"][i]
		if _bau_netze.get(n, "") != m:
			_bau_netze[n] = m
			k.mesh = load("res://dorf/modelle/%s.res" % m)
			k.position.y = Welt.boden(k.position.x, k.position.z) - (0.35 if m == "fundament" and not (i == f % 3 and int(bau.get("stufe", 0)) > 0) else 0.0)
			if phase == "dorf" and held:
				_funken(k.position + Vector3(0, 2, 0), Color("ffd257"), 40)


# ======================================================================
# Titelbild
# ======================================================================

var _puppe: Figur


func _titelfigur() -> void:
	_figur_weg()
	_puppe = Figur.new()
	add_child(_puppe)
	_puppe.position = Vector3(2.5, 0, 10.5)
	puppe_neu()


func puppe_neu() -> void:
	if _puppe:
		_puppe.bauen(aussehen.merged({"rucksack": true}))
		_puppe.rotation.y = PI + 0.12


func _figur_weg() -> void:
	if _puppe:
		_puppe.queue_free()
		_puppe = null


func _groesse() -> void:
	var g := DisplayServer.window_get_size()
	var w := get_window()
	if g.y > g.x:
		w.content_scale_size = Vector2i(620, 760)
	elif Net.touch:
		w.content_scale_size = Vector2i(980, 560)
	else:
		w.content_scale_size = Vector2i(1280, 720)


func _zeiger() -> void:
	var b := Bau.new()
	b.lathe("leuchten", Vector3.ZERO, [[0, 0], [0.2, 0.36], [0, 0.36]], Color("ffc93a"), 4)
	b.cyl("leuchten", Vector3(0, 0.36, 0), 0.08, 0.08, 0.28, Color("ffc93a"), 8)
	_ziel_pfeil = MeshInstance3D.new()
	_ziel_pfeil.mesh = b.commit()
	_ziel_pfeil.visible = false
	add_child(_ziel_pfeil)
	_klick_ring = MeshInstance3D.new()
	var t := TorusMesh.new()
	t.inner_radius = 0.26
	t.outer_radius = 0.34
	t.rings = 24
	t.ring_segments = 6
	_klick_ring.mesh = t
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.albedo_color = Color("ffd257")
	_klick_ring.material_override = m
	_klick_ring.visible = false
	add_child(_klick_ring)


# ======================================================================
# Jedes Bild
# ======================================================================

var _status_t := 0.0


func _process(delta: float) -> void:
	_t += delta
	if Net.dedicated:
		_status_t -= delta
		if _status_t <= 0.0:
			_status_t = 4.0
			_status()
		return
	if phase != "dorf" or held == null:
		var w := _t * 0.12
		var hochkant := get_viewport().get_visible_rect().size.x < get_viewport().get_visible_rect().size.y
		kamera.position = Vector3(2.5 + sin(w) * 0.25, 1.75, 14.4 if not hochkant else 16.8)
		kamera.look_at(Vector3(4.1 if not hochkant else 2.5, 1.35 if not hochkant else 0.25, 8.0))
		land.held(Vector3(2.5, 0, 10.5))
		return
	_bewegen(delta)
	_kamera(delta)
	_umgebung()
	_werkeln(delta)
	ui.takt(delta)
	land.held(held.position)
	for w in leute.values():
		if w.figur:
			w.figur.nah = w.position.distance_squared_to(held.position) < 500.0
	var a: Array = ich.get("auftrag", [])
	_ziel_pfeil.visible = a.size() > 4 and a[4] is Vector2 and Vector2(held.position.x, held.position.z).distance_to(a[4]) > 3.0
	if _ziel_pfeil.visible:
		_ziel_pfeil.position = Vector3(a[4].x, Welt.hoehe(a[4].x, a[4].y) + 3.2 + sin(_t * 3.0) * 0.2, a[4].y)
		_ziel_pfeil.rotation.y = _t * 2.0


func _bewegen(delta: float) -> void:
	if am_pranger > 0.0:
		am_pranger -= delta
		return
	var ein := Vector2.ZERO
	var renn := false
	if not ui.tippt():
		ein = Vector2(Input.get_axis("links", "rechts"), Input.get_axis("vor", "zurueck"))
		renn = Input.is_action_pressed("rennen")
	if daumen != Vector2.ZERO:
		ein = daumen
		renn = daumen_renn
	var v := Vector3.ZERO
	if ein.length() > 0.15:
		_weg = []
		_dann = Callable()
		v = Basis(Vector3.UP, yaw) * Vector3(ein.x, 0, ein.y).limit_length(1.0)
	elif not _weg.is_empty():
		var z: Vector3 = _weg[0]
		var d := Vector3(z.x - held.position.x, 0, z.z - held.position.z)
		if d.length() < 0.16:
			_weg.pop_front()
			if _weg.is_empty() and _dann.is_valid():
				var f := _dann
				_dann = Callable()
				f.call()
		else:
			v = d.normalized() * minf(1.0, d.length() * 4.0)
			renn = ausdauer > 12.0
	if schwips > 0.0:
		schwips -= delta
		v = v.rotated(Vector3.UP, sin(_t * 1.9) * 0.45)
	if renn and v.length() > 0.5 and ausdauer > 0.0:
		ausdauer = maxf(0.0, ausdauer - delta * 3.4)
	else:
		renn = false
		ausdauer = minf(100.0, ausdauer + delta * (5.0 if v == Vector3.ZERO else 2.2))
	var tempo := RENNEN if renn else GEHEN
	if v.length() > 0.1:
		var alt := held.position
		held.position = welt.gehen(alt, alt + v * tempo * delta)
		held.rotation.y = lerp_angle(held.rotation.y, atan2(-v.x, -v.z), 1.0 - exp(-delta * 12.0))
		_pose = 2 if renn else 1
		_pose_t = 0.0
		held.figur.speed = tempo * v.length()
		held.figur.halten("")
		held.figur.setze("run" if renn else "walk")
		# hängengeblieben?
		if not _weg.is_empty() and alt.distance_to(held.position) < tempo * delta * 0.1:
			_schritt += delta
			if _schritt > 0.6:
				_schritt = 0.0
				_weg = []
		if arbeit != "":
			arbeit = ""
			tu("halt")
	else:
		held.position.y = Welt.hoehe(held.position.x, held.position.z)
		_pose_t -= delta
		if arbeit != "":
			held.rotation.y = lerp_angle(held.rotation.y, held.ziel_yaw, 1.0 - exp(-delta * 9.0))
		elif _pose_t <= 0.0:
			_pose = 0
			held.figur.halten("")
			held.figur.setze("idle")
	_melden -= delta
	if _melden <= 0.0:
		_melden = 0.1
		if _allein:
			dienst.position(1, held.position.x, held.position.z, held.rotation.y, _pose)
		elif multiplayer.multiplayer_peer.get_connection_status() == MultiplayerPeer.CONNECTION_CONNECTED:
			_p.rpc_id(1, held.position.x, held.position.z, held.rotation.y, _pose)


func winken() -> void:
	_pose = 4
	_pose_t = 2.0
	held.figur.setze("cheer")


func _kamera(delta: float) -> void:
	# beim Laufen auf einem Weg dreht die Kamera langsam hinter die Figur
	if (not _weg.is_empty() or Net.touch and daumen.length() > 0.2) and ui.zieht < 0.0:
		var s := 0.9 if not _weg.is_empty() else 0.9 * absf(daumen.x)
		yaw = lerp_angle(yaw, held.rotation.y, 1.0 - exp(-delta * s))
	var kopf := held.position + Vector3(0, 1.55, 0)
	var r := Basis(Vector3.UP, yaw) * Basis(Vector3.RIGHT, neig)
	var hinten := r * Vector3(0, 0, 1)
	var l := abstand
	var d := 0.8
	while d < abstand:
		var p := kopf + hinten * d
		if p.y < Welt.hoehe(p.x, p.z) + 0.25 or p.y < 5.5 and im_haus(p.x, p.z):
			l = maxf(0.9, d - 0.35)
			break
		d += 0.2
	_cam_ist = minf(l, lerpf(_cam_ist, l, 1.0 - exp(-delta * 4.0)))
	kamera.position = kopf + hinten * _cam_ist + r * Vector3(0.35, 0.1, 0)
	kamera.basis = r
	if schwips > 0.0:
		kamera.rotate_object_local(Vector3.BACK, sin(_t * 1.3) * 0.05)
	held.visible = _cam_ist > 1.2


func im_haus(x: float, z: float) -> bool:
	for k in welt._zellen.get(Vector2i(int(floor(x / 8.0)), int(floor(z / 8.0))), []):
		var h: Vector2 = k[1]
		if h.x * h.y < 4.0:
			continue
		var d := Vector2(x, z) - (k[0] as Vector2)
		if absf(d.x * k[2] - d.y * k[3]) < h.x + 0.3 and absf(d.x * k[3] + d.y * k[2]) < h.y + 0.3:
			return true
	return false


func _werkeln(delta: float) -> void:
	if arbeit == "":
		return
	arbeit_t = maxf(0.0, arbeit_t - delta)
	_arbeit_ton -= delta
	if _arbeit_ton <= 0.0:
		var p: String = held.figur.pose
		_arbeit_ton = {"chop": 1.1, "mine": 1.1, "hammer": 0.8}.get(p, 1.6)
		match p:
			"chop":
				Sfx.play("chop", -5.0)
				_funken(held.position + held.basis * Vector3(0, 1.0, -0.9), Color("dcb27a"), 6)
			"mine":
				Sfx.play("mine", -8.0)
				_funken(held.position + held.basis * Vector3(0, 0.7, -0.9), Color("c9c0b4"), 6)
			"hammer":
				Sfx.play("hammer", -8.0)
				_funken(held.position + held.basis * Vector3(0, 1.0, -0.8), Color("ffb13d"), 8)
			"work":
				Sfx.play("brutzel" if arbeit.begins_with("~") else "blatt", -10.0)


func schwung() -> void:
	## Klick im goldenen Bereich gibt eine bessere Chance
	if arbeit == "" or arbeit.begins_with("~") or geschwungen:
		return
	geschwungen = true
	if arbeit_t / arbeit_d < 0.36 and arbeit_t / arbeit_d > 0.03:
		tu("schwung")
		ui.schwung_gut()
		Sfx.play("ding", -10.0)
	else:
		Sfx.play("click", -6.0)


# ======================================================================
# Womit kann man etwas tun?
# ======================================================================

func _umgebung() -> void:
	var best := {}
	var bw := 1e9
	var vor := held.basis * Vector3(0, 0, -1)
	if am_pranger <= 0.0:
		for k in _moeglich():
			var d := Vector3(k["pos"].x - held.position.x, 0, k["pos"].z - held.position.z)
			var l := d.length()
			if l > k["r"]:
				continue
			var w: float = l - vor.dot(d.normalized()) * 0.9 + k.get("rang", 0.0)
			if w < bw:
				bw = w
				best = k
	nahes = best


func _moeglich() -> Array:
	var o: Array = []
	for n in land.dinge:
		var k: Node3D = land.dinge[n]
		if absf(k.position.x - held.position.x) > 9.0 or absf(k.position.z - held.position.z) > 9.0:
			continue
		var e := _ding_info(n)
		if not e.is_empty():
			o.append(e)
	for w in leute.values():
		if w != held and w.position.distance_squared_to(held.position) < 30.0:
			var e := _wesen_info(w)
			if not e.is_empty():
				o.append(e)
	for v in Welt.VERSTECKE:
		var p := Vector3(v[1].x, 0, v[1].y)
		if Vector2(p.x - held.position.x, p.z - held.position.z).length() < 3.2:
			o.append({"typ": "grab", "text": "Hier graben", "pos": p, "r": 3.2, "hoch": 0.8, "rang": 1.5})
	return o


func _ding_info(n: String) -> Dictionary:
	var k: Node3D = land.dinge[n]
	var art: String = k.get_meta("art")
	var e := {"typ": "ding", "ding": n, "art": art, "pos": k.position, "r": 3.0, "hoch": 1.4}
	if Daten.ARTEN.has(art):
		if arbeit == n or k is MeshInstance3D and k.mesh == null:
			return {}
		e["text"] = Daten.ARTEN[art][8]
		e["r"] = 5.6 if art in ["fisch", "hechtplatz"] else 2.4
		e["stufe"] = [Daten.ARTEN[art][0], Daten.ARTEN[art][1]]
		return e
	match art:
		"koch", "esse", "werkbank":
			e["text"] = k.get_meta("name")
		"brett":
			e["text"] = "Anschlagbrett lesen"
			e["r"] = 3.6
			e["hoch"] = 2.4
		"stand":
			var i := int(k.get_meta("nr"))
			var s: Dictionary = staende[i] if i < staende.size() else {}
			e["text"] = "Freier Stand" if s.is_empty() else "Dein Stand" if s["name"] == mein_name else "Stand von %s" % s["name"]
			e["hoch"] = 2.6
		"bau":
			if int(k.get_meta("nr")) != int(bau.get("fertig", 0)) % 3:
				return {}
			e["text"] = "Beim Hausbau helfen"
			e["r"] = 6.4
			e["rang"] = 2.0
		_:
			return {}
	return e


func _wesen_info(w: Wesen) -> Dictionary:
	var e := {"typ": "wesen", "id": w.id, "pos": w.position, "r": 3.4, "hoch": w.hoch(), "text": w.nm}
	match w.art:
		"haendler":
			e["text"] = "Mit %s reden" % w.nm
			e["r"] = 4.2
		"dorf":
			e["text"] = w.nm
			e["rang"] = 0.8
		"spieler":
			e["text"] = "%s ansprechen" % w.nm if w.pose != "pranger" else "%s bewerfen!" % w.nm
			e["rang"] = 0.4
		"troll":
			e["text"] = "Grummel der Troll"
			e["r"] = 4.8
		"schwein":
			if w.position.x > 32.2 and w.position.x < 41.0 and w.position.z > 23.8:
				return {}
			e["text"] = "Schwein fangen"
			e["rang"] = -1.0
		"ente":
			e["text"] = "Ente fangen"
			e["rang"] = -1.0
		_:
			return {}
	return e


func benutzen(k := {}) -> void:
	if k.is_empty():
		k = nahes
	if k.is_empty() or am_pranger > 0.0:
		return
	Sfx.play("click", -6.0)
	if k["typ"] == "grab":
		held.figur.setze("work")
		_pose_t = 1.2
		tu("grab")
		return
	if k["typ"] == "wesen":
		var w: Wesen = leute.get(k["id"])
		if w == null:
			return
		match w.art:
			"schwein", "ente":
				tu("fang", [w.id])
			_:
				if w.pose == "pranger":
					tu("wirf", [w.id])
				else:
					ui.reden(w)
		return
	var art: String = k["art"]
	if Daten.ARTEN.has(art):
		tu("tu", [k["ding"]])
		return
	match art:
		"koch", "esse", "werkbank":
			ui.werkstatt(art, k["text"])
		"brett":
			ui.brett_auf()
		"stand":
			ui.stand(int(land.dinge[k["ding"]].get_meta("nr")))
		"bau":
			ui.bau_auf()


func hingehen(p: Vector3, dann := Callable(), nah := 0.0) -> void:
	if am_pranger > 0.0:
		return
	_weg = welt.weg(held.position, p)
	_dann = dann
	# vor dem Ziel stehen bleiben
	while nah > 0.0 and _weg.size() > 1 and (_weg[-2] as Vector3).distance_to(Vector3(p.x, 0, p.z)) < nah:
		_weg.pop_back()
	if _weg.is_empty() and dann.is_valid():
		_dann = Callable()
		dann.call()


func hin_und_tun(k: Dictionary) -> void:
	var p: Vector3 = k["pos"]
	if Vector2(p.x - held.position.x, p.z - held.position.z).length() < k["r"] * 0.9:
		benutzen(k)
	else:
		hingehen(p, func(): _angekommen(k), k["r"] * 0.8)


func _angekommen(k: Dictionary) -> void:
	if k["typ"] == "wesen":
		var w: Wesen = leute.get(k["id"])
		if w == null:
			return
		k["pos"] = w.position
	var p: Vector3 = k["pos"]
	var d := Vector2(p.x - held.position.x, p.z - held.position.z).length()
	if d < k["r"] + 0.8:
		benutzen(k)
	elif k["typ"] == "wesen" and d < 12.0:
		hin_und_tun(k)


func naechstes(art: String) -> void:
	## Schnellplatz: zum nächsten Baum, Fischplatz oder Felsen laufen und anfangen
	var best := ""
	var bd := 1e9
	var f: String = {"axt": "holz", "angel": "fisch", "hacke": "berg"}[art]
	var s := Daten.stufe(float(ich.get("xp", {}).get(f, 0)))
	for n in land.dinge:
		var k: Node3D = land.dinge[n]
		var a: String = k.get_meta("art")
		if not Daten.ARTEN.has(a) or Daten.ARTEN[a][0] != f or Daten.ARTEN[a][1] > s or k is MeshInstance3D and k.mesh == null or n == arbeit:
			continue
		# Wertvolleres darf etwas weiter weg sein
		var d: float = k.position.distance_to(held.position) - Daten.ARTEN[a][2] * 0.4
		if d < bd:
			bd = d
			best = n
	if best != "":
		hin_und_tun(_ding_info(best))


func antippen(pos: Vector2) -> void:
	## Klick in die Welt: erst schauen, ob etwas zum Benutzen darunter liegt, sonst hinlaufen
	if arbeit != "":
		schwung()
		if arbeit != "" and not arbeit.begins_with("~"):
			return
	var best := {}
	var bd := 1e9
	var kand: Array = []
	for n in land.dinge:
		if land.dinge[n].position.distance_squared_to(held.position) < 2600.0:
			kand.append(_ding_info(n))
	for w in leute.values():
		if w != held:
			kand.append(_wesen_info(w))
	for k in kand:
		if k.is_empty():
			continue
		var m: Vector3 = k["pos"] + Vector3(0, k["hoch"] * 0.5, 0)
		if kamera.is_position_behind(m):
			continue
		var s := kamera.unproject_position(m)
		var ab := kamera.position.distance_to(m)
		var r := clampf(900.0 / ab * maxf(0.6, k["hoch"] * 0.5), 22.0, 130.0)
		var d := s.distance_to(pos)
		if d < r and d / r + ab * 0.02 < bd:
			bd = d / r + ab * 0.02
			best = k
	if not best.is_empty():
		hin_und_tun(best)
		return
	var o := kamera.project_ray_origin(pos)
	var v := kamera.project_ray_normal(pos)
	var t := 0.5
	while t < 90.0:
		var p := o + v * t
		if p.y <= Welt.hoehe(p.x, p.z):
			hingehen(p)
			_klick_ring.position = p + Vector3(0, 0.06, 0)
			_klick_ring.visible = true
			_klick_ring.scale = Vector3.ONE
			var tw := create_tween()
			tw.tween_property(_klick_ring, "scale", Vector3.ONE * 0.1, 0.45)
			tw.tween_callback(func(): _klick_ring.visible = false)
			return
		t += 0.12 + t * 0.01


func drehen(d: Vector2) -> void:
	yaw -= d.x * 0.0052
	neig = clampf(neig - d.y * 0.004, -1.15, 0.22)


# ======================================================================
# Testen
# ======================================================================

func _testen() -> void:
	var dauer := float(Net.opt.get("wait", 6.0))
	while phase != "dorf" and (Net.opt.has("fenster") or Net.opt.has("ohne")):
		await get_tree().process_frame
	var ab := Time.get_ticks_msec()
	if Net.opt.has("fenster"):
		await get_tree().create_timer(dauer * 0.5).timeout
		ui.zum_testen(Net.opt["fenster"])
		dauer *= 0.5
	if Net.bot:
		# Der Bot spielt wie ein Mensch: fällt Holz (mit Schwung) und verkauft es dann bei Runa
		while Time.get_ticks_msec() - ab < dauer * 1000.0:
			await get_tree().create_timer(0.5).timeout
			if phase != "dorf" or ich.is_empty():
				continue
			if int(ich["inv"].get("holz", 0)) >= 4:
				for w in leute.values():
					if w.wer == "runa":
						if w.position.distance_to(held.position) < 3.2:
							tu("verkauf", ["runa", "holz", 50])
						elif _weg.is_empty():
							hingehen(w.position)
			elif arbeit != "":
				schwung()
			elif _weg.is_empty():
				naechstes("axt")
	else:
		await get_tree().create_timer(dauer).timeout
	if Net.opt.has("shot"):
		get_viewport().get_texture().get_image().save_png(Net.opt["shot"])
		print("Bild gespeichert, fps ", Engine.get_frames_per_second(), ", Aufrufe ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), ", Dreiecke ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME))
	if Net.bot:
		print("[Bot %s] Gold %s, Waren %s, Auftrag %s, Leute %d, %d s" % [mein_name, ich.get("gold"), ich.get("inv"), ich.get("auftrag"), leute.size(), (Time.get_ticks_msec() - ab) / 1000])
	get_tree().quit()
