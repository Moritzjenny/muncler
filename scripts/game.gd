extends Node
## Spiellogik «Muncler AG».
##
## Ein Arbeitstag (8–17 Uhr) dauert 8 Minuten. Alle Figuren sehen gleich aus: Kollegen (NPCs)
## und Mitspieler. Halte dich an deinen Tagesplan, spiel heimlich Streiche und lass dich nicht
## erwischen. Streiche gehen erst los, wenn ein Opfer hineintappt; bist du dann an deinem Platz,
## gibt es den Alibi-Bonus. Wer einen Mitspieler erkennt, kann ihn beim Chef verpetzen.
##
## Netzwerk: Ein Rechner ist die "Autorität" und rechnet alles (der Server, der Gastgeber oder
## beim Alleinspielen der eigene Rechner). Die anderen steuern nur ihre Figur und zeigen an,
## was die Autorität schickt.
##   _s_…  läuft auf der Autorität (kommt von einem Spieler)
##   _c_…  läuft bei den Spielern (kommt von der Autorität)

signal phase_changed
signal banner(text: String, color: Color)
signal log_added(text: String)
signal roster_changed
signal net_message(text: String)

const VERSION := 6
const MAX_PLAYERS := 8
const NpcScript := preload("res://scripts/npc.gd")
const ActorScript := preload("res://scripts/actor.gd")
const PlayerScript := preload("res://scripts/player.gd")
const GuideScript := preload("res://scripts/guide.gd")

# ---------- Balance ----------
const DAY_START := 480.0          # 08:00
const DAY_END := 1020.0           # 17:00
const DAY_SECONDS := 480.0        # echte Sekunden pro Arbeitstag
const NPC_COUNT := 16             # Kollegen an Pulten (dazu Chef und Empfang)
const ABSENCE_GRACE := 35.0       # so lange darf man fehlen, bevor es auffällt
const LOCKER_COOLDOWN := 40.0
const REFRESH_COOLDOWN := 30.0    # Kaffee/Znüni: senkt den Verdacht
const REPORT_HOLD := 1.6
const REPORT_COOLDOWN := 40.0
const REPORT_RANGE := 2.3
const SEE_RANGE := 9.0
const BOSS_RANGE := 13.0
const S_PRANK := 30.0             # Verdacht pro Sekunde beim Streich-Vorbereiten (pro Zeuge)
const S_SPRINT := 7.0
const S_JUMP := 10.0
const S_CARRY_BOSS := 6.0         # Chef sieht dich mit Furzkissen/Tacker
const S_ABSENT := 1.5
const BOSS_FACTOR := 2.5
const MEETINGS := [
	{"kind": "meetA", "start": 570.0, "end": 615.0},
	{"kind": "meetB", "start": 645.0, "end": 690.0},
	{"kind": "meetA", "start": 825.0, "end": 870.0},
	{"kind": "meetB", "start": 915.0, "end": 960.0},
]
const PRANKS := {
	"cushion": {"name": "Furzkissen", "pts": 120, "hold": 1.2, "sfx": "fart"},
	"coffee": {"name": "Salz im Kaffee", "pts": 80, "hold": 2.5, "sfx": "oops"},
	"pudding": {"name": "Tacker im Wackelpudding", "pts": 160, "hold": 2.0, "sfx": "oops"},
	"postit": {"name": "Post-it-Attacke", "pts": 90, "hold": 3.0, "sfx": "oops"},
	"poop": {"name": "Überraschung auf dem Chefpult", "pts": 300, "hold": 3.5, "sfx": "scream"},
}
const NAMES := ["Sandra", "Beat", "Reto", "Monika", "Urs", "Fabienne", "Jürg", "Priska", "Dani", "Corinne",
	"Thomas", "Nadine", "Marco", "Brigitte", "Stefan", "Andrea", "Pascal", "Ursula", "Heinz", "Melanie"]
const ACTIVITY_NAMES := {
	"desk": "Am Platz arbeiten", "meetA": "Meeting im Meetingraum A", "meetB": "Meeting im Meetingraum B",
	"coffee": "Kaffeepause in der Küche", "snack": "Znüni in der Küche", "chat": "Schwatzen in der Küche",
	"wc": "WC-Pause", "copy": "Kopieren im Kopierraum", "home": "Feierabend!",
	"wander": "Freie Pause – beweg dich, wie du willst",
}
const CARRY_CODES := {"": 0, "cushion": 1, "stapler": 2}

@onready var office = $"../Office"
@onready var npcs_root: Node3D = $"../NPCs"
@onready var players_root: Node3D = $"../Players"
@onready var fx_root: Node3D = $"../FX"

var phase := "menu"              # menu, connecting, lobby, day, end
var authority := true            # dieser Rechner rechnet das Spiel
var solo := false
var minute := DAY_START
var boss_angry := 0.0

# ---------- nur auf der Autorität ----------
var players := {}                # Peer-Nummer -> Spielerdaten
var npcs: Array = []
var boss = null
var sit_by_spot := {}            # Spot -> Peer-Nummer
var cushion_on := {}             # Spot -> wer es gelegt hat
var salt_left := 0
var salt_owner := 0
var pudding_owner := 0           # 0 = keine Falle
var postits := {}                # Pult -> wer es war
var poop_owner := 0
var _time := 0.0
var _snap_t := 0.0
var _me_t := 0.0
var _end_t := 0.0
var _dbg_t := 0.0
var _pos_t := 0.0
var _day_id := ""               # Kennung des laufenden Arbeitstags (für die Statistik)
var office_code := ""           # privates Büro: nur wer den Code hat, kommt rein
var public_office := false      # öffentliches Büro: kein Warteraum, der Tag läuft von selbst
var end_wait := 45.0            # so lange bleibt die Rangliste stehen
var _http: HTTPRequest = null

# ---------- bei jedem Spieler ----------
var my_slot := -1
var my_name := ""
var my_sched: Array = []
var my_desk_spot := -1
var me := {}                     # eigener Stand: Verdacht, Punkte …
var roster: Array = []           # [[slot, name], …]
var results: Array = []
var fired := false
var player = null                # eigene Figur
var guide = null                 # Wegweiser zu deinem Platz und Zielort (nur für dich)
var _net_latest := 0.0           # Zeitstempel der neusten Daten vom Server
var _net_clock := 0.0            # laufende Server-Zeit, gleichmässig mitgezählt
var puppets := {}                # slot -> Figur eines Mitspielers
var npc_nodes: Array = []        # alle Kollegen (auf der Autorität dasselbe wie npcs)
var boss_idx := -1
var _sent_hold := false
var _sent_report := false
var _state_t := 0.0
var _last_witnesses := 0


func _ready() -> void:
	_reset_me()
	multiplayer.peer_disconnected.connect(_on_peer_disconnected)
	multiplayer.connected_to_server.connect(_on_connected)
	multiplayer.connection_failed.connect(_on_connection_failed)
	multiplayer.server_disconnected.connect(_on_server_lost)
	await get_tree().process_frame
	if Net.dedicated:
		var err := Net.host()
		if err != OK:
			push_error("Server konnte nicht starten (Port %d belegt?)" % Net.port)
			get_tree().quit(1)
			return
		phase = "lobby"
		print("Server läuft auf Port %d" % Net.port)
		_stat("server_start", {"version": VERSION})
	elif Net.bot:
		if Net.solo:
			play_solo("Bot")
		else:
			var bot_name := "Bot%d" % (randi() % 90 + 10)
			if Net.mm_url != "":
				play_online(bot_name, Net.code, Net.code == "neu")
			else:
				join_game(Net.default_url(), bot_name)


func _reset_me() -> void:
	me = {"suspicion": 0.0, "points": 0, "at_place": true, "absent_t": 0.0, "carrying": 0, "hold": 0.0,
		"witnesses": 0, "prompt": "", "action": 0}


# ======================================================================
# Menü-Aktionen
# ======================================================================

func play_solo(nm: String) -> void:
	Net.leave()
	authority = true
	solo = true
	my_name = _clean_name(nm)
	players = {1: _new_player(1, my_name)}
	my_slot = players[1].slot
	start_day()


func host_game(nm: String) -> void:
	Net.leave()
	if Net.host() != OK:
		net_message.emit("Konnte keinen Server starten (Port %d belegt?)." % Net.port)
		return
	authority = true
	solo = false
	my_name = _clean_name(nm)
	players = {1: _new_player(1, my_name)}
	my_slot = players[1].slot
	_goto_lobby()


## Über den Vermittler ins nächste freie Büro (ohne Code), in ein privates Büro (mit Code)
## oder ein neues privates Büro eröffnen (create).
func play_online(nm: String, code := "", create := false) -> void:
	Net.leave()
	_clear_world()
	players.clear()
	solo = false
	my_name = _clean_name(nm)
	office_code = ""
	phase = "connecting"
	phase_changed.emit()
	if _http == null:
		_http = HTTPRequest.new()
		_http.timeout = 8.0
		add_child(_http)
		_http.request_completed.connect(_on_match)
	_http.cancel_request()
	var url := "%s/%s?v=%d" % [Net.match_url(), "new" if create else "join", VERSION]
	if code != "":
		url += "&code=" + Net.clean_code(code)
	if _http.request(url) != OK:
		leave()
		net_message.emit("Der Server ist nicht erreichbar.")


func _on_match(result: int, status: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
	if phase != "connecting":
		return
	var d = JSON.parse_string(body.get_string_from_utf8()) if result == HTTPRequest.RESULT_SUCCESS and status == 200 else null
	if not d is Dictionary:
		leave()
		net_message.emit("Der Server ist nicht erreichbar.")
		return
	if not d.get("ok", false):
		leave()
		net_message.emit(str(d.get("error", "Das hat nicht geklappt.")))
		return
	var nm := my_name
	join_game(str(d.get("url", "")), nm)
	office_code = Net.clean_code(str(d.get("code", "")))


func join_game(url: String, nm: String) -> void:
	Net.leave()
	_clear_world()
	players.clear()
	authority = false
	solo = false
	my_name = _clean_name(nm)
	if Net.join(url) != OK:
		leave()
		net_message.emit("Ungültige Adresse: %s" % url)
		return
	phase = "connecting"
	phase_changed.emit()


func leave() -> void:
	if _http:
		_http.cancel_request()
	office_code = ""
	public_office = false
	Net.leave()
	_clear_world()
	players.clear()
	roster.clear()
	authority = true
	solo = false
	phase = "menu"
	phase_changed.emit()


func request_start() -> void:
	_srv("_s_start")


func _on_connected() -> void:
	_s_hello.rpc_id(1, my_name, VERSION, _client_info())


## Ein paar Angaben für die Statistik: eine zufällige Kennung, die im Browser bzw. auf dem
## Rechner gespeichert bleibt (so erkennt die Auswertung Wiederkehrer), Plattform, Sprache, Fenster.
func _client_info() -> Dictionary:
	var pid := ""
	if not Net.bot:
		var cfg := ConfigFile.new()
		cfg.load("user://einstellungen.cfg")
		pid = str(cfg.get_value("spieler", "kennung", ""))
		if pid.length() != 16:
			pid = "%08x%08x" % [randi(), randi()]
			cfg.set_value("spieler", "kennung", pid)
			cfg.save("user://einstellungen.cfg")
	var size := get_viewport().get_visible_rect().size
	return {"pid": pid, "code": office_code if office_code != "" else Net.code,
		"platform": "bot" if Net.bot else OS.get_name().to_lower(), "lang": OS.get_locale_language(),
		"screen": "%dx%d" % [int(size.x), int(size.y)], "touch": DisplayServer.is_touchscreen_available()}


func _on_connection_failed() -> void:
	leave()
	net_message.emit("Der Server ist nicht erreichbar.")


func _on_server_lost() -> void:
	if authority:
		return
	leave()
	net_message.emit("Verbindung zum Server verloren.")


func _clean_name(nm: String) -> String:
	var s := nm.replace("\n", " ").replace("[", "").replace("]", "").strip_edges().left(14)
	return s if s != "" else "Neuling"


# ======================================================================
# Senden (mit Abkürzung, wenn Sender und Empfänger derselbe Rechner sind)
# ======================================================================

## An einen Spieler (Peer-Nummer 1 = die eigene Figur auf der Autorität)
func _to(peer: int, method: StringName, args: Array = []) -> void:
	if peer == 1:
		callv(method, args)
	elif peer in multiplayer.get_peers():
		callv("rpc_id", [peer, method] + args)


func _all(method: StringName, args: Array = []) -> void:
	for id in players.keys():
		_to(id, method, args)


## An alle Spieler auf anderen Rechnern
func _remote(method: StringName, args: Array = []) -> void:
	for id in players.keys():
		if id != 1:
			_to(id, method, args)


## Vom Spieler an die Autorität
func _srv(method: StringName, args: Array = []) -> void:
	if authority:
		callv(method, args)
	elif multiplayer.multiplayer_peer.get_connection_status() == MultiplayerPeer.CONNECTION_CONNECTED:
		callv("rpc_id", [1, method] + args)


func _sender():
	var id := multiplayer.get_remote_sender_id()
	return players.get(id if id != 0 else 1)


# ======================================================================
# Spieler kommen und gehen (Autorität)
# ======================================================================

func _new_player(id: int, nm: String) -> Dictionary:
	var used: Array = []
	for q in players.values():
		used.append(q.slot)
	var slot := 0
	while slot in used:
		slot += 1
	return {"id": id, "slot": slot, "nm": nm, "joined": Time.get_unix_time_from_system(), "pid": "", "sid": "", "st": {},
		"last_pos": Vector3.ZERO, "was_floor": true,
		"pos": Vector3.ZERO, "yaw": 0.0, "on_floor": true, "sprinting": false,
		"in_day": false, "played": false, "fired": false, "color": Color.WHITE, "acc": [], "acc_color": Color.WHITE,
		"desk_spot": -1, "sched": [], "suspicion": 0.0, "points": 0, "pranks": [], "reports": 0,
		"absent_t": 0.0, "at_place": true, "warned": false, "carrying": "", "sit_spot": -1,
		"hold": false, "hold_t": 0.0, "report": false, "report_t": 0.0, "report_ready": 0.0,
		"locker_ready": 0.0, "refresh_ready": 0.0, "busy_t": 0.0, "busy_action": 0,
		"action": 0, "prompt": "", "ratio": 0.0, "witnesses": 0}


func _roster() -> Array:
	var out: Array = []
	for q in players.values():
		out.append([q.slot, q.nm])
	out.sort_custom(func(a, b): return a[0] < b[0])
	return out


@rpc("any_peer", "call_remote", "reliable")
func _s_hello(nm: String, version: int, info: Dictionary = {}) -> void:
	var id := multiplayer.get_remote_sender_id()
	if not authority or id == 0 or players.has(id):
		return
	if version != VERSION:
		_stat("kick", {"reason": "version", "version": version})
		_kick(id, "Es gibt eine neue Version. Bitte die Seite neu laden.")
		return
	if Net.dedicated:
		# Wer zuerst kommt, legt fest, was für ein Büro das ist: mit Code privat, ohne Code öffentlich
		var code := Net.clean_code(str(info.get("code", "")))
		if players.is_empty():
			office_code = code
			public_office = code == ""
		elif code != office_code:
			_stat("kick", {"reason": "code"})
			_kick(id, "Dieses Büro ist privat." if code == "" else "Dieses Büro gibt es nicht mehr.")
			return
	if players.size() >= MAX_PLAYERS:
		_stat("kick", {"reason": "full"})
		_kick(id, "Das Büro ist voll (%d Spieler). Versuch es später nochmals." % MAX_PLAYERS)
		return
	var p := _new_player(id, _clean_name(nm))
	var pid := str(info.get("pid", "")).to_lower()
	p.pid = pid if pid.length() == 16 and pid.is_valid_hex_number() else ""
	p.sid = "%x%04x" % [int(Time.get_unix_time_from_system()), randi() % 65536]
	players[id] = p
	print("[+] %s (Platz %d), jetzt %d Spieler" % [p.nm, p.slot, players.size()])
	_pstat(p, "join", {"platform": str(info.get("platform", "")).left(12), "lang": str(info.get("lang", "")).left(5),
		"screen": str(info.get("screen", "")).left(11), "touch": bool(info.get("touch", false)), "version": version,
		"private": office_code != ""})
	_c_welcome.rpc_id(id, p.slot, p.nm, office_code, public_office)
	_write_status()
	_all("_c_roster", [_roster()])
	if phase == "day":
		_join_running_day(p)
	elif public_office and phase == "lobby":
		start_day()
	else:
		_to(id, "_c_lobby", [_roster()])


func _kick(id: int, why: String) -> void:
	_c_kick.rpc_id(id, why)
	get_tree().create_timer(0.6).timeout.connect(func():
		if multiplayer.multiplayer_peer is WebSocketMultiplayerPeer:
			multiplayer.multiplayer_peer.disconnect_peer(id))


func _on_peer_disconnected(id: int) -> void:
	if not authority or not players.has(id):
		return
	var p: Dictionary = players[id]
	print("[-] %s" % p.nm)
	_summary(p, "left")
	_pstat(p, "leave", {"seconds": int(Time.get_unix_time_from_system() - p.joined), "points": p.points})
	_free_seat(p)
	if p.desk_spot >= 0:
		office.desks[office.spots[p.desk_spot]["desk"]]["owner"] = null
	players.erase(id)
	_status_t = 0.0
	_all("_c_player_gone", [p.slot])
	_all("_c_roster", [_roster()])
	if players.is_empty():
		_clear_world()
		phase = "lobby"
		office_code = ""
		public_office = false
	elif phase == "day" and not _anyone_in_day():
		_end_day()


@rpc("authority", "call_remote", "reliable")
func _c_welcome(slot: int, nm: String, code := "", is_public := false) -> void:
	my_slot = slot
	my_name = nm
	office_code = code
	public_office = is_public
	if Net.bot:
		print("[Bot %s] im Büro: Code «%s», öffentlich %s" % [nm, code, is_public])


@rpc("authority", "call_remote", "reliable")
func _c_kick(why: String) -> void:
	leave()
	net_message.emit(why)
	if Net.bot:
		print("[Bot] abgewiesen: %s" % why)
		get_tree().quit()


@rpc("authority", "call_remote", "reliable")
func _c_roster(list: Array) -> void:
	roster = list
	roster_changed.emit()


@rpc("authority", "call_remote", "reliable")
func _c_lobby(list: Array) -> void:
	roster = list
	if not authority:
		_clear_world()
	phase = "lobby"
	phase_changed.emit()
	roster_changed.emit()


func _goto_lobby() -> void:
	_clear_world()
	phase = "lobby"
	_all("_c_lobby", [_roster()])


@rpc("any_peer", "call_remote", "reliable")
func _s_start() -> void:
	if authority and not public_office and (phase == "lobby" or phase == "end") and _sender() != null:
		start_day()


# ======================================================================
# Tag starten
# ======================================================================

func _clear_world() -> void:
	for n in npc_nodes:
		n.queue_free()
	npc_nodes.clear()
	npcs.clear()
	boss = null
	boss_idx = -1
	for s in puppets:
		puppets[s].queue_free()
	puppets.clear()
	if player:
		player.queue_free()
		player = null
	if guide:
		guide.queue_free()
		guide = null
	_net_latest = 0.0
	_net_clock = 0.0
	for s in office.spots:
		s["occupant"] = null
	for sid in office.cushions:
		office.set_cushion(sid, false)
	for d in office.desks:
		office.set_postit(d["id"], false)
		office.set_stapler(d["id"], true)
		d["owner"] = null
	office.set_poop(false)
	sit_by_spot.clear()
	cushion_on.clear()
	postits.clear()
	salt_left = 0
	pudding_owner = 0
	poop_owner = 0
	boss_angry = 0.0
	fired = false
	_reset_me()


func _random_acc() -> Array:
	var a: Array = []
	var pool: Array = range(Blob.ACC_COUNT)
	pool.shuffle()
	for i in randi() % 3:
		a.append(pool[i])
	return a


func start_day() -> void:
	_clear_world()
	minute = DAY_START
	_time = 0.0
	_day_id = "%x%02x" % [int(Time.get_unix_time_from_system()), Net.port % 256]
	var desk_spots: Array = office.by_kind["desk"].duplicate()
	desk_spots.shuffle()
	for p in players.values():
		_enter_day(p, desk_spots.pop_back(), false)

	var names: Array = NAMES.duplicate()
	names.shuffle()
	var meeting_people: Array = []
	for m in MEETINGS:
		var ids: Array = range(NPC_COUNT)
		ids.shuffle()
		meeting_people.append(ids.slice(0, 5))
	for i in NPC_COUNT:
		var mine: Array = []
		for mi in MEETINGS.size():
			if i in meeting_people[mi]:
				mine.append(MEETINGS[mi])
		var n = _make_npc(names[i], Look.BODY_COLORS.pick_random(), _random_acc(), Color.from_hsv(randf(), 0.42, 0.88), false)
		n.desk_spot = desk_spots[i]
		office.desks[office.spots[n.desk_spot]["desk"]]["owner"] = n
		# Gut die Hälfte sitzt schon am Platz, wenn der Tag beginnt (wie die Spieler), der Rest kommt aus dem Lift
		var early := randf() < 0.55
		n.schedule = _gen_schedule(DAY_START if early else DAY_START + randf_range(2.0, 40.0), mine, false)
		if early:
			n.start_at_desk()
	var rec = _make_npc(names[NPC_COUNT], Color("ffafcc"), [1, 2], Color("cdb4db"), false)
	rec.schedule = [{"start": DAY_START, "kind": "reception"}, {"start": 690.0, "kind": "coffee"},
		{"start": 700.0, "kind": "reception"}, {"start": 870.0, "kind": "wc"}, {"start": 880.0, "kind": "reception"},
		{"start": DAY_END, "kind": "home"}]
	boss = _make_npc("Herr Brunner", Color("5c677d"), [0, 1], Color("d62828"), true)
	boss.schedule = _gen_schedule(DAY_START + 50.0, [MEETINGS[0], MEETINGS[2]], true)
	boss_idx = boss.idx

	phase = "day"
	var names_in: Array = []
	for p in players.values():
		names_in.append(p.nm)
		_to(p.id, "_c_day", [_day_setup(p)])
	print("[Tag] startet mit %d Spieler(n): %s" % [players.size(), ", ".join(names_in)])
	_stat("day_start", {"players": names_in, "npcs": npcs.size(), "private": office_code != ""})


func _make_npc(nm: String, color: Color, acc: Array, acc_color: Color, is_boss: bool):
	var npc = NpcScript.new()
	npc.office = office
	npc.game = self
	npc.idx = npcs.size()
	npcs_root.add_child(npc)
	npc.setup(nm, color, acc, acc_color, is_boss)
	npc.set_meta("look", [color, acc, acc_color, is_boss])
	npcs.append(npc)
	npc_nodes.append(npc)
	return npc


## Ein Spieler bekommt Aussehen, Pult und Tagesplan
func _enter_day(p: Dictionary, desk_spot: int, late: bool) -> void:
	p.color = Look.BODY_COLORS.pick_random()
	p.acc = _random_acc()
	p.acc_color = Color.from_hsv(randf(), 0.42, 0.88)
	p.desk_spot = desk_spot
	office.desks[office.spots[desk_spot]["desk"]]["owner"] = p.id
	var my_meetings: Array = []
	for m in [MEETINGS[randi() % 2], MEETINGS[2 + randi() % 2]]:
		if m["start"] > minute + 20.0 and (my_meetings.is_empty() or randf() < 0.6):
			my_meetings.append(m)
	p.sched = _gen_schedule(maxf(minute, DAY_START), my_meetings, false)
	p.in_day = false
	p.sit_spot = -1
	if late:
		# Wer später kommt, taucht dort auf, wo gerade kein Mitspieler hinsieht
		p.pos = _hidden_spawn()
		p.yaw = randf() * TAU
	else:
		# Zum Tagesbeginn sitzen alle Spieler schon an ihrem Platz: niemand sieht, wer «neu hereinkommt»
		var seat: Dictionary = office.spots[desk_spot]
		p.pos = seat["pos"]
		p.yaw = seat["yaw"]
		p.sit_spot = desk_spot
		sit_by_spot[desk_spot] = p.id
	p.in_day = true
	p.played = true
	p.fired = false
	p.suspicion = 0.0
	p.points = 0
	p.pranks = []
	p.reports = 0
	p.absent_t = -20.0 if late else 0.0   # wer zu spät kommt, hat etwas länger Zeit
	p.at_place = true
	p.warned = false
	p.carrying = ""
	p.hold = false
	p.hold_t = 0.0
	p.report = false
	p.report_t = 0.0
	p.report_ready = _time + 20.0
	p.locker_ready = 0.0
	p.refresh_ready = 0.0
	p.busy_t = 0.0
	p.last_pos = p.pos
	p.was_floor = true
	p.st = {"t0": _time, "late": late, "dist": 0.0, "sprint": 0.0, "jumps": 0, "absent": 0.0, "max_sus": 0.0,
		"rooms": {}, "uses": 0, "prepared": 0, "victim": 0, "done": false}


func _player_look(p: Dictionary) -> Array:
	return [p.slot, p.color, p.acc, p.acc_color, p.pos, p.yaw, p.sit_spot >= 0]


## Ein Ort für Nachzügler: in einem Raum, in dem kein Mitspieler ist und in den keiner hineinsieht
func _hidden_spawn() -> Vector3:
	var humans: Array = []
	for q in players.values():
		if q.in_day and not q.fired:
			humans.append(q)
	var ids: PackedInt64Array = office.astar.get_point_ids()
	for k in 60:
		var pt: Vector3 = office.astar.get_point_position(ids[randi() % ids.size()])
		var room: String = office.room_at(pt)
		if room == "" or room == "Chefbüro":
			continue
		var ok := true
		for q in humans:
			if office.room_at(q.pos) == room or q.pos.distance_to(pt) < 7.0:
				ok = false
				break
		if ok:
			for n in npcs:
				if n.present and n.position.distance_to(pt) < 0.9:
					ok = false
					break
		if ok:
			return pt + Vector3(0, 0.1, 0)
	return office.spots[office.by_kind["lift"][0]]["pos"] + Vector3(0.7, 0.1, -0.6)


func _day_setup(p: Dictionary) -> Dictionary:
	var nl: Array = []
	for n in npcs:
		nl.append(n.get_meta("look"))
	var pl: Array = []
	for q in players.values():
		if q.in_day:
			pl.append(_player_look(q))
	var gone: Array = []
	for d in office.desks:
		if not d["stapler"]:
			gone.append(d["id"])
	return {"minute": minute, "you": p.slot, "desk": p.desk_spot, "sched": p.sched, "npcs": nl, "boss": boss_idx,
		"players": pl, "cushions": cushion_on.keys(), "postits": postits.keys(), "staplers": gone, "poop": poop_owner != 0}


func _join_running_day(p: Dictionary) -> void:
	var free: Array = []
	for sid in office.by_kind["desk"]:
		if office.desks[office.spots[sid]["desk"]]["owner"] == null:
			free.append(sid)
	if free.is_empty():
		_to(p.id, "_c_lobby", [_roster()])
		return
	_enter_day(p, free.pick_random(), true)
	_to(p.id, "_c_day", [_day_setup(p)])
	for q in players.values():
		if q.id != p.id:
			_to(q.id, "_c_player_join", [_player_look(p)])


@rpc("authority", "call_remote", "reliable")
func _c_day(setup: Dictionary) -> void:
	if not authority:
		_clear_world()
		var i := 0
		for look in setup["npcs"]:
			var a = ActorScript.new()
			npcs_root.add_child(a)
			a.setup_look(look[0], look[1], look[2], look[3])
			a.set_present(false)
			npc_nodes.append(a)
			i += 1
		boss_idx = setup["boss"]
		for sid in setup["cushions"]:
			office.set_cushion(sid, true)
		for d in setup["postits"]:
			office.set_postit(d, true)
		for d in setup["staplers"]:
			office.set_stapler(d, false)
		office.set_poop(setup["poop"])
	minute = setup["minute"]
	my_slot = setup["you"]
	my_desk_spot = setup["desk"]
	my_sched = setup["sched"]
	fired = false
	_reset_me()
	_sent_hold = false
	_sent_report = false
	for look in setup["players"]:
		if look[0] == my_slot:
			player = PlayerScript.new()
			player.game = self
			players_root.add_child(player)
			player.setup(look[1], look[2], look[3])
			player.teleport(look[4], look[5])
			if look[6]:
				player.sit_at(look[4], look[5])
			guide = GuideScript.new()
			fx_root.add_child(guide)
			guide.setup(self, office)
		else:
			_c_player_join(look)
	phase = "day"
	phase_changed.emit()
	banner.emit("Willkommen bei der Muncler AG! Schau auf deinen Tagesplan.", Look.YELLOW)
	Sfx.play("start")


@rpc("authority", "call_remote", "reliable")
func _c_player_join(look: Array) -> void:
	var slot: int = look[0]
	if puppets.has(slot) or slot == my_slot:
		return
	var a = ActorScript.new()
	players_root.add_child(a)
	a.setup_look(look[1], look[2], look[3])
	a.net_apply(look[4], look[5], look[6], 0, 0, true)
	puppets[slot] = a


@rpc("authority", "call_remote", "reliable")
func _c_player_gone(slot: int) -> void:
	if puppets.has(slot):
		puppets[slot].queue_free()
		puppets.erase(slot)


func _gen_schedule(arrive: float, meetings: Array, boss_plan: bool) -> Array:
	var out: Array = []
	var ms: Array = meetings.duplicate()
	ms.sort_custom(func(a, b): return a["start"] < b["start"])
	var t := arrive
	var mi := 0
	var work := true
	var lunch := false
	while t < DAY_END - 5.0:
		var next_m = ms[mi] if mi < ms.size() else null
		if next_m != null and t >= next_m["start"] - 1.0:
			out.append({"start": maxf(t, next_m["start"]), "kind": next_m["kind"]})
			t = next_m["end"]
			mi += 1
			work = true
			continue
		var kind: String
		var dur: float
		if work:
			kind = "boss_chair" if boss_plan else "desk"
			dur = randf_range(30.0, 70.0)
		elif boss_plan:
			kind = ["patrol", "patrol", "coffee"].pick_random()
			dur = randf_range(15.0, 25.0)
		else:
			kind = ["coffee", "coffee", "coffee", "wc", "wc", "snack", "snack", "copy", "copy", "chat", "chat", "wander", "wander", "wander"].pick_random()
			dur = randf_range(16.0, 28.0)
			if not lunch and t > 700.0:
				lunch = true
				kind = ["chat", "snack"].pick_random()
				dur = 30.0
		work = not work
		out.append({"start": t, "kind": kind})
		t += dur
		if next_m != null and t > next_m["start"]:
			t = next_m["start"]
	if out.is_empty():
		out.append({"start": arrive, "kind": "desk"})
	out.append({"start": DAY_END, "kind": "home"})
	return out


func current_entry(sched: Array) -> Dictionary:
	if sched.is_empty():
		return {"start": 0.0, "kind": "desk"}
	var cur: Dictionary = sched[0]
	for e in sched:
		if minute >= e["start"]:
			cur = e
	return cur


func next_entry(sched: Array) -> Dictionary:
	for e in sched:
		if e["start"] > minute:
			return e
	return {}


func place_name(kind: String) -> String:
	return ACTIVITY_NAMES.get(kind, kind)


## In welchem Raum sollte man bei dieser Tätigkeit sein? ("" = am eigenen Platz)
func target_room(kind: String) -> String:
	match kind:
		"meetA":
			return "Meetingraum A"
		"meetB":
			return "Meetingraum B"
		"coffee", "snack", "chat":
			return "Küche"
		"wc":
			return "WC"
		"copy":
			return "Kopierraum"
		"home":
			return "Empfang"
	return ""


func boss_node():
	return npc_nodes[boss_idx] if boss_idx >= 0 and boss_idx < npc_nodes.size() else null


# ======================================================================
# Orte belegen (für die Kollegen)
# ======================================================================

func spot_has_player(sid: int) -> bool:
	return sit_by_spot.has(sid)


func claim(kind: String, npc) -> int:
	if kind == "desk":
		return npc.desk_spot
	for sid in office.by_kind.get(kind, []):
		var s: Dictionary = office.spots[sid]
		if s["occupant"] == null and not sit_by_spot.has(sid):
			s["occupant"] = npc
			return sid
	return -1


func release(sid: int, npc) -> void:
	if office.spots[sid]["occupant"] == npc:
		office.spots[sid]["occupant"] = null


## Ein Kollege ist an seinem Ziel angekommen: tappt er in eine Falle?
func on_arrive(npc, sid: int) -> void:
	var s: Dictionary = office.spots[sid]
	var at := npc.global_position as Vector3
	if sit_by_spot.has(sid):
		var q = players.get(sit_by_spot[sid])
		_react_npc(npc, 7, 3.0)
		_popup(at + Vector3.UP * 2.2, "DAS IST MEIN PLATZ!", Look.PINK, 56)
		if q != null:
			q.suspicion = minf(q.suspicion + 15.0, 100.0)
			_to(q.id, "_c_banner", ["%s: «Du sitzt auf meinem Platz!»" % npc.npc_name, Look.PINK, "uhoh"])
		return
	if cushion_on.has(sid):
		var who: int = cushion_on[sid]
		cushion_on.erase(sid)
		_world("cushion", sid, false)
		_trigger("cushion", who, "PFFRRRZZ!", at, npc.npc_name, npc, null)
		return
	match s["kind"]:
		"coffee":
			if salt_left > 0:
				salt_left -= 1
				_trigger("coffee", salt_owner, "BLÄÄH! SALZ?!", at, npc.npc_name, npc, null)
		"snack":
			if pudding_owner != 0:
				var o := pudding_owner
				pudding_owner = 0
				_trigger("pudding", o, "AUA! EIN TACKER?!", at, npc.npc_name, npc, null)
		"desk":
			var d: int = s["desk"]
			if postits.has(d):
				var o2: int = postits[d]
				postits.erase(d)
				_world("postit", d, false)
				_trigger("postit", o2, "WAS ZUM …?!", at, npc.npc_name, npc, null)
		"boss_chair":
			if poop_owner != 0:
				var o3 := poop_owner
				poop_owner = 0
				_world("poop", 0, false)
				_trigger("poop", o3, "WER WAR DAS?!!", at, npc.npc_name, npc, null)
				boss_angry = 60.0
				_all("_c_banner", ["Der Chef tobt! Er sucht jetzt den Täter …", Look.RED, ""])


## Ein Streich geht los. Opfer ist ein Kollege (v_npc) oder ein Mitspieler (v_player).
func _trigger(kind: String, owner_id: int, text: String, at: Vector3, v_name: String, v_npc, v_player) -> void:
	var info: Dictionary = PRANKS[kind]
	if v_npc != null:
		_react_npc(v_npc, 6, 2.5)
	else:
		_all("_c_react", [1, v_player.slot, 6, 2.5])
	_popup(at + Vector3.UP * 2.3, text, Look.ORANGE, 90, info["sfx"])
	var laughers := PackedInt32Array()
	for n in npcs:
		if n == v_npc or n.is_boss:
			continue
		if n.notices(at + Vector3.UP, 10.0):
			n.react(5, randf_range(1.5, 3.0))
			laughers.append(n.idx)
	if not laughers.is_empty():
		_c_laugh(laughers)
		_remote("_c_laugh", [laughers])
	var p = players.get(owner_id)
	var self_hit: bool = v_player != null and v_player.id == owner_id
	if p != null and p.in_day and not self_hit:
		var pts: int = info["pts"] + laughers.size() * 25
		var extras: Array = []
		if laughers.size() > 0:
			extras.append("%d lachen" % laughers.size())
		if v_player != null:
			pts += 100
			extras.append("Mitspieler erwischt!")
		var alibi: bool = p.at_place
		if alibi:
			pts *= 2
			extras.append("Alibi ×2")
		p.points += pts
		p.pranks.append([info["name"], pts, alibi, laughers.size(), v_name])
		var t := "%s erwischt %s! +%d" % [info["name"], v_name, pts]
		if not extras.is_empty():
			t += " (%s)" % ", ".join(extras)
		_to(p.id, "_c_banner", [t, Look.GREEN, "ding"])
		_to(p.id, "_c_log", ["+%d  %s → %s" % [pts, info["name"], v_name]])
		print("[Streich] %s: %s" % [p.nm, t])
		_pstat(p, "prank", {"kind": kind, "points": pts, "victim": v_name, "human": v_player != null, "alibi": alibi,
			"laughers": laughers.size(), "room": office.room_at(at), "victim_sid": v_player.sid if v_player != null else "",
			"m": int(minute)})
		if v_player != null:
			v_player.st["victim"] = v_player.st.get("victim", 0) + 1
	elif self_hit:
		_to(owner_id, "_c_banner", ["Selber reingetappt … das gibt keine Punkte.", Look.PINK, ""])
	if v_npc != boss and boss != null and boss.notices(at + Vector3.UP, BOSS_RANGE):
		boss_angry = maxf(boss_angry, 25.0)


# ---------- Ereignisse an alle ----------

func _popup(pos: Vector3, text: String, color: Color, size := 72, sfx := "") -> void:
	_c_popup(pos, text, color, size, sfx)
	_remote("_c_popup", [pos, text, color, size, sfx])


@rpc("authority", "call_remote", "reliable")
func _c_popup(pos: Vector3, text: String, color: Color, size: int, sfx: String) -> void:
	if office.is_revealed(pos):
		Look.popup(fx_root, pos, text, color, size)
	if sfx != "":
		Sfx.play_at(sfx, pos, _ear())


@rpc("authority", "call_remote", "reliable")
func _c_laugh(list: PackedInt32Array) -> void:
	var first := true
	for i in list:
		if i < npc_nodes.size():
			var n = npc_nodes[i]
			n.react(5, randf_range(1.5, 3.0))
			if office.is_revealed(n.position):
				Look.popup(fx_root, n.position + Vector3.UP * 2.2, ["HAHA", "HIHI", "PRUST", "LOL"].pick_random(), Look.TEAL, 48)
			if first:
				Sfx.play_at("laugh", n.position, _ear())
				first = false


func _react_npc(n, act: int, secs: float) -> void:
	n.react(act, secs)
	_remote("_c_react", [0, n.idx, act, secs])


@rpc("authority", "call_remote", "reliable")
func _c_react(kind: int, i: int, act: int, secs: float) -> void:
	if kind == 0:
		if i < npc_nodes.size():
			npc_nodes[i].react(act, secs)
	elif i == my_slot:
		if player:
			player.react(act, secs)
	elif puppets.has(i):
		puppets[i].react(act, secs)


func npc_hop(n) -> void:
	_react_npc(n, 8, 0.0)


func _mark_npc(n, text: String, color: Color) -> void:
	if n.mark_cd > 0.0:
		return
	n.mark_cd = 0.4
	n.mark(text, color)
	_remote("_c_mark", [n.idx, text, color])


@rpc("authority", "call_remote", "unreliable")
func _c_mark(i: int, text: String, color: Color) -> void:
	if i < npc_nodes.size():
		npc_nodes[i].mark(text, color)


## Etwas im Büro ändert sich sichtbar (Furzkissen, Post-its, Tacker, Häufchen)
func _world(kind: String, id: int, on: bool) -> void:
	_c_world(kind, id, on)
	_remote("_c_world", [kind, id, on])


@rpc("authority", "call_remote", "reliable")
func _c_world(kind: String, id: int, on: bool) -> void:
	match kind:
		"cushion":
			office.set_cushion(id, on)
		"postit":
			office.set_postit(id, on)
		"stapler":
			office.set_stapler(id, on)
		"poop":
			office.set_poop(on)


@rpc("authority", "call_remote", "reliable")
func _c_banner(text: String, color: Color, sfx: String) -> void:
	banner.emit(text, color)
	if sfx != "":
		Sfx.play(sfx)


@rpc("authority", "call_remote", "reliable")
func _c_log(text: String) -> void:
	log_added.emit(text)


func _ear() -> Vector3:
	return player.global_position if player else Vector3(0, 10, 10)


# ======================================================================
# Ablauf
# ======================================================================

func _physics_process(delta: float) -> void:
	_local_input(delta)
	if not authority:
		return
	if phase == "end":
		_end_t -= delta
		if _end_t <= 0.0 and not solo:
			if public_office and not players.is_empty():
				start_day()   # im öffentlichen Büro geht es von selbst weiter
			else:
				_goto_lobby()
		return
	if phase != "day":
		return
	_time += delta
	_net_latest = _time
	minute += delta * (DAY_END - DAY_START) / (Net.show_time if Net.show_time > 0.0 else DAY_SECONDS)
	boss_angry = maxf(0.0, boss_angry - delta)
	for n in npcs:
		n.tick(delta, minute)
	if player and players.has(1) and players[1].in_day:
		var lp: Dictionary = players[1]
		lp.pos = player.global_position
		lp.yaw = player.face_yaw
		lp.on_floor = player.is_on_floor()
		lp.sprinting = player.sprinting
	for p in players.values():
		if not p.in_day:
			continue
		_check_place(p, delta)
		_track(p, delta)
		_interact(p, delta)
		_suspicion_tick(p, delta)
		if p.id != 1 and puppets.has(p.slot):
			puppets[p.slot].net_apply(p.pos, p.yaw, p.sit_spot >= 0, p.action, CARRY_CODES[p.carrying], true, _time)
		if p.suspicion >= 100.0:
			if Net.no_fire:
				print("[Test] %s wäre jetzt gefeuert" % p.nm)
				p.suspicion = 0.0
			else:
				_fire(p)
	# Stand an die Spieler schicken
	if players.has(1):
		_c_me(_me_state(players[1]))
	_pos_t -= delta
	if _pos_t <= 0.0 and Net.dedicated:
		_pos_t = 5.0
		for p in players.values():
			if p.in_day:
				_pstat(p, "pos", {"x": snappedf(p.pos.x, 0.1), "z": snappedf(p.pos.z, 0.1), "room": office.room_at(p.pos),
					"sus": int(p.suspicion), "m": int(minute), "sit": p.sit_spot >= 0, "carry": p.carrying})
	_me_t -= delta
	if _me_t <= 0.0:
		_me_t = 0.1
		for p in players.values():
			if p.id != 1:
				_c_me.rpc_id(p.id, _me_state(p))
	_snap_t -= delta
	if _snap_t <= 0.0:
		_snap_t = 0.05
		_send_snapshot()
	if Net.show_time > 0.0 and Net.dedicated:
		_dbg_t += delta
		if _dbg_t > 10.0:
			_dbg_t = 0.0
			var st := {}
			for n in npcs:
				var k: String = "%s/%s" % [n.state, n.activity]
				st[k] = st.get(k, 0) + 1
			print("[%02d:%02d] %s" % [int(minute) / 60, int(minute) % 60, st])
	if minute >= DAY_END or not _anyone_in_day():
		_end_day()


func _anyone_in_day() -> bool:
	for p in players.values():
		if p.in_day:
			return true
	return false


func _me_state(p: Dictionary) -> Array:
	return [p.suspicion, p.points, p.at_place, p.absent_t, CARRY_CODES[p.carrying], p.ratio, p.witnesses, p.prompt, p.action]


@rpc("authority", "call_remote", "unreliable_ordered")
func _c_me(a: Array) -> void:
	me = {"suspicion": a[0], "points": a[1], "at_place": a[2], "absent_t": a[3], "carrying": a[4], "hold": a[5],
		"witnesses": a[6], "prompt": a[7], "action": a[8]}
	if player and not fired:
		player.set_carry(a[4])
		player.action = a[8]
	if a[6] > 0 and _last_witnesses == 0:
		Sfx.play("uhoh", -6.0)
	_last_witnesses = a[6]


func _send_snapshot() -> void:
	var nd := PackedFloat32Array()
	nd.resize(npcs.size() * 4)
	for i in npcs.size():
		var n = npcs[i]
		nd[i * 4] = n.position.x
		nd[i * 4 + 1] = n.position.z
		nd[i * 4 + 2] = n.yaw
		nd[i * 4 + 3] = float((1 if n.present else 0) | (2 if n.sitting else 0) | (n.action << 2))
	var pd := PackedFloat32Array()
	for p in players.values():
		if p.in_day:
			var code: int = (1 if p.sit_spot >= 0 else 0) | (CARRY_CODES[p.carrying] << 1) | (p.action << 3)
			pd.append_array(PackedFloat32Array([p.slot, p.pos.x, p.pos.y, p.pos.z, p.yaw, code]))
	_remote("_c_snap", [_time, minute, boss_angry > 0.0, nd, pd])


@rpc("authority", "call_remote", "unreliable")
func _c_snap(t: float, m: float, angry: bool, nd: PackedFloat32Array, pd: PackedFloat32Array) -> void:
	if phase != "day":
		return
	if t <= _net_latest and t > _net_latest - 5.0:
		return   # veraltetes Paket (kam nach einem neueren an)
	_net_latest = t
	minute = m
	boss_angry = 1.0 if angry else 0.0
	var count: int = mini(npc_nodes.size(), nd.size() / 4)
	for i in count:
		var code := int(nd[i * 4 + 3])
		npc_nodes[i].net_apply(Vector3(nd[i * 4], 0, nd[i * 4 + 1]), nd[i * 4 + 2], code & 2 != 0, code >> 2, 0, code & 1 != 0, t)
	for k in pd.size() / 6:
		var slot := int(pd[k * 6])
		if slot == my_slot or not puppets.has(slot):
			continue
		var c := int(pd[k * 6 + 5])
		puppets[slot].net_apply(Vector3(pd[k * 6 + 1], pd[k * 6 + 2], pd[k * 6 + 3]), pd[k * 6 + 4], c & 1 != 0, c >> 3, (c >> 1) & 3, true, t)


# ---------- Eingaben der eigenen Figur ----------

func _local_input(delta: float) -> void:
	if phase != "day" or player == null or fired:
		return
	var can: bool = player.can_control()
	if Net.bot:
		_bot_tick(delta)
	elif can and Input.is_action_just_pressed("use"):
		_srv("_s_use")
	var hold: bool = (can and Input.is_action_pressed("prank")) or _bot_hold
	if hold != _sent_hold:
		_sent_hold = hold
		_srv("_s_hold", [hold])
	var rep: bool = (can and Input.is_action_pressed("report")) or _bot_report
	if rep != _sent_report:
		_sent_report = rep
		_srv("_s_report", [rep])
	if not authority:
		_state_t -= delta
		if _state_t <= 0.0:
			_state_t = 0.05
			_s_state.rpc_id(1, player.global_position, player.face_yaw, (1 if player.is_on_floor() else 0) | (2 if player.sprinting else 0))


@rpc("any_peer", "call_remote", "unreliable_ordered")
func _s_state(pos: Vector3, yaw: float, code: int) -> void:
	var p = _sender()
	if p == null or not p.in_day or p.sit_spot >= 0:
		return
	p.pos = pos
	p.yaw = yaw
	p.on_floor = code & 1 != 0
	p.sprinting = code & 2 != 0


@rpc("any_peer", "call_remote", "reliable")
func _s_hold(on: bool) -> void:
	var p = _sender()
	if p != null:
		p.hold = on


@rpc("any_peer", "call_remote", "reliable")
func _s_report(on: bool) -> void:
	var p = _sender()
	if p != null:
		p.report = on


@rpc("any_peer", "call_remote", "reliable")
func _s_use() -> void:
	var p = _sender()
	if p == null or not p.in_day or phase != "day":
		return
	var t := _find_target(p)
	_use(p, t, _options(p, t)[0])


@rpc("authority", "call_remote", "reliable")
func _c_sit(pos: Vector3, yaw: float) -> void:
	if player:
		player.sit_at(pos, yaw)
		Sfx.play("sit", -6.0)


@rpc("authority", "call_remote", "reliable")
func _c_stand() -> void:
	if player:
		player.stand()


# ---------- Am richtigen Ort? ----------

func _check_place(p: Dictionary, delta: float) -> void:
	var e := current_entry(p.sched)
	var pos: Vector3 = p.pos
	var room: String = office.room_at(pos)
	match e["kind"]:
		"desk":
			p.at_place = pos.distance_to(office.spots[p.desk_spot]["pos"]) < 2.0
		"meetA":
			p.at_place = room == "Meetingraum A"
		"meetB":
			p.at_place = room == "Meetingraum B"
		"coffee", "snack", "chat":
			p.at_place = room == "Küche"
		"wc":
			p.at_place = room == "WC"
		"copy":
			p.at_place = room == "Kopierraum"
		_:
			p.at_place = true
	if p.at_place:
		p.absent_t = maxf(0.0, p.absent_t - delta * 2.0) if p.absent_t > 0.0 else minf(0.0, p.absent_t + delta)
		p.warned = false
	else:
		p.absent_t += delta
		if p.absent_t > ABSENCE_GRACE:
			p.suspicion += S_ABSENT * delta
			if not p.warned:
				p.warned = true
				_to(p.id, "_c_banner", ["Deine Kollegen fragen sich, wo du steckst …", Look.PINK, "uhoh"])
				_pstat(p, "warn", {"should": current_entry(p.sched)["kind"], "room": office.room_at(p.pos)})


# ---------- Benutzen und Streiche ----------

func _find_target(p: Dictionary) -> Dictionary:
	if p.sit_spot >= 0:
		return {"type": "seat", "spot": p.sit_spot}
	var pos: Vector3 = p.pos
	var best := {}
	var bd := 1.3
	for s in office.spots:
		if s["seat"]:
			var d := Vector2(pos.x - s["pos"].x, pos.z - s["pos"].z).length()
			if d < bd:
				bd = d
				best = {"type": "seat", "spot": s["id"]}
	for dk in office.desks:
		if dk["stapler"]:
			var d2 := Vector2(pos.x - dk["stapler_pos"].x, pos.z - dk["stapler_pos"].z).length()
			if d2 < bd:
				bd = d2
				best = {"type": "stapler", "desk": dk["id"]}
	for c in [["coffee", office.COFFEE_POS + Vector3(0, 0, 0.5)], ["fridge", office.FRIDGE_POS + Vector3(-1.1, 0, 0)],
			["bossdesk", office.BOSS_DESK + Vector3(0, 0, 1.15)], ["locker", office.LOCKER_POS]]:
		var cp: Vector3 = c[1]
		var d3 := Vector2(pos.x - cp.x, pos.z - cp.z).length()
		if d3 < bd:
			bd = d3
			best = {"type": c[0]}
	return best


func _npc_on_spot(sid: int) -> bool:
	var s: Dictionary = office.spots[sid]
	var occ = s["occupant"]
	if occ != null and occ.state == "at" and occ.spot == sid:
		return true
	if s["kind"] == "desk":
		var who = office.desks[s["desk"]]["owner"]
		if who is Object and who.state == "at" and who.spot == sid:
			return true
	return false


func _boss_at_desk() -> bool:
	return boss != null and boss.spot >= 0 and office.spots[boss.spot]["kind"] == "boss_chair" and boss.state == "at"


## Was geht mit E (benutzen) und F (Streich, halten)? Liefert [E-Text, F-Art, F-Text]
func _options(p: Dictionary, t: Dictionary) -> Array:
	var e_text := ""
	var f_kind := ""
	var f_text := ""
	match t.get("type", ""):
		"seat":
			var sid: int = t["spot"]
			var s: Dictionary = office.spots[sid]
			var taken: bool = _npc_on_spot(sid) or (sit_by_spot.has(sid) and sit_by_spot[sid] != p.id)
			if p.sit_spot == sid:
				e_text = "Aufstehen"
			elif not taken:
				e_text = "Hinsetzen"
			if p.sit_spot < 0 and not taken:
				if p.carrying == "cushion" and not cushion_on.has(sid):
					f_kind = "cushion"
					f_text = "Furzkissen unterlegen"
				elif p.carrying == "" and s["kind"] == "desk" and sid != p.desk_spot and not postits.has(s["desk"]):
					if office.desks[s["desk"]]["owner"] != null:
						f_kind = "postit"
						f_text = "Bildschirm mit Post-its zukleben"
		"stapler":
			if p.carrying == "":
				e_text = "Tacker einstecken"
		"coffee":
			if _time >= p.refresh_ready:
				e_text = "Kaffee trinken (wirkt unauffällig)"
			if salt_left == 0:
				f_kind = "coffee"
				f_text = "Salz in die Kaffeemaschine"
		"fridge":
			if _time >= p.refresh_ready:
				e_text = "Znüni nehmen (wirkt unauffällig)"
			if p.carrying == "stapler" and pudding_owner == 0:
				f_kind = "pudding"
				f_text = "Tacker im Wackelpudding verstecken"
		"bossdesk":
			if poop_owner == 0 and not _boss_at_desk():
				f_kind = "poop"
				f_text = "Eine «Überraschung» hinterlassen"
		"locker":
			if p.carrying == "":
				if _time >= p.locker_ready:
					e_text = "Furzkissen aus dem Spind holen"
				else:
					e_text = "(Spind leer, noch %d s)" % int(ceil(p.locker_ready - _time))
	return [e_text, f_kind, f_text]


func _report_target(p: Dictionary) -> Array:
	var best: Array = []
	var bd := REPORT_RANGE
	var pos: Vector3 = p.pos
	for n in npcs:
		if n.present and not n.is_boss:
			var d := Vector2(pos.x - n.position.x, pos.z - n.position.z).length()
			if d < bd:
				bd = d
				best = [n, null]
	for q in players.values():
		if q.in_day and q.id != p.id:
			var d2 := Vector2(pos.x - q.pos.x, pos.z - q.pos.z).length()
			if d2 < bd:
				bd = d2
				best = [null, q]
	return best


func _humans_in_day() -> int:
	var c := 0
	for p in players.values():
		if p.in_day:
			c += 1
	return c


func _interact(p: Dictionary, delta: float) -> void:
	var t := _find_target(p)
	var o := _options(p, t)
	var e_text: String = o[0]
	var f_kind: String = o[1]
	p.action = 0
	p.ratio = 0.0
	if p.busy_t > 0.0:
		p.busy_t -= delta
		p.action = p.busy_action
	if f_kind != "" and p.hold:
		p.hold_t += delta
		p.action = 1
		var need: float = PRANKS[f_kind]["hold"]
		p.ratio = p.hold_t / need
		if p.hold_t >= need:
			_prepare(p, f_kind, t)
			p.hold_t = 0.0
			p.ratio = 0.0
	else:
		p.hold_t = 0.0
		if p.action == 0 and p.sit_spot >= 0 and p.sit_spot == p.desk_spot and current_entry(p.sched)["kind"] == "desk":
			p.action = 1

	# Verpetzen (nur wenn Mitspieler da sind)
	var r_text := ""
	if _humans_in_day() > 1 and p.sit_spot < 0 and p.hold_t <= 0.0:
		var rt := _report_target(p)
		if not rt.is_empty():
			if _time < p.report_ready:
				r_text = "(Verpetzen wieder möglich in %d s)" % int(ceil(p.report_ready - _time))
			else:
				r_text = "[R halten] Diese Figur beim Chef verpetzen"
				if p.report:
					p.report_t += delta
					p.action = 7
					p.ratio = p.report_t / REPORT_HOLD
					if p.report_t >= REPORT_HOLD:
						p.report_t = 0.0
						p.ratio = 0.0
						_report(p, rt)
				else:
					p.report_t = 0.0
		else:
			p.report_t = 0.0
	else:
		p.report_t = 0.0

	var lines: Array = []
	if e_text != "":
		lines.append(e_text if e_text.begins_with("(") else "[E] " + e_text)
	if o[2] != "":
		lines.append("[F halten] " + o[2])
	if p.carrying != "" and t.is_empty():
		lines.append("[E] %s wegstecken" % ("Furzkissen" if p.carrying == "cushion" else "Tacker"))
	if r_text != "":
		lines.append(r_text)
	p.prompt = "     ".join(lines)


func _free_seat(p: Dictionary) -> void:
	if p.sit_spot >= 0:
		sit_by_spot.erase(p.sit_spot)
		p.sit_spot = -1


func _use(p: Dictionary, t: Dictionary, e_text: String) -> void:
	if t.is_empty():
		if p.carrying != "":
			_used(p, "putaway")
			p.carrying = ""
		return
	if e_text == "" or e_text.begins_with("("):
		return
	match t["type"]:
		"seat":
			var sid: int = t["spot"]
			if p.sit_spot == sid:
				_free_seat(p)
				_to(p.id, "_c_stand")
				_used(p, "stand")
				return
			_used(p, "sit_own" if sid == p.desk_spot else "sit")
			var s: Dictionary = office.spots[sid]
			p.sit_spot = sid
			sit_by_spot[sid] = p.id
			p.pos = s["pos"]
			p.yaw = s["yaw"]
			_to(p.id, "_c_sit", [s["pos"], s["yaw"]])
			# In eine Falle gesetzt?
			if cushion_on.has(sid):
				var who: int = cushion_on[sid]
				cushion_on.erase(sid)
				_world("cushion", sid, false)
				_trigger("cushion", who, "PFFRRRZZ!", p.pos, p.nm, null, p)
			elif sid == p.desk_spot and postits.has(s["desk"]):
				var o2: int = postits[s["desk"]]
				postits.erase(s["desk"])
				_world("postit", s["desk"], false)
				_trigger("postit", o2, "WAS ZUM …?!", p.pos, p.nm, null, p)
		"stapler":
			p.carrying = "stapler"
			_used(p, "stapler")
			office.set_stapler(t["desk"], false)
			_remote("_c_world", ["stapler", t["desk"], false])
		"locker":
			if _time >= p.locker_ready:
				p.carrying = "cushion"
				p.locker_ready = _time + LOCKER_COOLDOWN
				_used(p, "locker")
		"coffee":
			p.refresh_ready = _time + REFRESH_COOLDOWN
			p.busy_t = 2.5
			p.busy_action = 4
			_used(p, "coffee")
			if salt_left > 0 and salt_owner != p.id:
				salt_left -= 1
				_trigger("coffee", salt_owner, "BLÄÄH! SALZ?!", p.pos, p.nm, null, p)
			else:
				p.suspicion = maxf(0.0, p.suspicion - 8.0)
				_to(p.id, "_c_log", ["Kaffee getrunken: −8 Verdacht"])
		"fridge":
			p.refresh_ready = _time + REFRESH_COOLDOWN
			p.busy_t = 2.5
			p.busy_action = 2
			_used(p, "snack")
			if pudding_owner != 0 and pudding_owner != p.id:
				var o3 := pudding_owner
				pudding_owner = 0
				_trigger("pudding", o3, "AUA! EIN TACKER?!", p.pos, p.nm, null, p)
			else:
				p.suspicion = maxf(0.0, p.suspicion - 8.0)
				_to(p.id, "_c_log", ["Znüni gegessen: −8 Verdacht"])


func _prepare(p: Dictionary, kind: String, t: Dictionary) -> void:
	match kind:
		"cushion":
			cushion_on[t["spot"]] = p.id
			_world("cushion", t["spot"], true)
			p.carrying = ""
		"postit":
			var d: int = office.spots[t["spot"]]["desk"]
			postits[d] = p.id
			_world("postit", d, true)
		"coffee":
			salt_left = 3
			salt_owner = p.id
		"pudding":
			pudding_owner = p.id
			p.carrying = ""
		"poop":
			poop_owner = p.id
			_world("poop", 0, true)
	_to(p.id, "_c_log", ["Vorbereitet: %s" % PRANKS[kind]["name"]])
	_to(p.id, "_c_banner", ["%s vorbereitet. Jetzt unauffällig bleiben …" % PRANKS[kind]["name"], Look.YELLOW, "pop"])
	print("[Vorbereitet] %s: %s" % [p.nm, PRANKS[kind]["name"]])
	p.st["prepared"] = p.st.get("prepared", 0) + 1
	_pstat(p, "prepare", {"kind": kind, "room": office.room_at(p.pos), "witnesses": p.witnesses, "sus": int(p.suspicion), "m": int(minute)})


func _report(p: Dictionary, rt: Array) -> void:
	p.report_ready = _time + REPORT_COOLDOWN
	if rt[1] != null:
		var q: Dictionary = rt[1]
		q.suspicion = minf(q.suspicion + 34.0, 100.0)
		p.points += 150
		p.reports += 1
		_to(p.id, "_c_banner", ["Volltreffer! Das war ein Mitspieler. +150", Look.GREEN, "ding"])
		_to(p.id, "_c_log", ["+150  Mitspieler verpetzt"])
		_to(q.id, "_c_banner", ["Jemand hat dich beim Chef verpetzt! +34 Verdacht", Look.RED, "uhoh"])
		print("[Verpetzt] %s erwischt %s" % [p.nm, q.nm])
		_pstat(p, "report", {"target": q.nm, "target_sid": q.sid, "correct": true, "m": int(minute)})
	else:
		var n = rt[0]
		p.suspicion = minf(p.suspicion + 25.0, 100.0)
		_react_npc(n, 7, 2.5)
		_popup(n.position + Vector3.UP * 2.2, "HÄ?! ICH?", Look.PINK, 56)
		_to(p.id, "_c_banner", ["Das war ein echter Kollege … peinlich! +25 Verdacht", Look.PINK, "uhoh"])
		print("[Verpetzt] %s lag falsch" % p.nm)
		_pstat(p, "report", {"target": "npc", "target_sid": "", "correct": false, "m": int(minute)})


# ---------- Verdacht ----------

func _suspicion_tick(p: Dictionary, delta: float) -> void:
	var weight := 0.0
	if p.hold_t > 0.0:
		weight = S_PRANK
	elif p.sprinting:
		weight = S_SPRINT
	elif not p.on_floor and p.sit_spot < 0:
		weight = S_JUMP
	var boss_extra := S_CARRY_BOSS if p.carrying != "" else 0.0
	var pos: Vector3 = p.pos
	if office.room_at(pos) == "Chefbüro":
		boss_extra += 4.0
	p.witnesses = 0
	var total := 0.0
	if weight > 0.0 or boss_extra > 0.0:
		var eye := pos + Vector3.UP * 1.0
		for n in npcs:
			var w: float = weight * (BOSS_FACTOR if n.is_boss else 1.0) + (boss_extra if n.is_boss else 0.0)
			if w <= 0.0:
				continue
			if n.sees(eye, BOSS_RANGE if n.is_boss else SEE_RANGE):
				total += w * (1.0 if p.witnesses == 0 else 0.4)
				p.witnesses += 1
				_mark_npc(n, "!" if n.is_boss else "?", Look.RED if n.is_boss else Look.YELLOW)
	if total > 0.0:
		p.suspicion += total * delta
	elif p.absent_t <= ABSENCE_GRACE:
		p.suspicion -= (2.5 if p.at_place else 1.0) * delta
	p.suspicion = clampf(p.suspicion, 0.0, 100.0)


func _fire(p: Dictionary) -> void:
	p.fired = true
	p.in_day = false
	p.points = int(p.points / 2)
	p.carrying = ""
	_free_seat(p)
	_popup(p.pos + Vector3.UP * 2.2, "GEFEUERT!", Look.RED, 96, "fired")
	_all("_c_player_gone", [p.slot])
	_to(p.id, "_c_fired")
	print("[Gefeuert] %s" % p.nm)
	_pstat(p, "fired", {"points": p.points, "m": int(minute), "room": office.room_at(p.pos)})
	_summary(p, "fired")


@rpc("authority", "call_remote", "reliable")
func _c_fired() -> void:
	fired = true
	if player:
		player.stand()
		player.set_gone(true)
	banner.emit("GEFEUERT! Der Chef hat genug gesehen. Deine Punkte werden halbiert.", Look.RED)
	phase_changed.emit()


# ---------- Feierabend ----------

func _end_day() -> void:
	var res: Array = []
	for p in players.values():
		if p.in_day:
			_summary(p, "end")
		if p.played:
			res.append({"slot": p.slot, "name": p.nm, "points": p.points, "fired": p.fired, "pranks": p.pranks, "reports": p.reports})
		p.in_day = false
		p.played = false
	res.sort_custom(func(a, b): return a["points"] > b["points"])
	phase = "end"
	_end_t = 20.0 if public_office else 45.0
	print("[Ende] %s" % [res.map(func(r): return "%s %d%s" % [r["name"], r["points"], " (gefeuert)" if r["fired"] else ""])])
	_stat("day_end", {"results": res.map(func(r): return {"name": r["name"], "points": r["points"], "fired": r["fired"], "pranks": r["pranks"].size(), "reports": r["reports"]})})
	_all("_c_end", [res, _end_t])


@rpc("authority", "call_remote", "reliable")
func _c_end(res: Array, wait := 45.0) -> void:
	results = res
	end_wait = wait
	_bot_ends += 1
	_bot_quit = 0.0
	phase = "end"
	if player:
		player.frozen = true
	phase_changed.emit()
	Sfx.play("end")


func my_result() -> Dictionary:
	for r in results:
		if r["slot"] == my_slot:
			return r
	return {}


func rank_title(r: Dictionary) -> String:
	if r.get("fired", false):
		return "Ex-Angestellte(r)"
	var pts: int = r.get("points", 0)
	if pts >= 1500:
		return "Büro-Legende"
	if pts >= 800:
		return "Klassenclown der Abteilung"
	if pts >= 300:
		return "Praktikant(in) mit Potenzial"
	return "Musterangestellte(r) – gähn!"


# ======================================================================
# Hilfen für die eigene Figur
# ======================================================================

## Andere Figuren schieben weich weg (statt wie eine Wand zu blockieren)
func separation(pos: Vector3) -> Vector3:
	var push := Vector3.ZERO
	for n in npc_nodes:
		if n.present:
			push += _push(pos, n.position)
	for s in puppets:
		push += _push(pos, puppets[s].position)
	return push


func _push(a: Vector3, b: Vector3) -> Vector3:
	var d := Vector3(a.x - b.x, 0, a.z - b.z)
	var l := d.length()
	if l > 0.8 or l < 0.001:
		return Vector3.ZERO
	return d / l * (0.8 - l) * 70.0


# ======================================================================
# Statistik (nur auf dem Server): eine Zeile pro Ereignis, für das Admin-Panel
# ======================================================================

## Wer ist gerade da? Wird alle paar Sekunden in eine kleine Datei geschrieben.
func _write_status() -> void:
	if not Net.dedicated:
		return
	var list: Array = []
	for p in players.values():
		list.append({"name": p.nm, "points": p.points, "suspicion": int(p.suspicion), "in_day": p.in_day,
			"fired": p.fired, "since": int(p.joined)})
	var f := FileAccess.open(Net.stats_path.get_base_dir().path_join("status-%d.json" % Net.port), FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify({"t": int(Time.get_unix_time_from_system()), "phase": phase, "port": Net.port,
			"code": office_code, "public": public_office, "max": MAX_PLAYERS,
			"minute": int(minute), "version": VERSION, "players": list}))
		f.close()


## Ereignis eines Spielers (mit Name, Besuchs-Kennung und Geräte-Kennung)
func _pstat(p: Dictionary, event: String, data := {}) -> void:
	if not Net.dedicated:
		return
	data["name"] = p.nm
	data["sid"] = p.sid
	data["pid"] = p.pid
	_stat(event, data)


func _used(p: Dictionary, what: String) -> void:
	p.st["uses"] = p.st.get("uses", 0) + 1
	_pstat(p, "use", {"what": what, "room": office.room_at(p.pos), "m": int(minute)})


## Läuft für jeden Spieler jeden Schritt mit: Strecke, Rennen, Sprünge, Aufenthalt pro Raum …
func _track(p: Dictionary, delta: float) -> void:
	var st: Dictionary = p.st
	var d := Vector2(p.pos.x - p.last_pos.x, p.pos.z - p.last_pos.z).length()
	if d < 1.5:
		st["dist"] += d
	p.last_pos = p.pos
	if p.sprinting:
		st["sprint"] += delta
	if p.was_floor and not p.on_floor and p.sit_spot < 0:
		st["jumps"] += 1
	p.was_floor = p.on_floor
	if not p.at_place:
		st["absent"] += delta
	st["max_sus"] = maxf(st["max_sus"], p.suspicion)
	var room: String = office.room_at(p.pos)
	st["rooms"][room] = st["rooms"].get(room, 0.0) + delta


## Zusammenfassung eines Spielers für diesen Arbeitstag (einmal: am Ende, beim Rauswurf oder beim Gehen)
func _summary(p: Dictionary, how: String) -> void:
	var st: Dictionary = p.st
	if st.is_empty() or st.get("done", true) or not Net.dedicated:
		return
	st["done"] = true
	var rooms := {}
	for r in st["rooms"]:
		rooms[r] = int(st["rooms"][r])
	_pstat(p, "day_player", {"how": how, "points": p.points, "fired": p.fired, "pranks": p.pranks.size(), "reports": p.reports,
		"prepared": st["prepared"], "victim": st["victim"], "uses": st["uses"], "late": st["late"],
		"seconds": int(_time - st["t0"]), "dist": int(st["dist"]), "sprint": int(st["sprint"]), "jumps": st["jumps"],
		"absent": int(st["absent"]), "max_sus": int(st["max_sus"]), "end_sus": int(p.suspicion), "rooms": rooms})


func _stat(event: String, data := {}) -> void:
	if not Net.dedicated:
		return
	if phase == "day" and _day_id != "":
		data["day"] = _day_id
	var f := FileAccess.open(Net.stats_path, FileAccess.READ_WRITE if FileAccess.file_exists(Net.stats_path) else FileAccess.WRITE)
	if f == null:
		return
	f.seek_end()
	data["t"] = int(Time.get_unix_time_from_system())
	data["e"] = event
	data["online"] = players.size()
	data["office"] = Net.port
	f.store_line(JSON.stringify(data))
	f.close()


# ======================================================================
# Testspieler (--bot): spielt automatisch Streiche und verpetzt
# ======================================================================

var _bot_hold := false
var _bot_report := false
var _bot_step := 0
var _bot_t := 2.0
var _bot_quit := 0.0
var _bot_ends := 0
var _status_t := 0.0


func _process(delta: float) -> void:
	if Net.dedicated:
		_status_t -= delta
		if _status_t <= 0.0:
			_status_t = 5.0
			_write_status()
	else:
		_update_view(delta)
	if not Net.bot:
		return
	if phase == "lobby":
		_bot_t -= delta
		if _bot_t <= 0.0:
			_bot_t = 3.0
			request_start()
	elif phase == "end":
		_bot_quit += delta
		if _bot_quit > 2.0 and _bot_quit < 100.0:
			_bot_quit = 100.0
			var r := my_result()
			print("[Bot %s] Ende: %s Punkte, %d Streiche" % [my_name, r.get("points", "?"), r.get("pranks", []).size()])
			if _bot_ends >= Net.rounds:
				get_tree().quit()


## Jedes Bild: Server-Zeit gleichmässig mitzählen und festlegen, was du siehst
func _update_view(delta: float) -> void:
	_net_clock += delta
	var err := _net_latest - _net_clock
	if absf(err) > 0.5:
		_net_clock = _net_latest
	else:
		_net_clock += err * minf(1.0, delta * 2.0)
	ActorScript.net_clock = _net_clock
	var all: bool = phase != "day" or player == null or fired
	office.update_view(player.global_position if player else Vector3.ZERO, all)
	for n in npc_nodes:
		n.set_shown(all or office.is_revealed(n.position))
	for s in puppets:
		puppets[s].set_shown(all or office.is_revealed(puppets[s].position))


func _bot_tick(delta: float) -> void:
	_bot_t -= delta
	if _bot_t > 0.0:
		return
	_bot_t = 1.0
	_bot_hold = false
	_bot_report = false
	if player.sitting:
		_srv("_s_use")   # zuerst aufstehen
		_bot_t = 0.5
		return
	var desk: Vector3 = office.spots[my_desk_spot]["pos"]
	var other: Dictionary = office.desks[(office.spots[my_desk_spot]["desk"] + 3 + _bot_step) % office.desks.size()]
	var up := Vector3(0, 0.1, 0)
	match _bot_step % 18:
		0:
			player.teleport(office.LOCKER_POS + up, 0.0)
		1:
			_srv("_s_use")
		2:
			player.teleport(office.spots[office.by_kind["meetA"][(my_slot + _bot_step / 18) % 6]]["pos"] + up, 0.0)
		3:
			_bot_hold = true
			_bot_t = 1.8
		4:
			player.teleport(office.COFFEE_POS + Vector3(0, 0.1, 0.5), 0.0)
		5:
			_bot_hold = true
			_bot_t = 3.0
		6:
			player.teleport(other["stapler_pos"] + up, 0.0)
		7:
			_srv("_s_use")
		8:
			player.teleport(office.FRIDGE_POS + Vector3(-1.1, 0.1, 0), 0.0)
		9:
			_bot_hold = true
			_bot_t = 2.5
		10:
			player.teleport(office.spots[other["seat"]]["pos"] + up, 0.0)
		11:
			_bot_hold = true
			_bot_t = 3.5
		12:
			player.teleport(office.BOSS_DESK + Vector3(0, 0.1, 1.15), 0.0)
		13:
			_bot_hold = true
			_bot_t = 4.0
		14:
			# neben die nächste Figur stellen und verpetzen
			var best = null
			for s in puppets:
				best = puppets[s]
			if best == null:
				for n in npc_nodes:
					if n.present and npc_nodes.find(n) != boss_idx:
						best = n
						break
			if best != null:
				player.teleport(best.position + Vector3(0.9, 0.1, 0), 0.0)
		15:
			_bot_report = true
			_bot_t = 2.2
		16:
			player.teleport(desk + up, 0.0)
		17:
			_srv("_s_use")
			_bot_t = 14.0
	_bot_step += 1
