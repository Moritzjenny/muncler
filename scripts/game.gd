extends Node
## Spiellogik «Muncler AG».
##
## Ein Arbeitstag (8–17 Uhr) dauert gut 5 Minuten. Einer ist der CHEF (ab zwei Spielern ein Mensch,
## die Rolle wechselt jeden Tag; sonst der Computer). Alle anderen sind das TEAM: Sie sehen aus wie
## echte Kollegen (jeder ist der Doppelgänger von einem) und stiften gemeinsam Chaos mit Streichen.
##   Team gewinnt:  Chaos-Ziel erreicht – oder der Chef feuert drei echte Kollegen.
##   Chef gewinnt:  Feierabend, bevor das Ziel erreicht ist.
## Streiche sind Fallen: Punkte gibt es erst, wenn ein Opfer hineintappt. Sieht ein Kollege beim
## Vorbereiten zu, rennt er als Petze zum Chef und beschreibt den Täter. Das Team kann die Petze
## aufhalten oder sich umziehen. Wer gefeuert wird, kommt kurz darauf als Temporär zurück.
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
signal tips_changed

const VERSION := 7
const MAX_PLAYERS := 8
const NpcScript := preload("res://scripts/npc.gd")
const ActorScript := preload("res://scripts/actor.gd")
const PlayerScript := preload("res://scripts/player.gd")
const GuideScript := preload("res://scripts/guide.gd")

# ---------- Balance ----------
const DAY_START := 480.0          # 08:00
const DAY_END := 1020.0           # 17:00
const DAY_SECONDS := 330.0        # echte Sekunden pro Arbeitstag: kurze Runden
const PLAN_STRETCH := 480.0 / DAY_SECONDS   # Kollegen bleiben (in Spielminuten) entsprechend länger bei einer Sache
const NPC_COUNT := 16             # Kollegen an Pulten (dazu Empfang und, wenn kein Mensch Chef ist, der Chef)
const LOCKER_COOLDOWN := 30.0
const REFRESH_COOLDOWN := 12.0
const SEE_RANGE := 9.0
const BOSS_RANGE := 13.0
# Chef
const FIRE_HOLD := 0.9            # so lange muss der Chef R halten
const FIRE_RANGE := 2.4
const FIRE_COOLDOWN := 4.0
const MAX_STRIKES := 3            # so viele echte Kollegen darf der Chef feuern, dann fliegt er selbst
const CONTROL_TIME := 14.0        # «Alle an den Platz!»
const CONTROL_COOLDOWN := 75.0
# Team
const RESPAWN := 14.0             # Sekunden, bis ein Gefeuerter als Temporär zurückkommt
const CHANGE_COOLDOWN := 25.0     # Umziehen
const CHAOS_BASE := 1000          # Chaos-Ziel für einen allein …
const CHAOS_PER_MATE := 400       # … und für jedes weitere Teammitglied
const CHAOS_FIRED := -150         # Team verliert Chaos, wenn jemand gefeuert wird
const CHAOS_STRIKE := 100         # Fehlgriff des Chefs: die Belegschaft ist empört
const P_FIRE := 200               # Chef: richtig gefeuert
const P_STRIKE := -100            # Chef: echten Kollegen gefeuert
const P_DEFUSE := 50              # Chef: Falle entschärft
const P_TALK := 60                # Team: Petze aufgehalten
const P_WIN := 300                # Bonus für die Sieger
const HOLDS := {"talk": 1.3, "change": 2.2, "control": 1.0}
const BOSS_LOOK := [Color("5c677d"), [0, 1], Color("d62828")]
const ACC_NAMES := ["Krawatte", "Brille", "Headset", "Haarbüschel", "Fliege", "Badge", "Mütze"]
const FAR := Vector3(9999, 0, 9999)
const MEETINGS := [
	{"kind": "meetA", "start": 570.0, "end": 650.0},
	{"kind": "meetB", "start": 800.0, "end": 880.0},
]
const PRANKS := {
	"cushion": {"name": "Furzkissen", "pts": 120, "hold": 1.2, "sfx": "fart"},
	"coffee": {"name": "Salz im Kaffee", "pts": 80, "hold": 2.5, "sfx": "oops"},
	"pudding": {"name": "Tacker im Wackelpudding", "pts": 160, "hold": 2.0, "sfx": "oops"},
	"postit": {"name": "Post-it-Attacke", "pts": 90, "hold": 3.0, "sfx": "oops"},
	"poop": {"name": "Überraschung auf dem Chefpult", "pts": 250, "hold": 3.5, "sfx": "scream"},
}
const NAMES := ["Sandra", "Beat", "Reto", "Monika", "Urs", "Fabienne", "Jürg", "Priska", "Dani", "Corinne",
	"Thomas", "Nadine", "Marco", "Brigitte", "Stefan", "Andrea", "Pascal", "Ursula", "Heinz", "Melanie"]
## Karriere: wächst mit jedem gespielten Tag (bleibt auf dem Gerät gespeichert)
const CAREER := [[0, "Praktikant·in"], [1500, "Sachbearbeiter·in"], [5000, "Teamleiter·in"], [12000, "Abteilungsschreck"],
	[25000, "Chaos-Beauftragte·r"], [50000, "Büro-Legende"], [100000, "Verwaltungsrat des Unfugs"]]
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
var boss = null                  # der Chef, wenn ihn der Computer spielt
var boss_id := 0                 # Peer-Nummer des Spielers, der heute Chef ist (0 = Computer)
var sit_by_spot := {}            # Spot -> Peer-Nummer
var cushion_on := {}             # Spot -> wer es gelegt hat
var salt_left := 0
var salt_owner := 0
var pudding_owner := 0           # 0 = keine Falle
var postits := {}                # Pult -> wer es war
var poop_owner := 0
var chaos := 0                   # so viel Chaos hat das Team heute gestiftet
var target := 0                  # so viel braucht es zum Sieg
var strikes := 0                 # Fehlgriffe des Chefs
var control_ready := 0.0         # ab wann der Chef wieder eine Kontrolle ausrufen kann
var _control_t := 0.0            # Kontrolle läuft noch so lange
var _combo := 0
var _combo_t := -99.0
var _pending: Array = []         # [Sieger, Grund]: der Tag endet beim nächsten Schritt
var _day_n := 0
var _scores_dirty := false
var _scores_t := 0.0
var _seen := false               # sieht gerade jemand aus dem Team den Chef?
var _time := 0.0
var _snap_t := 0.0
var _me_t := 0.0
var _end_t := 0.0
var _dbg_t := 0.0
var _pos_t := 0.0
var _day_id := ""               # Kennung des laufenden Arbeitstags (für die Statistik)
var office_code := ""           # privates Büro: nur wer den Code hat, kommt rein
var public_office := false      # öffentliches Büro: kein Warteraum, der Tag läuft von selbst
var end_wait := 18.0            # so lange bleibt die Rangliste stehen
var _http: HTTPRequest = null

# ---------- bei jedem Spieler ----------
var my_slot := -1
var my_name := ""
var my_role := "team"            # team oder boss
var my_desk_spot := -1
var boss_slot := -1              # Platznummer des menschlichen Chefs (−1 = Computer)
var boss_name := ""
var me := {}                     # eigener Stand: Punkte, Chaos, Hinweise …
var roster: Array = []           # [[slot, name, Punkte gesamt, Punkte heute, ist Chef], …]
var results: Array = []
var end_winner := ""             # team, boss oder "" (niemand)
var end_reason := ""
var end_left := 0.0
var career_gain := 0
var lobby_soon := false          # im Warteraum: der nächste Tag beginnt von selbst
var tips: Array = []             # Steckbriefe (nur der Chef bekommt sie)
var boss_last_seen := Vector3.INF
var fired := false               # gerade gefeuert: kommt gleich als Temporär zurück
var down_left := 0.0
var player = null                # eigene Figur
var guide = null                 # Markierungen nur für dich (dein Platz, Petzen, wen du feuerst)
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
	me = {"points": 0, "carrying": 0, "hold": 0.0, "witnesses": 0, "prompt": "", "action": 0,
		"chaos": 0, "target": 1, "strikes": 0, "boss_seen": false, "control": 0.0, "control_in": 0.0,
		"petzen": PackedInt32Array(), "aim": -1}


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
		"platform": "bot" if Net.bot else OS.get_name().to_lower() + ("-touch" if Net.touch else ""), "lang": OS.get_locale_language(),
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
	# boss_last = heute: Wer neu dazukommt, stellt sich in der Chef-Reihenfolge hinten an
	return {"id": id, "slot": slot, "nm": nm, "joined": Time.get_unix_time_from_system(), "pid": "", "sid": "", "st": {},
		"last_pos": Vector3.ZERO, "was_floor": true,
		"pos": Vector3.ZERO, "yaw": 0.0, "on_floor": true, "sprinting": false,
		"in_day": false, "played": false, "role": "team", "down_t": 0.0, "downs": 0, "twin": -1,
		"color": Color.WHITE, "acc": [], "acc_color": Color.WHITE,
		"desk_spot": -1, "points": 0, "total": 0, "wins": 0, "boss_last": _day_n, "pranks": [], "hits": 0, "misses": 0,
		"carrying": "", "sit_spot": -1,
		"hold": false, "hold_t": 0.0, "report": false, "report_t": 0.0, "report_ready": 0.0, "fire_key": -1,
		"locker_ready": 0.0, "refresh_ready": 0.0, "change_ready": 0.0, "busy_t": 0.0, "busy_action": 0,
		"action": 0, "prompt": "", "ratio": 0.0, "witnesses": 0, "aim": -1}


func _roster() -> Array:
	var out: Array = []
	for q in players.values():
		out.append([q.slot, q.nm, q.total + maxi(q.points, 0), q.points, phase == "day" and q.id == boss_id])
	out.sort_custom(func(a, b): return a[0] < b[0])
	return out


func name_of(slot: int) -> String:
	for r in roster:
		if r[0] == slot:
			return r[1]
	return "?"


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
		_to(id, "_c_lobby", [_roster(), phase == "end"])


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
	_summary(p, "left", false)
	_pstat(p, "leave", {"seconds": int(Time.get_unix_time_from_system() - p.joined), "points": p.total + p.points})
	_free_seat(p)
	if p.desk_spot >= 0:
		office.desks[office.spots[p.desk_spot]["desk"]]["owner"] = null
	var was_boss: bool = phase == "day" and id == boss_id
	players.erase(id)
	_status_t = 0.0
	_all("_c_player_gone", [p.slot])
	_all("_c_roster", [_roster()])
	if players.is_empty():
		_clear_world()
		phase = "lobby"
		office_code = ""
		public_office = false
	elif phase == "day":
		if was_boss:
			_end_day("team", "Der Chef hat das Büro verlassen.")
		elif not _any_team():
			_end_day("", "Alle anderen sind gegangen.")


func _any_team() -> bool:
	for p in players.values():
		if p.in_day and p.role == "team":
			return true
	return false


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
func _c_lobby(list: Array, soon := false) -> void:
	roster = list
	lobby_soon = soon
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
	if authority and not public_office and phase == "lobby" and _sender() != null:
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
	down_left = 0.0
	chaos = 0
	target = 0
	strikes = 0
	_control_t = 0.0
	control_ready = 0.0
	_combo = 0
	_combo_t = -99.0
	_pending = []
	_seen = false
	tips.clear()
	tips_changed.emit()
	boss_last_seen = Vector3.INF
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
	_day_n += 1
	_day_id = "%x%02x" % [int(Time.get_unix_time_from_system()), Net.port % 256]
	# Wer ist heute Chef? Ab zwei Spielern ein Mensch (wer am längsten nicht dran war), sonst der Computer.
	boss_id = 0
	if players.size() >= 2 and not solo:
		var cands: Array = players.values()
		cands.shuffle()
		cands.sort_custom(func(a, b): return a.boss_last < b.boss_last)
		boss_id = cands[0].id
		cands[0].boss_last = _day_n
	control_ready = 25.0

	var desk_spots: Array = office.by_kind["desk"].duplicate()
	desk_spots.shuffle()
	var my_desks := {}
	for p in players.values():
		p.in_day = false
		if p.id != boss_id:
			my_desks[p.id] = desk_spots.pop_back()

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
		# Gut die Hälfte sitzt schon am Platz, wenn der Tag beginnt (wie das Team), der Rest kommt aus dem Lift
		var early := randf() < 0.55
		n.schedule = _gen_schedule(DAY_START if early else DAY_START + randf_range(2.0, 40.0), mine, false)
		if early:
			n.start_at_desk()
	var rec = _make_npc(names[NPC_COUNT], Color("ffafcc"), [1, 2], Color("cdb4db"), false)
	rec.schedule = [{"start": DAY_START, "kind": "reception"}, {"start": 690.0, "kind": "coffee"},
		{"start": 715.0, "kind": "reception"}, {"start": 870.0, "kind": "wc"}, {"start": 895.0, "kind": "reception"},
		{"start": DAY_END, "kind": "home"}]
	if boss_id == 0:
		boss = _make_npc("Herr Brunner", BOSS_LOOK[0], BOSS_LOOK[1], BOSS_LOOK[2], true)
		boss.schedule = _gen_schedule(DAY_START + 25.0, [MEETINGS[0]], true)
		boss_idx = boss.idx

	for p in players.values():
		_enter_day(p, my_desks.get(p.id, -1), false)
	target = _target()
	phase = "day"
	var names_in: Array = []
	for p in players.values():
		names_in.append(p.nm)
		_to(p.id, "_c_day", [_day_setup(p)])
	_all("_c_roster", [_roster()])
	var b_name: String = players[boss_id].nm if boss_id != 0 else ""
	print("[Tag] startet mit %d Spieler(n): %s · Chef: %s · Ziel %d" % [players.size(), ", ".join(names_in), b_name if b_name != "" else "Computer", target])
	_stat("day_start", {"players": names_in, "npcs": npcs.size(), "private": office_code != "", "boss": b_name, "target": target})


func _target() -> int:
	var n := 0
	for p in players.values():
		if p.in_day and p.role == "team":
			n += 1
	return maxi(target, CHAOS_BASE + CHAOS_PER_MATE * maxi(0, n - 1))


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


## Ein Spieler kommt in den Tag: als Chef oder als Teammitglied (Doppelgänger eines Kollegen)
func _enter_day(p: Dictionary, desk_spot: int, late: bool) -> void:
	p.role = "boss" if p.id == boss_id else "team"
	p.desk_spot = desk_spot
	p.in_day = false
	p.sit_spot = -1
	p.twin = -1
	var seat_id := desk_spot
	if p.role == "boss":
		p.color = BOSS_LOOK[0]
		p.acc = BOSS_LOOK[1].duplicate()
		p.acc_color = BOSS_LOOK[2]
		seat_id = office.by_kind["boss_chair"][0]
	else:
		office.desks[office.spots[desk_spot]["desk"]]["owner"] = p.id
		_give_twin(p)
	if late:
		# Wer später kommt, taucht dort auf, wo der Chef gerade nicht hinsieht
		p.pos = _hidden_spawn()
		p.yaw = randf() * TAU
	else:
		# Zum Tagesbeginn sitzen alle schon an ihrem Platz: niemand sieht, wer «neu hereinkommt»
		var seat: Dictionary = office.spots[seat_id]
		p.pos = seat["pos"]
		p.yaw = seat["yaw"]
		p.sit_spot = seat_id
		sit_by_spot[seat_id] = p.id
	p.in_day = true
	p.played = true
	p.down_t = 0.0
	p.downs = 0
	p.points = 0
	p.pranks = []
	p.hits = 0
	p.misses = 0
	p.carrying = ""
	p.hold = false
	p.hold_t = 0.0
	p.report = false
	p.report_t = 0.0
	p.report_ready = 0.0
	p.fire_key = -1
	p.aim = -1
	p.locker_ready = 0.0
	p.refresh_ready = 0.0
	p.change_ready = 0.0
	p.busy_t = 0.0
	p.last_pos = p.pos
	p.was_floor = true
	p.st = {"t0": _time, "late": late, "dist": 0.0, "sprint": 0.0, "jumps": 0, "rooms": {}, "uses": 0,
		"prepared": 0, "victim": 0, "assists": 0, "changes": 0, "done": false}


## Neues Aussehen: genau wie ein echter Kollege, den noch kein anderer Spieler kopiert
func _give_twin(p: Dictionary) -> void:
	var taken: Array = []
	for q in players.values():
		if q.id != p.id and q.in_day and q.twin >= 0:
			taken.append(q.twin)
	var pool: Array = []
	var here: Array = []
	for n in npcs:
		if n.idx < NPC_COUNT and n.idx != p.twin and not n.idx in taken and not n.gone:
			pool.append(n)
			if n.present:
				here.append(n)
	if not here.is_empty():
		pool = here
	if pool.is_empty():
		p.twin = -1
		p.color = Look.BODY_COLORS.pick_random()
		p.acc = _random_acc()
		p.acc_color = Color.from_hsv(randf(), 0.42, 0.88)
		return
	var n = pool.pick_random()
	var look: Array = n.get_meta("look")
	p.twin = n.idx
	p.color = look[0]
	p.acc = (look[1] as Array).duplicate()
	p.acc_color = look[2]


func same_look(look: Array, color: Color, acc: Array, acc_color: Color) -> bool:
	return look[0] == color and look[1] == acc and look[2] == acc_color


func _player_look(p: Dictionary) -> Array:
	return [p.slot, p.color, p.acc, p.acc_color, p.pos, p.yaw, p.sit_spot >= 0, p.role == "boss", p.down_t > 0.0]


## Ein Ort für Nachzügler und Zurückgekehrte: nicht im Raum des Chefs und weit weg von ihm
func _hidden_spawn() -> Vector3:
	var bp := boss_pos()
	var b_room: String = office.room_at(bp)
	var ids: PackedInt64Array = office.astar.get_point_ids()
	for k in 60:
		var pt: Vector3 = office.astar.get_point_position(ids[randi() % ids.size()])
		var room: String = office.room_at(pt)
		if room == "" or room == "Chefbüro" or room == b_room or pt.distance_to(bp) < 9.0:
			continue
		var ok := true
		for n in npcs:
			if n.present and n.position.distance_to(pt) < 0.9:
				ok = false
				break
		if ok:
			return pt + Vector3(0, 0.1, 0)
	return office.spots[office.by_kind["lift"][0]]["pos"] + Vector3(0.7, 0.1, -0.6)


## Wo ist der Chef? (auf der Autorität; FAR = nicht im Büro)
func boss_pos() -> Vector3:
	if boss_id != 0:
		var b = players.get(boss_id)
		return b.pos if b != null and b.in_day else FAR
	return boss.position if boss != null and boss.state != "away" else FAR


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
	return {"minute": minute, "you": p.slot, "role": p.role, "desk": p.desk_spot, "npcs": nl, "boss": boss_idx,
		"boss_slot": players[boss_id].slot if boss_id != 0 else -1, "boss_name": players[boss_id].nm if boss_id != 0 else "",
		"target": target, "players": pl, "cushions": cushion_on.keys(), "postits": postits.keys(), "staplers": gone,
		"poop": poop_owner != 0}


func _join_running_day(p: Dictionary) -> void:
	var free: Array = []
	for sid in office.by_kind["desk"]:
		if office.desks[office.spots[sid]["desk"]]["owner"] == null:
			free.append(sid)
	if free.is_empty():
		_to(p.id, "_c_lobby", [_roster(), true])
		return
	_enter_day(p, free.pick_random(), true)
	target = _target()
	_to(p.id, "_c_day", [_day_setup(p)])
	for q in players.values():
		if q.id != p.id:
			_to(q.id, "_c_player_join", [_player_look(p)])
	_scores_dirty = true


@rpc("authority", "call_remote", "reliable")
func _c_day(setup: Dictionary) -> void:
	if not authority:
		_clear_world()
		for look in setup["npcs"]:
			var a = ActorScript.new()
			npcs_root.add_child(a)
			a.setup_look(look[0], look[1], look[2], look[3])
			a.set_present(false)
			npc_nodes.append(a)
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
	my_role = setup["role"]
	my_desk_spot = setup["desk"]
	boss_slot = setup["boss_slot"]
	boss_name = setup["boss_name"]
	fired = false
	_reset_me()
	me["target"] = setup["target"]
	_sent_hold = false
	_sent_report = false
	if boss_idx >= 0 and boss_idx < npc_nodes.size():
		npc_nodes[boss_idx].set_tag("CHEF", Look.RED)
	for look in setup["players"]:
		if look[0] == my_slot:
			player = PlayerScript.new()
			player.game = self
			players_root.add_child(player)
			player.setup(look[1], look[2], look[3], look[7])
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
	if my_role == "boss":
		banner.emit("DU BIST DER CHEF! Finde die Unruhestifter unter den Kollegen und feuere sie.", Look.RED)
	elif boss_slot >= 0:
		banner.emit("Du bist im TEAM. Chef ist heute %s. Stiftet zusammen %d Chaos!" % [boss_name, setup["target"]], Look.YELLOW)
	else:
		banner.emit("Stifte %d Chaos, bevor Feierabend ist – und lass dich nicht vom Chef erwischen!" % setup["target"], Look.YELLOW)
	Sfx.play("start")


@rpc("authority", "call_remote", "reliable")
func _c_player_join(look: Array) -> void:
	var slot: int = look[0]
	if puppets.has(slot) or slot == my_slot:
		return
	var a = ActorScript.new()
	players_root.add_child(a)
	a.setup_look(look[1], look[2], look[3], look[7])
	a.net_apply(look[4], look[5], look[6], 0, 0, not look[8])
	if look[7]:
		a.set_tag("CHEF", Look.RED)
	elif my_role == "team":
		a.set_tag(name_of(slot), Look.GREEN)   # das Team erkennt sich, der Chef sieht nur Kollegen
	puppets[slot] = a


## Jemand hat sich umgezogen
@rpc("authority", "call_remote", "reliable")
func _c_look(slot: int, color: Color, acc: Array, acc_color: Color) -> void:
	if slot == my_slot:
		if player:
			player.set_look(color, acc, acc_color)
	elif puppets.has(slot):
		puppets[slot].set_look(color, acc, acc_color)


## Ein Mitspieler wurde gefeuert: seine Figur verschwindet, bis er als Temporär zurückkommt
@rpc("authority", "call_remote", "reliable")
func _c_player_out(slot: int) -> void:
	if puppets.has(slot):
		puppets[slot].set_present(false)


@rpc("authority", "call_remote", "reliable")
func _c_player_back(look: Array) -> void:
	var slot: int = look[0]
	if slot == my_slot:
		fired = false
		down_left = 0.0
		if player:
			player.set_look(look[1], look[2], look[3])
			player.set_gone(false)
			player.teleport(look[4], look[5])
		banner.emit("Du bist zurück – als Temporär mit neuem Aussehen. Weiter geht's!", Look.GREEN)
		Sfx.play("pop")
	elif puppets.has(slot):
		puppets[slot].set_look(look[1], look[2], look[3])
		puppets[slot].net_apply(look[4], look[5], false, 0, 0, true)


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
			dur = randf_range(30.0, 70.0) * PLAN_STRETCH
		elif boss_plan:
			kind = ["patrol", "patrol", "coffee"].pick_random()
			dur = randf_range(15.0, 25.0) * PLAN_STRETCH
		else:
			kind = ["coffee", "coffee", "coffee", "wc", "wc", "snack", "snack", "copy", "copy", "chat", "chat", "wander", "wander", "wander"].pick_random()
			dur = randf_range(16.0, 28.0) * PLAN_STRETCH
			if not lunch and t > 700.0:
				lunch = true
				kind = ["chat", "snack"].pick_random()
				dur = 30.0 * PLAN_STRETCH
		work = not work
		out.append({"start": t, "kind": kind})
		t += dur
		if next_m != null and t > next_m["start"]:
			t = next_m["start"]
	if out.is_empty():
		out.append({"start": arrive, "kind": "desk"})
	out.append({"start": DAY_END, "kind": "home"})
	return out


## Wo ist der Chef? (bei jedem Spieler; INF = nicht zu sehen)
func boss_view_pos() -> Vector3:
	if boss_idx >= 0 and boss_idx < npc_nodes.size():
		return npc_nodes[boss_idx].position if npc_nodes[boss_idx].present else Vector3.INF
	if boss_slot == my_slot and player:
		return player.global_position
	if puppets.has(boss_slot) and puppets[boss_slot].present:
		return puppets[boss_slot].position
	return Vector3.INF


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
			_to(q.id, "_c_banner", ["%s: «Du sitzt auf meinem Platz!» Das fällt auf …" % npc.npc_name, Look.PINK, "uhoh"])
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
				boss_angry = 40.0


## Ein Streich geht los. Opfer ist ein Kollege (v_npc) oder ein Spieler (v_player).
## Die Punkte gehen an den, der die Falle gestellt hat, und zählen als Chaos für das Team.
func _trigger(kind: String, owner_id: int, text: String, at: Vector3, v_name: String, v_npc, v_player) -> void:
	var info: Dictionary = PRANKS[kind]
	if v_npc != null:
		_react_npc(v_npc, 6, 2.5)
	elif v_player != null:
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
	var room: String = office.room_at(at)
	if p != null and p.in_day and p.role == "team" and not self_hit:
		var pts: int = info["pts"] + laughers.size() * 25
		var extras: Array = []
		if laughers.size() > 0:
			extras.append("%d lachen" % laughers.size())
		var on_boss: bool = (v_player != null and v_player.role == "boss") or (v_npc != null and v_npc.is_boss)
		var bold := _boss_watching(at)
		if on_boss:
			pts += 150
			extras.append("den Chef erwischt!")
		elif bold:
			pts = int(pts * 1.5)
			extras.append("vor den Augen des Chefs ×1,5")
		# Kombo: mehrere Streiche kurz hintereinander
		_combo = _combo + 1 if _time - _combo_t < 12.0 else 0
		_combo_t = _time
		if _combo > 0:
			pts = int(pts * (1.0 + 0.25 * mini(_combo, 4)))
			extras.append("Kombo ×%d" % (_combo + 1))
		p.points += pts
		p.pranks.append([info["name"], pts, bold, laughers.size(), v_name])
		var t := "%s erwischt %s! +%d" % [info["name"], v_name, pts]
		if not extras.is_empty():
			t += " (%s)" % ", ".join(extras)
		_to(p.id, "_c_banner", [t, Look.GREEN, "ding"])
		for q in players.values():
			if q.in_day and q.role == "team":
				_to(q.id, "_c_log", ["+%d  %s: %s → %s" % [pts, p.nm, info["name"], v_name]])
		_to_boss("_c_log", ["Streich im Raum «%s»: +%d Chaos" % [room, pts]])
		print("[Streich] %s: %s" % [p.nm, t])
		_pstat(p, "prank", {"kind": kind, "points": pts, "victim": v_name, "human": v_player != null, "alibi": bold,
			"laughers": laughers.size(), "room": room, "victim_sid": v_player.sid if v_player != null else "",
			"combo": _combo, "m": int(minute)})
		if v_player != null:
			v_player.st["victim"] = v_player.st.get("victim", 0) + 1
		_add_chaos(pts)
	elif self_hit:
		_to(owner_id, "_c_banner", ["Selber reingetappt … das gibt keine Punkte.", Look.PINK, ""])
	if boss != null and v_npc != boss and boss.notices(at + Vector3.UP, BOSS_RANGE):
		boss_angry = maxf(boss_angry, 25.0)


## Sieht der Chef gerade hin? (Bonus für dreiste Streiche)
func _boss_watching(at: Vector3) -> bool:
	if boss_id != 0:
		var b = players.get(boss_id)
		if b == null or not b.in_day:
			return false
		var d := Vector2(b.pos.x - at.x, b.pos.z - at.z).length()
		return d < 3.0 or (d < 11.0 and office.room_at(b.pos) == office.room_at(at))
	return boss != null and boss.notices(at + Vector3.UP, BOSS_RANGE)


func _add_chaos(n: int) -> void:
	chaos = maxi(0, chaos + n)
	_scores_dirty = true
	if phase == "day" and chaos >= target and _pending.is_empty():
		_pending = ["team", "Das Büro versinkt im Chaos!"]


func _to_boss(method: StringName, args: Array = []) -> void:
	if boss_id != 0 and players.has(boss_id):
		_to(boss_id, method, args)


func _team(method: StringName, args: Array = [], except := 0) -> void:
	for q in players.values():
		if q.in_day and q.role == "team" and q.id != except:
			_to(q.id, method, args)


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
			if players.is_empty():
				_goto_lobby()
			else:
				start_day()   # es geht von selbst weiter, mit neuem Chef
		return
	if phase != "day":
		return
	_time += delta
	_net_latest = _time
	minute += delta * (DAY_END - DAY_START) / (Net.show_time if Net.show_time > 0.0 else DAY_SECONDS)
	boss_angry = maxf(0.0, boss_angry - delta)
	_control_t = maxf(0.0, _control_t - delta)
	for n in npcs:
		n.tick(delta, minute)
	if player and players.has(1) and players[1].in_day and players[1].down_t <= 0.0:
		var lp: Dictionary = players[1]
		lp.pos = player.global_position
		lp.yaw = player.face_yaw
		lp.on_floor = player.is_on_floor()
		lp.sprinting = player.sprinting
	for p in players.values():
		if not p.in_day:
			continue
		if p.down_t > 0.0:
			p.down_t -= delta
			if p.down_t <= 0.0:
				_respawn(p)
			continue
		_track(p, delta)
		_interact(p, delta)
		if p.id != 1 and puppets.has(p.slot):
			puppets[p.slot].net_apply(p.pos, p.yaw, p.sit_spot >= 0, p.action, CARRY_CODES[p.carrying], true, _time)
	# Die «Überraschung» auf dem Chefpult: Ein menschlicher Chef entdeckt sie, sobald er an sein Pult kommt
	if poop_owner != 0 and boss_id != 0:
		var b = players.get(boss_id)
		if b != null and b.in_day and Vector2(b.pos.x - office.BOSS_DESK.x, b.pos.z - office.BOSS_DESK.z).length() < 2.6:
			var o := poop_owner
			poop_owner = 0
			_world("poop", 0, false)
			_trigger("poop", o, "WER WAR DAS?!!", b.pos, b.nm, null, b)
	_seen = _boss_in_sight()
	# Stand an die Spieler schicken
	if players.has(1):
		_c_me(_me_state(players[1]))
	_pos_t -= delta
	if _pos_t <= 0.0 and Net.dedicated:
		_pos_t = 5.0
		for p in players.values():
			if p.in_day and p.down_t <= 0.0:
				_pstat(p, "pos", {"x": snappedf(p.pos.x, 0.1), "z": snappedf(p.pos.z, 0.1), "room": office.room_at(p.pos),
					"role": p.role, "m": int(minute), "sit": p.sit_spot >= 0, "carry": p.carrying})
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
	_scores_t -= delta
	if _scores_dirty and _scores_t <= 0.0:
		_scores_dirty = false
		_scores_t = 0.5
		_all("_c_roster", [_roster()])
	if Net.show_time > 0.0 and Net.dedicated:
		_dbg_t += delta
		if _dbg_t > 10.0:
			_dbg_t = 0.0
			var st := {}
			for n in npcs:
				var k: String = "%s/%s" % [n.state, n.activity]
				st[k] = st.get(k, 0) + 1
			print("[%02d:%02d] Chaos %d/%d, Fehlgriffe %d  %s" % [int(minute) / 60, int(minute) % 60, chaos, target, strikes, st])
	if not _pending.is_empty():
		_end_day(_pending[0], _pending[1])
	elif minute >= DAY_END:
		_closing_time()
	elif not _anyone_in_day():
		_end_day("", "")


## Sieht gerade jemand aus dem Team den Chef? Dann erscheint er für das ganze Team auf der Karte.
func _boss_in_sight() -> bool:
	var bp := boss_pos()
	if bp.x > 9000.0:
		return false
	var room: String = office.room_at(bp)
	for p in players.values():
		if p.in_day and p.role == "team" and p.down_t <= 0.0 and (office.room_at(p.pos) == room or p.pos.distance_to(bp) < 5.0):
			return true
	return false


func _anyone_in_day() -> bool:
	for p in players.values():
		if p.in_day:
			return true
	return false


func _me_state(p: Dictionary) -> Array:
	var petzen := PackedInt32Array()
	if p.role == "team":
		for n in npcs:
			if n.activity == "petze":
				petzen.append(n.idx)
	return [p.points, CARRY_CODES[p.carrying], p.ratio, p.witnesses, p.prompt, p.action, chaos, target, strikes,
		_seen and p.role == "team", _control_t, maxf(0.0, control_ready - _time), petzen, p.aim]


@rpc("authority", "call_remote", "unreliable_ordered")
func _c_me(a: Array) -> void:
	me = {"points": a[0], "carrying": a[1], "hold": a[2], "witnesses": a[3], "prompt": a[4], "action": a[5],
		"chaos": a[6], "target": a[7], "strikes": a[8], "boss_seen": a[9], "control": a[10], "control_in": a[11],
		"petzen": a[12], "aim": a[13]}
	if player and not fired:
		player.set_carry(a[1])
		player.action = a[5]
	if a[3] > 0 and _last_witnesses == 0:
		Sfx.play("uhoh", -6.0)
	_last_witnesses = a[3]
	if a[9]:
		boss_last_seen = boss_view_pos()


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
		if p.in_day and p.down_t <= 0.0:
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

## Der Hinweistext zerlegt, für die Knöpfe auf dem Handy: [Benutzen, Halten, Feuern, übrige Hinweise]
func prompt_parts() -> Array:
	var out := ["", "", "", ""]
	for part in str(me["prompt"]).split("     ", false):
		if part.begins_with("[E] "):
			out[0] = part.substr(4)
		elif part.begins_with("[F halten] "):
			out[1] = part.substr(11)
		elif part.begins_with("[R halten] "):
			out[2] = part.substr(11)
		else:
			out[3] = (out[3] + "  " + part).strip_edges()
	return out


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
	if p == null or not p.in_day or p.sit_spot >= 0 or p.down_t > 0.0:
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
	if p == null or not p.in_day or phase != "day" or p.down_t > 0.0:
		return
	var t := _find_target(p)
	_use(p, t, _options(p, t))


@rpc("authority", "call_remote", "reliable")
func _c_sit(pos: Vector3, yaw: float) -> void:
	if player:
		player.sit_at(pos, yaw)
		Sfx.play("sit", -6.0)


@rpc("authority", "call_remote", "reliable")
func _c_stand() -> void:
	if player:
		player.stand()


# ---------- Benutzen und Streiche ----------

func _find_target(p: Dictionary) -> Dictionary:
	if p.sit_spot >= 0:
		return {"type": "seat", "spot": p.sit_spot}
	var pos: Vector3 = p.pos
	var team: bool = p.role == "team"
	if team:
		# Eine Petze in Reichweite geht vor
		var bn = null
		var bdn := 1.9
		for n in npcs:
			if n.activity == "petze" and n.present:
				var dn := Vector2(pos.x - n.position.x, pos.z - n.position.z).length()
				if dn < bdn:
					bdn = dn
					bn = n
		if bn != null:
			return {"type": "petze", "npc": bn}
	var best := {}
	var bd := 1.3
	for s in office.spots:
		if s["seat"]:
			var d := Vector2(pos.x - s["pos"].x, pos.z - s["pos"].z).length()
			if d < bd:
				bd = d
				best = {"type": "seat", "spot": s["id"]}
	var fixed: Array = [["coffee", office.COFFEE_POS + Vector3(0, 0, 0.5)], ["fridge", office.FRIDGE_POS + Vector3(-1.1, 0, 0)]]
	if team:
		for dk in office.desks:
			if dk["stapler"]:
				var d2 := Vector2(pos.x - dk["stapler_pos"].x, pos.z - dk["stapler_pos"].z).length()
				if d2 < bd:
					bd = d2
					best = {"type": "stapler", "desk": dk["id"]}
		fixed.append(["bossdesk", office.BOSS_DESK + Vector3(0, 0, 1.15)])
		fixed.append(["locker", office.LOCKER_POS])
		for sid in office.by_kind["wc"]:
			fixed.append(["wc", office.spots[sid]["pos"]])
	for c in fixed:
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


## Was geht mit E (benutzen) und F (halten)? Liefert [E-Art, E-Text, F-Art, F-Text]
func _options(p: Dictionary, t: Dictionary) -> Array:
	var e_kind := ""
	var e_text := ""
	var f_kind := ""
	var f_text := ""
	var is_boss: bool = p.role == "boss"
	match t.get("type", ""):
		"petze":
			f_kind = "talk"
			f_text = "Petze in ein Gespräch verwickeln"
		"seat":
			var sid: int = t["spot"]
			var s: Dictionary = office.spots[sid]
			var taken: bool = _npc_on_spot(sid) or (sit_by_spot.has(sid) and sit_by_spot[sid] != p.id)
			if p.sit_spot == sid:
				e_kind = "stand"
				e_text = "Aufstehen"
			elif is_boss and cushion_on.has(sid):
				e_kind = "defuse_cushion"
				e_text = "Furzkissen entfernen"
			elif is_boss and s["kind"] == "desk" and postits.has(s["desk"]):
				e_kind = "defuse_postit"
				e_text = "Post-its abreissen"
			elif not taken:
				e_kind = "sit"
				e_text = "Hinsetzen"
			if not is_boss and p.sit_spot < 0 and not taken:
				if p.carrying == "cushion" and not cushion_on.has(sid):
					f_kind = "cushion"
					f_text = "Furzkissen unterlegen"
				elif p.carrying == "" and s["kind"] == "desk" and sid != p.desk_spot and not postits.has(s["desk"]):
					if office.desks[s["desk"]]["owner"] != null:
						f_kind = "postit"
						f_text = "Bildschirm mit Post-its zukleben"
		"stapler":
			if p.carrying == "":
				e_kind = "stapler"
				e_text = "Tacker einstecken"
		"coffee":
			if is_boss:
				e_kind = "check_coffee"
				e_text = "Kaffeemaschine prüfen"
			else:
				if _time >= p.refresh_ready:
					e_kind = "drink"
					e_text = "Kaffee trinken (gute Tarnung)"
				if salt_left == 0:
					f_kind = "coffee"
					f_text = "Salz in die Kaffeemaschine"
		"fridge":
			if is_boss:
				e_kind = "check_fridge"
				e_text = "Kühlschrank prüfen"
			else:
				if _time >= p.refresh_ready:
					e_kind = "snack"
					e_text = "Znüni nehmen (gute Tarnung)"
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
					e_kind = "locker"
					e_text = "Furzkissen aus dem Spind holen"
				else:
					e_text = "(Spind leer, noch %d s)" % int(ceil(p.locker_ready - _time))
			if _time >= p.change_ready:
				f_kind = "change"
				f_text = "Umziehen (neues Aussehen)"
			else:
				f_text = "(Umziehen wieder in %d s)" % int(ceil(p.change_ready - _time))
		"wc":
			if _time >= p.change_ready:
				f_kind = "change"
				f_text = "Umziehen (neues Aussehen)"
			else:
				f_text = "(Umziehen wieder in %d s)" % int(ceil(p.change_ready - _time))
	if is_boss and f_kind == "" and p.sit_spot < 0:
		if _time >= control_ready:
			f_kind = "control"
			f_text = "Kontrolle: alle an den Platz!"
	return [e_kind, e_text, f_kind, f_text]


## Wen würde der Chef jetzt feuern? Die nächste Figur in Reichweite: [Kollege, Spieler]
func _report_target(p: Dictionary) -> Array:
	var best: Array = []
	var bd := FIRE_RANGE
	var pos: Vector3 = p.pos
	for n in npcs:
		if n.present and not n.is_boss and not n.gone:
			var d := Vector2(pos.x - n.position.x, pos.z - n.position.z).length()
			if d < bd:
				bd = d
				best = [n, null]
	for q in players.values():
		if q.in_day and q.id != p.id and q.role == "team" and q.down_t <= 0.0:
			var d2 := Vector2(pos.x - q.pos.x, pos.z - q.pos.z).length()
			if d2 < bd:
				bd = d2
				best = [null, q]
	return best


func _interact(p: Dictionary, delta: float) -> void:
	var t := _find_target(p)
	var o := _options(p, t)
	var f_kind: String = o[2]
	p.action = 0
	p.ratio = 0.0
	p.witnesses = 0
	p.aim = -1
	if p.busy_t > 0.0:
		p.busy_t -= delta
		p.action = p.busy_action
	if f_kind != "" and p.hold:
		p.hold_t += delta
		p.action = 7 if f_kind == "talk" or f_kind == "control" else 1
		if f_kind == "talk":
			t["npc"].hold_still()
		elif PRANKS.has(f_kind):
			# Wer sieht gerade zu? Die bekommen ein Fragezeichen – und einer von ihnen wird petzen.
			for n in _witnesses(p):
				p.witnesses += 1
				_mark_npc(n, "!" if n.is_boss else "?", Look.RED if n.is_boss else Look.YELLOW)
				if n.is_boss and p.hold_t > 0.4:
					n.chase_player(p)
		var need: float = PRANKS[f_kind]["hold"] if PRANKS.has(f_kind) else HOLDS[f_kind]
		p.ratio = p.hold_t / need
		if p.hold_t >= need:
			p.hold_t = 0.0
			p.ratio = 0.0
			_do(p, f_kind, t)
	else:
		p.hold_t = 0.0
		if p.action == 0 and p.sit_spot >= 0 and office.spots[p.sit_spot]["kind"] in ["desk", "boss_chair"]:
			p.action = 1   # am Pult sitzen = tippen (gute Tarnung)

	# Der Chef feuert: nah an eine Figur heran und R halten
	var r_text := ""
	if p.role == "boss" and p.sit_spot < 0 and p.hold_t <= 0.0:
		var rt := _report_target(p)
		if not rt.is_empty():
			var key: int = rt[0].idx if rt[0] != null else 1000 + rt[1].slot
			if key != p.fire_key:
				p.fire_key = key
				p.report_t = 0.0
			p.aim = key
			if _time < p.report_ready:
				r_text = "(kurz durchatmen …)"
			else:
				r_text = "[R halten] Diese Figur feuern"
				if p.report:
					p.report_t += delta
					p.action = 7
					p.ratio = p.report_t / FIRE_HOLD
					if p.report_t >= FIRE_HOLD:
						p.report_t = 0.0
						p.ratio = 0.0
						p.report_ready = _time + FIRE_COOLDOWN
						fire_figure(rt[0], rt[1], p)
				else:
					p.report_t = 0.0
		else:
			p.report_t = 0.0
			p.fire_key = -1
	else:
		p.report_t = 0.0

	var lines: Array = []
	if o[1] != "":
		lines.append(o[1] if o[1].begins_with("(") else "[E] " + o[1])
	if o[3] != "":
		lines.append(o[3] if o[3].begins_with("(") else "[F halten] " + o[3])
	if p.carrying != "" and t.is_empty():
		lines.append("[E] %s wegstecken" % ("Furzkissen" if p.carrying == "cushion" else "Tacker"))
	if r_text != "":
		lines.append(r_text)
	p.prompt = "     ".join(lines)


## Welche Kollegen sehen diesen Spieler gerade?
func _witnesses(p: Dictionary) -> Array:
	var eye: Vector3 = p.pos + Vector3.UP
	var out: Array = []
	for n in npcs:
		if n.present and not n.gone and n.activity != "petze" and n.sees(eye, BOSS_RANGE if n.is_boss else SEE_RANGE):
			out.append(n)
	return out


## F fertig gehalten
func _do(p: Dictionary, kind: String, t: Dictionary) -> void:
	match kind:
		"talk":
			_intercept(p, t["npc"])
		"change":
			_change(p)
		"control":
			_control(p)
		_:
			_prepare(p, kind, t)


func _free_seat(p: Dictionary) -> void:
	if p.sit_spot >= 0:
		sit_by_spot.erase(p.sit_spot)
		p.sit_spot = -1


func _use(p: Dictionary, t: Dictionary, o: Array) -> void:
	var e_kind: String = o[0]
	if e_kind == "":
		if t.is_empty() and p.carrying != "":
			_used(p, "putaway")
			p.carrying = ""
		return
	match e_kind:
		"stand":
			_free_seat(p)
			_to(p.id, "_c_stand")
			_used(p, "stand")
		"sit":
			var sid: int = t["spot"]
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
		"defuse_cushion":
			cushion_on.erase(t["spot"])
			_world("cushion", t["spot"], false)
			_defused(p, "Furzkissen")
		"defuse_postit":
			var d: int = office.spots[t["spot"]]["desk"]
			postits.erase(d)
			_world("postit", d, false)
			_defused(p, "Post-its")
		"stapler":
			p.carrying = "stapler"
			_used(p, "stapler")
			office.set_stapler(t["desk"], false)
			_remote("_c_world", ["stapler", t["desk"], false])
		"locker":
			p.carrying = "cushion"
			p.locker_ready = _time + LOCKER_COOLDOWN
			_used(p, "locker")
		"drink":
			p.refresh_ready = _time + REFRESH_COOLDOWN
			p.busy_t = 2.5
			p.busy_action = 4
			_used(p, "coffee")
			if salt_left > 0 and salt_owner != p.id:
				salt_left -= 1
				_trigger("coffee", salt_owner, "BLÄÄH! SALZ?!", p.pos, p.nm, null, p)
		"snack":
			p.refresh_ready = _time + REFRESH_COOLDOWN
			p.busy_t = 2.5
			p.busy_action = 2
			_used(p, "snack")
			if pudding_owner != 0 and pudding_owner != p.id:
				var o3 := pudding_owner
				pudding_owner = 0
				_trigger("pudding", o3, "AUA! EIN TACKER?!", p.pos, p.nm, null, p)
		"check_coffee":
			p.busy_t = 1.2
			p.busy_action = 1
			if salt_left > 0:
				salt_left = 0
				_defused(p, "Salz in der Kaffeemaschine")
			else:
				_to(p.id, "_c_log", ["Kaffeemaschine: alles in Ordnung."])
		"check_fridge":
			p.busy_t = 1.2
			p.busy_action = 1
			if pudding_owner != 0:
				pudding_owner = 0
				_defused(p, "Tacker im Wackelpudding")
			else:
				_to(p.id, "_c_log", ["Kühlschrank: alles in Ordnung."])


## Der Chef hat eine Falle gefunden und entschärft
func _defused(p: Dictionary, what: String) -> void:
	p.points += P_DEFUSE
	_scores_dirty = true
	_to(p.id, "_c_banner", ["%s entschärft! +%d" % [what, P_DEFUSE], Look.GREEN, "ding"])
	_to(p.id, "_c_log", ["+%d  entschärft: %s" % [P_DEFUSE, what]])
	_team("_c_log", ["Der Chef hat eine Falle gefunden: %s" % what])
	_pstat(p, "defuse", {"what": what, "room": office.room_at(p.pos), "m": int(minute)})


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
	# Hat ein Kollege zugesehen? Dann rennt der Nächste zum Chef und beschreibt den Täter.
	var snitch = null
	var sd := 999.0
	var seen := 0
	if boss_pos().x < 9000.0:
		for n in _witnesses(p):
			if n.is_boss:
				continue
			seen += 1
			var dn: float = n.position.distance_to(p.pos)
			if dn < sd:
				sd = dn
				snitch = n
	var nm: String = PRANKS[kind]["name"]
	_to(p.id, "_c_log", ["Vorbereitet: %s" % nm])
	if snitch != null:
		snitch.tattle({"color": p.color, "acc": p.acc.duplicate(), "acc_color": p.acc_color, "room": office.room_at(p.pos),
			"pos": p.pos, "slot": p.slot, "kind": kind})
		_to(p.id, "_c_banner", ["%s hat dich gesehen und rennt zum Chef! Halt die Petze auf (F) oder zieh dich um." % snitch.npc_name, Look.RED, "uhoh"])
		_team("_c_log", ["Petze unterwegs: %s will %s verpfeifen!" % [snitch.npc_name, p.nm]], p.id)
	else:
		_to(p.id, "_c_banner", ["%s vorbereitet – niemand hat's gesehen." % nm, Look.YELLOW, "pop"])
	print("[Vorbereitet] %s: %s%s" % [p.nm, nm, " (Petze: %s)" % snitch.npc_name if snitch != null else ""])
	p.st["prepared"] = p.st.get("prepared", 0) + 1
	_pstat(p, "prepare", {"kind": kind, "room": office.room_at(p.pos), "witnesses": seen, "m": int(minute)})


## Eine Petze hat den Chef erreicht und beschreibt, wen sie gesehen hat
func deliver_tip(n) -> void:
	var tip: Dictionary = n.tip
	n.calm()
	_react_npc(n, 7, 2.5)
	_popup(n.position + Vector3.UP * 2.3, "CHEF! CHEF!", Look.RED, 64, "uhoh")
	var what: String = PRANKS[tip["kind"]]["name"]
	if boss_id != 0:
		_to_boss("_c_tip", [tip["color"], tip["acc"], tip["acc_color"], tip["room"], n.npc_name, what])
	elif boss != null:
		boss.hunt(tip)
	var q = null
	for x in players.values():
		if x.slot == tip["slot"]:
			q = x
	if q != null and q.in_day:
		if same_look([q.color, q.acc, q.acc_color], tip["color"], tip["acc"], tip["acc_color"]):
			_to(q.id, "_c_banner", ["%s hat dem Chef dein Aussehen beschrieben. Zieh dich schnell um!" % n.npc_name, Look.RED, "uhoh"])
		else:
			_to(q.id, "_c_banner", ["%s hat dich verpfiffen – aber du siehst längst anders aus." % n.npc_name, Look.GREEN, ""])
	print("[Petze] %s meldet %s" % [n.npc_name, q.nm if q != null else "?"])
	_stat("tip", {"by": n.npc_name, "culprit": q.nm if q != null else "", "kind": tip["kind"], "room": tip["room"], "m": int(minute)})


@rpc("authority", "call_remote", "reliable")
func _c_tip(color: Color, acc: Array, acc_color: Color, room: String, who: String, what: String) -> void:
	tips.push_front({"color": color, "acc": acc, "acc_color": acc_color, "room": room, "who": who, "what": what,
		"t": Time.get_ticks_msec()})
	while tips.size() > 4:
		tips.pop_back()
	tips_changed.emit()
	banner.emit("Tipp von %s: verdächtige Figur im Raum «%s»! Steckbrief links." % [who, room], Look.YELLOW)
	Sfx.play("ding")


## Ein Teammitglied hat eine Petze aufgehalten
func _intercept(p: Dictionary, n) -> void:
	if n.tip == null:
		return
	n.calm()
	_react_npc(n, 7, 3.0)
	_popup(n.position + Vector3.UP * 2.2, "ACH, EGAL …", Look.TEAL, 56, "pop")
	p.points += P_TALK
	p.st["assists"] = p.st.get("assists", 0) + 1
	_to(p.id, "_c_banner", ["Petze aufgehalten! %s hat alles vergessen. +%d" % [n.npc_name, P_TALK], Look.GREEN, "ding"])
	_team("_c_log", ["+%d  %s hat die Petze %s aufgehalten" % [P_TALK, p.nm, n.npc_name]])
	_pstat(p, "intercept", {"npc": n.npc_name, "room": office.room_at(p.pos), "m": int(minute)})
	_add_chaos(P_TALK)


## Umziehen: neuer Doppelgänger. Alte Steckbriefe passen dann nur noch auf den echten Kollegen.
func _change(p: Dictionary) -> void:
	p.change_ready = _time + CHANGE_COOLDOWN
	p.busy_t = 0.8
	p.busy_action = 3
	_give_twin(p)
	p.st["changes"] = p.st.get("changes", 0) + 1
	_all("_c_look", [p.slot, p.color, p.acc, p.acc_color])
	var like: String = npcs[p.twin].npc_name if p.twin >= 0 else "niemand sonst"
	_to(p.id, "_c_banner", ["Umgezogen! Du siehst jetzt aus wie %s." % like, Look.GREEN, "pop"])
	_pstat(p, "change", {"room": office.room_at(p.pos), "m": int(minute)})


## Kontrolle des Chefs: Alle Kollegen gehen an ihren Platz. Wer jetzt noch herumrennt, fällt auf.
func _control(p: Dictionary) -> void:
	control_ready = _time + CONTROL_COOLDOWN
	_control_t = CONTROL_TIME
	for n in npcs:
		n.order_to_desk(CONTROL_TIME)
	_popup(p.pos + Vector3.UP * 2.6, "ALLE AN DEN PLATZ!", Look.RED, 80, "uhoh")
	_to(p.id, "_c_banner", ["Kontrolle! Alle Kollegen gehen an ihren Platz – wer rennt jetzt noch herum?", Look.YELLOW, ""])
	_team("_c_banner", ["KONTROLLE! Der Chef ruft alle an den Platz. Schnell hinsetzen!", Look.RED, "uhoh"])
	print("[Kontrolle] %s ruft alle an den Platz" % p.nm)
	_pstat(p, "control", {"m": int(minute)})


# ---------- Feuern ----------


## Der Chef feuert eine Figur: n = Kollege oder q = Spieler. by = der Chef als Spieler ({} = Computer).
func fire_figure(n, q, by: Dictionary = {}) -> void:
	var b_name: String = by.nm if not by.is_empty() else "Herr Brunner"
	if q != null:
		q.down_t = RESPAWN
		q.downs += 1
		q.carrying = ""
		q.hold_t = 0.0
		_free_seat(q)
		_popup(q.pos + Vector3.UP * 2.2, "GEFEUERT!", Look.RED, 96, "fired")
		_all("_c_player_out", [q.slot])
		_to(q.id, "_c_fired", [RESPAWN])
		if not by.is_empty():
			by.points += P_FIRE
			by.hits += 1
			_to(by.id, "_c_banner", ["Volltreffer! %s war ein Unruhestifter. +%d" % [q.nm, P_FIRE], Look.GREEN, "ding"])
			_to(by.id, "_c_log", ["+%d  %s gefeuert" % [P_FIRE, q.nm]])
		_team("_c_banner", ["%s wurde gefeuert! %d Chaos" % [q.nm, CHAOS_FIRED], Look.RED, ""], q.id)
		_team("_c_log", ["%d  %s wurde gefeuert" % [CHAOS_FIRED, q.nm]])
		print("[Gefeuert] %s (von %s)" % [q.nm, b_name])
		_stat("fire", {"boss": b_name, "ai": by.is_empty(), "target": q.nm, "target_sid": q.sid, "correct": true,
			"room": office.room_at(q.pos), "m": int(minute)})
		_add_chaos(CHAOS_FIRED)
	elif n != null:
		strikes += 1
		_popup(n.position + Vector3.UP * 2.2, "WAS?! ICH?!", Look.PINK, 72, "scream")
		_react_npc(n, 6, 2.0)
		n.fired_wrongly()
		if not by.is_empty():
			by.points = maxi(0, by.points + P_STRIKE)
			by.misses += 1
			_to(by.id, "_c_banner", ["Fehlgriff! %s war ein echter Kollege. (%d von %d)" % [n.npc_name, strikes, MAX_STRIKES], Look.RED, "uhoh"])
			_to(by.id, "_c_log", ["%d  Fehlgriff: %s" % [P_STRIKE, n.npc_name]])
		_team("_c_banner", ["Der Chef hat %s gefeuert – Fehlgriff %d von %d! +%d Chaos" % [n.npc_name, strikes, MAX_STRIKES, CHAOS_STRIKE], Look.GREEN, "ding"])
		for x in players.values():
			if x.in_day and x.twin == n.idx:
				_to(x.id, "_c_log", ["Dein Doppelgänger %s ist weg. Zieh dich besser um!" % n.npc_name])
		print("[Fehlgriff] %s feuert %s (%d/%d)" % [b_name, n.npc_name, strikes, MAX_STRIKES])
		_stat("fire", {"boss": b_name, "ai": by.is_empty(), "target": n.npc_name, "target_sid": "", "correct": false,
			"room": office.room_at(n.position), "m": int(minute)})
		_add_chaos(CHAOS_STRIKE)
		if strikes >= MAX_STRIKES and (_pending.is_empty() or _pending[0] != "team"):
			_pending = ["team", "Der Chef hat drei Unschuldige gefeuert – jetzt fliegt er selbst!"]


## Wer gefeuert wurde, kommt als Temporär zurück: neues Aussehen, anderer Ort
func _respawn(p: Dictionary) -> void:
	p.down_t = 0.0
	_give_twin(p)
	p.pos = _hidden_spawn()
	p.yaw = randf() * TAU
	p.change_ready = _time + 8.0
	p.last_pos = p.pos
	_all("_c_player_back", [_player_look(p)])


@rpc("authority", "call_remote", "reliable")
func _c_fired(secs: float) -> void:
	fired = true
	down_left = secs
	if player:
		player.stand()
		player.set_gone(true)
	banner.emit("GEFEUERT! In %d Sekunden bist du als Temporär zurück." % int(secs), Look.RED)


# ---------- Feierabend ----------

## 17 Uhr: Was noch herumliegt, wird entdeckt. Dann wird abgerechnet.
func _closing_time() -> void:
	if poop_owner != 0:
		var o := poop_owner
		poop_owner = 0
		_world("poop", 0, false)
		_trigger("poop", o, "WER WAR DAS?!!", office.BOSS_DESK, "die Putzequipe", null, null)
	if chaos >= target:
		_end_day("team", "Das Büro versinkt im Chaos!")
	else:
		_end_day("boss", "Der Chef hat den Laden im Griff behalten.")


## winner: "team", "boss" oder "" (niemand, z. B. weil alle gegangen sind)
func _end_day(winner: String, reason: String) -> void:
	_pending = []
	var team_n := 0
	for p in players.values():
		if p.played and p.role == "team":
			team_n += 1
	var res: Array = []
	for p in players.values():
		var won: bool = p.played and winner != "" and p.role == winner
		if won:
			var bonus: int = P_WIN + (60 * team_n if p.role == "boss" else 0)
			p.points += bonus
			p.wins += 1
		if p.in_day:
			_summary(p, "end", won)
		if p.played:
			res.append({"slot": p.slot, "name": p.nm, "role": p.role, "points": p.points, "total": p.total + p.points,
				"won": won, "downs": p.downs, "pranks": p.pranks, "hits": p.hits, "misses": p.misses})
			p.total += p.points
			p.points = 0
		p.in_day = false
		p.played = false
	res.sort_custom(func(a, b): return a["points"] > b["points"])
	phase = "end"
	_end_t = 18.0
	print("[Ende] Sieger: %s (%s) Chaos %d/%d  %s" % [winner if winner != "" else "niemand", reason, chaos, target,
		res.map(func(r): return "%s %d%s" % [r["name"], r["points"], " (Chef)" if r["role"] == "boss" else ""])])
	_stat("day_end", {"day": _day_id, "winner": winner, "reason": reason, "chaos": chaos, "target": target, "strikes": strikes,
		"results": res.map(func(r): return {"name": r["name"], "role": r["role"], "points": r["points"], "won": r["won"],
			"fired": r["downs"] > 0, "pranks": r["pranks"].size(), "reports": r["hits"]})})
	_all("_c_end", [res, _end_t, winner, reason, chaos, target])
	_all("_c_roster", [_roster()])


@rpc("authority", "call_remote", "reliable")
func _c_end(res: Array, wait := 18.0, winner := "", reason := "", c := 0, tg := 0) -> void:
	results = res
	end_wait = wait
	end_left = wait
	end_winner = winner
	end_reason = reason
	me["chaos"] = c
	me["target"] = tg
	_bot_ends += 1
	_bot_quit = 0.0
	var mine := my_result()
	career_gain = maxi(0, int(mine.get("points", 0)))
	if not mine.is_empty() and not Net.bot:
		_career_add(career_gain, mine.get("won", false))
	fired = false
	phase = "end"
	if player:
		player.frozen = true
	phase_changed.emit()
	Sfx.play("end" if not mine.get("won", false) else "ding")


func my_result() -> Dictionary:
	for r in results:
		if r["slot"] == my_slot:
			return r
	return {}


## Titel für diesen einen Tag
func rank_title(r: Dictionary) -> String:
	if r.get("role", "team") == "boss":
		if r.get("misses", 0) >= 2:
			return "Blindes Huhn mit Krawatte"
		if r.get("hits", 0) >= 3:
			return "Eiserner Besen"
		return "Chef vom Dienst"
	var pts: int = r.get("points", 0)
	if r.get("downs", 0) >= 2:
		return "Dauergast im Personalbüro"
	if pts >= 1000:
		return "Chaos-Legende"
	if pts >= 500:
		return "Unruhestifter·in mit Talent"
	if pts >= 150:
		return "Praktikant·in mit Potenzial"
	return "Unauffällig … zu unauffällig"


## Karriere: alle Punkte, die je auf diesem Gerät erspielt wurden
func career() -> Dictionary:
	var cfg := ConfigFile.new()
	cfg.load("user://einstellungen.cfg")
	var pts := int(cfg.get_value("karriere", "punkte", 0))
	var i := 0
	for k in CAREER.size():
		if pts >= CAREER[k][0]:
			i = k
	var last: bool = i + 1 >= CAREER.size()
	return {"points": pts, "title": CAREER[i][1], "from": CAREER[i][0], "next": -1 if last else CAREER[i + 1][0],
		"next_title": "" if last else CAREER[i + 1][1], "days": int(cfg.get_value("karriere", "tage", 0)),
		"wins": int(cfg.get_value("karriere", "siege", 0))}


func _career_add(pts: int, won: bool) -> void:
	var cfg := ConfigFile.new()
	cfg.load("user://einstellungen.cfg")
	cfg.set_value("karriere", "punkte", int(cfg.get_value("karriere", "punkte", 0)) + pts)
	cfg.set_value("karriere", "tage", int(cfg.get_value("karriere", "tage", 0)) + 1)
	if won:
		cfg.set_value("karriere", "siege", int(cfg.get_value("karriere", "siege", 0)) + 1)
	cfg.save("user://einstellungen.cfg")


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
		list.append({"name": p.nm, "points": p.total + p.points, "role": p.role if p.in_day else "", "in_day": p.in_day,
			"down": p.down_t > 0.0, "since": int(p.joined)})
	var f := FileAccess.open(Net.stats_path.get_base_dir().path_join("status-%d.json" % Net.port), FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify({"t": int(Time.get_unix_time_from_system()), "phase": phase, "port": Net.port,
			"code": office_code, "public": public_office, "max": MAX_PLAYERS,
			"minute": int(minute), "version": VERSION, "chaos": chaos, "target": target, "strikes": strikes, "players": list}))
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
	var room: String = office.room_at(p.pos)
	st["rooms"][room] = st["rooms"].get(room, 0.0) + delta


## Zusammenfassung eines Spielers für diesen Arbeitstag (einmal: am Ende oder beim Gehen)
func _summary(p: Dictionary, how: String, won: bool) -> void:
	var st: Dictionary = p.st
	if st.is_empty() or st.get("done", true) or not Net.dedicated:
		return
	st["done"] = true
	var rooms := {}
	for r in st["rooms"]:
		rooms[r] = int(st["rooms"][r])
	_pstat(p, "day_player", {"how": how, "role": p.role, "won": won, "points": p.points, "fired": p.downs > 0, "downs": p.downs,
		"pranks": p.pranks.size(), "reports": p.hits, "hits": p.hits, "misses": p.misses,
		"prepared": st["prepared"], "victim": st["victim"], "uses": st["uses"], "late": st["late"],
		"assists": st["assists"], "changes": st["changes"],
		"seconds": int(_time - st["t0"]), "dist": int(st["dist"]), "sprint": int(st["sprint"]), "jumps": st["jumps"],
		"rooms": rooms})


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
	end_left = maxf(0.0, end_left - delta)
	down_left = maxf(0.0, down_left - delta)
	var err := _net_latest - _net_clock
	if absf(err) > 0.5:
		_net_clock = _net_latest
	else:
		_net_clock += err * minf(1.0, delta * 2.0)
	ActorScript.net_clock = _net_clock
	var all: bool = phase != "day" or player == null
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
	var up := Vector3(0, 0.1, 0)
	if Net.lazy and authority:
		# Test: Sobald der Chef im Büro ist, wird der nächste Kollege zur Petze. Der Bot bleibt stehen.
		if _bot_step == 0 and boss != null and boss.state != "away":
			var me_p: Dictionary = players[1]
			var best = null
			for n in npcs:
				if n.present and not n.is_boss and (best == null or n.position.distance_to(me_p.pos) < best.position.distance_to(me_p.pos)):
					best = n
			if best != null:
				_bot_step = 1
				print("[Test] %s soll petzen, Doppelgänger ist %s" % [best.npc_name, npcs[me_p.twin].npc_name])
				best.tattle({"color": me_p.color, "acc": me_p.acc.duplicate(), "acc_color": me_p.acc_color,
					"room": office.room_at(me_p.pos), "pos": me_p.pos, "slot": me_p.slot, "kind": "postit"})
		return
	if my_role == "boss":
		# Testchef: stellt sich neben eine Figur und feuert sie; ab und zu eine Kontrolle; prüft den Kaffee
		match _bot_step % 6:
			0:
				var cands: Array = []
				for s in puppets:
					if puppets[s].present:
						cands.append(puppets[s])
				if cands.is_empty() or randf() < 0.35:
					cands = []
					for n in npc_nodes:
						if n.present:
							cands.append(n)
				if not cands.is_empty():
					player.teleport(cands.pick_random().position + Vector3(0.9, 0.1, 0), 0.0)
			1:
				_bot_report = true
				_bot_t = 1.5
			2:
				if _bot_step % 24 == 2:
					player.teleport(office.COFFEE_POS + Vector3(3.0, 0.1, 3.0), 0.0)
					_bot_hold = true
					_bot_t = 1.5
			3:
				player.teleport(office.COFFEE_POS + Vector3(0, 0.1, 0.5), 0.0)
			4:
				_srv("_s_use")
			5:
				_bot_t = 2.0
		_bot_step += 1
		return
	# Petze unterwegs? Hinlaufen und aufhalten
	var pz: PackedInt32Array = me["petzen"]
	if pz.size() > 0 and pz[0] < npc_nodes.size() and not fired:
		player.teleport(npc_nodes[pz[0]].position + Vector3(0.8, 0.1, 0.0), 0.0)
		_bot_hold = true
		_bot_t = 1.8
		return
	var desk: Vector3 = office.spots[my_desk_spot]["pos"]
	var other: Dictionary = office.desks[(office.spots[my_desk_spot]["desk"] + 3 + _bot_step) % office.desks.size()]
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
			# umziehen im Spind
			player.teleport(office.LOCKER_POS + up, 0.0)
		15:
			_bot_hold = true
			_bot_t = 2.8
		16:
			player.teleport(desk + up, 0.0)
		17:
			_srv("_s_use")
			_bot_t = 6.0
	_bot_step += 1
