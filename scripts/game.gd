extends Node
## Spiellogik «Muncler Center» – Langfinger gegen Ladendetektive.
##
## Ein Einkaufstag (9–19 Uhr) dauert 5 Minuten. Die einen sind LANGFINGER, die anderen AUFPASSER
## (Ladendetektive in Zivil). Alle sehen aus wie ganz normale Kundschaft (jeder Mensch ist der
## Doppelgänger einer echten Kundin oder eines echten Kunden), dazwischen viele brave Figuren.
##   Langfinger: Ware einstecken (Tasche) oder offen in den Korb legen, an der Kasse scannen – oder
##               mogeln –, in der Kabine Etiketten entfernen, umziehen und mit der Beute hinaus.
##               Die Tasche füllt sich sichtbar; ein Fernseher passt gar nicht hinein.
##   Aufpasser:  sehen den Kassenzettel jeder Figur und wie voll ihre Tasche ist, schauen durch die
##               Überwachungskameras, bekommen Tipps von Kundschaft, die etwas gesehen hat, und
##               machen Taschenkontrollen. Wer jemand Unschuldigen kontrolliert, zahlt drauf.
##   Langfinger gewinnen: Beute-Ziel erreicht – oder die Aufpasser kontrollieren drei Unschuldige.
##   Aufpasser gewinnen:  Ladenschluss, bevor das Ziel erreicht ist.
## Fehlen Menschen, spielt der Computer mit: Langfinger-Bots, ein Detektiv in Zivil und immer
## Herr Brunner vom Sicherheitsdienst in Uniform (Alarm am Ausgang, Ausreisser bei der Stichprobe).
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

const VERSION := 8
const MAX_PLAYERS := 8
const NpcScript := preload("res://scripts/npc.gd")
const ActorScript := preload("res://scripts/actor.gd")
const PlayerScript := preload("res://scripts/player.gd")
const GuideScript := preload("res://scripts/guide.gd")

# ---------- Balance ----------
const DAY_START := 540.0          # 09:00
const DAY_END := 1140.0           # 19:00
const DAY_SECONDS := 300.0        # echte Sekunden pro Einkaufstag
const SHOPPERS := 16              # brave Kundschaft
const BAG_MAX := 8                # so viel Platz hat die Tasche (Kaugummi 1 … Konsole 3)
const BASKET_MAX := 8
const SEE_RANGE := 9.0
const CHECK_HOLD := 1.0           # so lange muss ein Aufpasser R halten
const CHECK_RANGE := 2.2
const CHECK_COOLDOWN := 3.0
const MAX_STRIKES := 3            # so viele Unschuldige dürfen die Aufpasser kontrollieren
const GLACE_TIME := 14.0          # Durchsage «Gratis-Glace beim Brunnen!»
const GLACE_COOLDOWN := 70.0
const BAN_TIME := 13.0            # Hausverbot nach dem Erwischtwerden
const CHANGE_COOLDOWN := 20.0
const STICH_P := 0.25             # Stichprobe an der Kasse
const STICH_TIME := 5.0
const ALARM_TIME := 12.0
const DOOR_TIME := 7.0
const CAM_DELAY := 5.0            # so lange, bis jemand die Aufnahme angeschaut hat
const TARGET_BASE := 300          # Beute-Ziel …
const TARGET_HUMAN := 600         # … plus pro Mensch bei den Langfingern
const TARGET_AI := 300            # … plus pro Langfinger-Bot
const BUST_FINE := 100            # Busse, wenn jemand erwischt wird
const SORRY := 100                # Gutschein für Unschuldige, die kontrolliert wurden
const P_CATCH := 150
const P_WRONG := -100
const P_TALK := 40
const P_WIN := 300
const FRECH_MUL := 1.5            # vor den Augen eines Aufpassers eingesteckt
const RECEIPT_BONUS := 0.2        # mit Kassenzettel als Tarnung
const HOLDS := {"talk": 1.3, "mogel": 2.0, "announce": 1.0}
const SECURITY_LOOK := [Color("5d6b84"), [5, 2], Color("2e2a3a")]
const ACC_NAMES := ["Krawatte", "Brille", "Headset", "Haarbüschel", "Fliege", "Badge", "Mütze"]
const FAR := Vector3(9999, 0, 9999)
const NAMES := ["Sandra", "Beat", "Reto", "Monika", "Urs", "Fabienne", "Jürg", "Priska", "Dani", "Corinne",
	"Heinz", "Vreni", "Marco", "Nadine", "Ruedi", "Sabine", "Thomas", "Erika", "Kurt", "Lea", "Pascal", "Yvonne",
	"Hansruedi", "Doris", "Luca", "Jasmin", "Peter", "Rita"]
const CAREER := [[0, "Gelegenheitskundschaft"], [1500, "Schnäppchenjäger·in"], [5000, "Stammkundschaft"], [12000, "Center-Profi"],
	[25000, "Phantom vom Center"], [50000, "Legende der Rolltreppe"], [100000, "Schrecken aller Kaufhäuser"]]

@onready var mall = $"../Mall"
@onready var npcs_root: Node3D = $"../NPCs"
@onready var players_root: Node3D = $"../Players"
@onready var fx_root: Node3D = $"../FX"

var phase := "menu"              # menu, connecting, lobby, day, end
var authority := true            # dieser Rechner rechnet das Spiel
var solo := false
var minute := DAY_START

# ---------- nur auf der Autorität ----------
var players := {}                # Peer-Nummer -> Spielerdaten
var npcs: Array = []
var security = null              # Herr Brunner (immer Computer)
var detective = null             # Detektiv in Zivil (nur ohne menschliche Aufpasser)
var aufsicht = null              # Kassenaufsicht
var sit_by_spot := {}            # Sitzplatz -> Peer-Nummer
var beute := 0                   # so viel haben die Langfinger heute hinausgebracht
var target := 0
var strikes := 0                 # Unschuldige kontrolliert
var glace_ready := 0.0
var _glace_t := 0.0
var _cam_tips: Array = []        # Aufnahmen, die gleich angeschaut werden
var _pending: Array = []         # [Sieger, Grund]: der Tag endet beim nächsten Schritt
var _day_n := 0
var _scores_dirty := false
var _scores_t := 0.0
var _time := 0.0
var _snap_t := 0.0
var _me_t := 0.0
var _rc_t := 0.0
var _end_t := 0.0
var _dbg_t := 0.0
var _pos_t := 0.0
var _watch_t := 0.0
var _ai_glace_t := 60.0
var _day_id := ""
var _wrong: Array = []           # Fehlkontrollen: [Aufpasser, Opfer]
var _best_item := []             # [Wer, Ware, Wert]
var _bot_loot := {}              # Bot-Name -> Beute
var office_code := ""            # privates Center: nur wer den Code hat, kommt rein
var public_office := false       # öffentliches Center: kein Warteraum, der Tag läuft von selbst
var end_wait := 18.0
var _http: HTTPRequest = null

# ---------- bei jedem Spieler ----------
var my_slot := -1
var my_name := ""
var my_role := "thief"           # thief oder guard
var me := {}                     # eigener Stand: Punkte, Tasche, Hinweise …
var roster: Array = []           # [[slot, name, Punkte gesamt, Punkte heute, Rolle (nur eigene Seite)], …]
var results: Array = []
var awards: Array = []
var end_winner := ""             # thief, guard oder "" (niemand)
var end_reason := ""
var end_left := 0.0
var career_gain := 0
var lobby_soon := false
var tips: Array = []             # Steckbriefe (nur Aufpasser)
var busted := false              # gerade erwischt: Hausverbot, gleich zurück
var down_left := 0.0
var player = null                # eigene Figur
var guide = null
var _net_latest := 0.0
var _net_clock := 0.0
var puppets := {}                # slot -> Figur eines Mitspielers
var npc_nodes: Array = []        # alle Figuren (auf der Autorität dasselbe wie npcs)
var mates_npc := {}              # Bots auf deiner Seite (idx -> Name)
var security_idx := -1
var receipts_npc := PackedInt32Array()
var receipts_pl := {}            # slot -> Kassenzettel
var _sent_hold := false
var _sent_report := false
var _sent_cam := -1
var _state_t := 0.0
var _last_witnesses := 0
var _spect_t := 0.0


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
	me = {"points": 0, "carry": 0, "hold": 0.0, "witnesses": 0, "prompt": "", "action": 0,
		"beute": 0, "target": 1, "strikes": 0, "watched": false, "glace": 0.0, "glace_in": 0.0,
		"petzen": PackedInt32Array(), "aim": -1, "bag": [], "basket": [], "receipt": 0, "alarm": 0.0, "stich": 0.0,
		"loot": 0}


# ======================================================================
# Menü-Aktionen
# ======================================================================

func play_solo(nm: String) -> void:
	Net.leave()
	authority = true
	solo = true
	my_name = _clean_name(nm)
	if not players.has(1):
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


## Über den Vermittler ins nächste freie Center (ohne Code), in ein privates (mit Code)
## oder ein neues privates eröffnen (create).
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

func _to(peer: int, method: StringName, args: Array = []) -> void:
	if peer == 1:
		callv(method, args)
	elif peer in multiplayer.get_peers():
		callv("rpc_id", [peer, method] + args)


func _all(method: StringName, args: Array = []) -> void:
	for id in players.keys():
		_to(id, method, args)


func _remote(method: StringName, args: Array = []) -> void:
	for id in players.keys():
		if id != 1:
			_to(id, method, args)


func _srv(method: StringName, args: Array = []) -> void:
	if authority:
		callv(method, args)
	elif multiplayer.multiplayer_peer.get_connection_status() == MultiplayerPeer.CONNECTION_CONNECTED:
		callv("rpc_id", [1, method] + args)


func _sender():
	var id := multiplayer.get_remote_sender_id()
	return players.get(id if id != 0 else 1)


## An alle Menschen einer Seite (thief / guard)
func _side(role: String, method: StringName, args: Array = [], except := 0) -> void:
	for q in players.values():
		if q.in_day and q.role == role and q.id != except:
			_to(q.id, method, args)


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
		"pos": Vector3.ZERO, "yaw": 0.0, "look_yaw": 0.0, "on_floor": true, "sprinting": false,
		"in_day": false, "played": false, "role": "thief", "down_t": 0.0, "downs": 0, "twin": -1,
		"color": Color.WHITE, "acc": [], "acc_color": Color.WHITE,
		"points": 0, "total": 0, "wins": 0, "guard_last": _day_n, "solo_role": "",
		"basket": [], "bag": [], "receipt": 0, "alarm_t": 0.0, "zone": "in", "stich_t": 0.0, "stich_pos": Vector3.ZERO,
		"loot": 0, "steals": [], "hits": 0, "misses": 0, "cctv": -1, "watched": false, "sit_spot": -1,
		"hold": false, "hold_t": 0.0, "hold_kind": "", "report": false, "report_t": 0.0, "report_ready": 0.0, "check_key": -1,
		"change_ready": 0.0, "busy_t": 0.0, "busy_action": 0,
		"action": 0, "prompt": "", "ratio": 0.0, "witnesses": 0, "aim": -1}


func _roster() -> Array:
	var out: Array = []
	for q in players.values():
		out.append([q.slot, q.nm, q.total + maxi(q.points, 0), q.points, q.role if phase == "day" and q.in_day else ""])
	out.sort_custom(func(a, b): return a[0] < b[0])
	return out


## Rangliste für einen Spieler: Die Rolle der anderen Seite bleibt geheim
func _roster_for(p: Dictionary) -> Array:
	var out: Array = []
	for r in _roster():
		var x: Array = r.duplicate()
		if x[4] != "" and x[4] != p.role:
			x[4] = ""
		out.append(x)
	return out


func _send_roster() -> void:
	for q in players.values():
		_to(q.id, "_c_roster", [_roster_for(q)])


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
		var code := Net.clean_code(str(info.get("code", "")))
		if players.is_empty():
			office_code = code
			public_office = code == ""
		elif code != office_code:
			_stat("kick", {"reason": "code"})
			_kick(id, "Dieses Center ist privat." if code == "" else "Dieses Center gibt es nicht mehr.")
			return
	if players.size() >= MAX_PLAYERS:
		_stat("kick", {"reason": "full"})
		_kick(id, "Das Center ist voll (%d Spieler). Versuch es später nochmals." % MAX_PLAYERS)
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
	_send_roster()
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
	players.erase(id)
	_status_t = 0.0
	_all("_c_player_gone", [p.slot])
	_send_roster()
	if players.is_empty():
		_clear_world()
		phase = "lobby"
		office_code = ""
		public_office = false
	elif phase == "day" and not _anyone_in_day():
		_end_day("", "Alle anderen sind gegangen.")


@rpc("authority", "call_remote", "reliable")
func _c_welcome(slot: int, nm: String, code := "", is_public := false) -> void:
	my_slot = slot
	my_name = nm
	office_code = code
	public_office = is_public
	if Net.bot:
		print("[Bot %s] im Center: Code «%s», öffentlich %s" % [nm, code, is_public])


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
	security = null
	detective = null
	aufsicht = null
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
	for s in mall.spots:
		s["occupant"] = null
	mall.close_doors(0.0)
	sit_by_spot.clear()
	mates_npc.clear()
	receipts_npc = PackedInt32Array()
	receipts_pl.clear()
	busted = false
	down_left = 0.0
	beute = 0
	target = 0
	strikes = 0
	_glace_t = 0.0
	glace_ready = 0.0
	_cam_tips.clear()
	_pending = []
	_wrong.clear()
	_best_item = []
	_bot_loot.clear()
	tips.clear()
	tips_changed.emit()
	_reset_me()


func _random_acc() -> Array:
	var a: Array = []
	var pool: Array = range(Blob.ACC_COUNT)
	pool.shuffle()
	for i in randi() % 3:
		a.append(pool[i])
	return a


func _random_look() -> Array:
	return [Look.BODY_COLORS.pick_random(), _random_acc(), Color.from_hsv(randf(), 0.35, 0.8)]


## Wer ist heute was? Allein: abwechselnd. Ab zwei Menschen: einer Aufpasser (ab sechs zwei),
## wer am längsten nicht dran war. Der Rest klaut.
func _assign_roles() -> void:
	var list: Array = players.values()
	for p in list:
		p.role = "thief"
	if list.size() == 1:
		var p0: Dictionary = list[0]
		if Net.role_pref in ["thief", "guard"]:
			p0.role = Net.role_pref
		else:
			p0.role = "thief" if p0.solo_role != "thief" else "guard"
		p0.solo_role = p0.role
		return
	var n_guard := 2 if list.size() >= 6 else 1
	list.shuffle()
	list.sort_custom(func(a, b): return a.guard_last < b.guard_last)
	for i in n_guard:
		list[i].role = "guard"
		list[i].guard_last = _day_n


func start_day() -> void:
	_clear_world()
	minute = DAY_START
	_time = 0.0
	_day_n += 1
	_day_id = "%x%02x" % [int(Time.get_unix_time_from_system()), Net.port % 256]
	_assign_roles()
	glace_ready = 20.0
	_ai_glace_t = randf_range(50.0, 90.0)
	var n_thief := 0
	var n_guard := 0
	for p in players.values():
		if p.role == "guard":
			n_guard += 1
		else:
			n_thief += 1
	var names: Array = NAMES.duplicate()
	names.shuffle()
	# brave Kundschaft
	for i in SHOPPERS:
		var lk := _random_look()
		var n = _make_npc(names.pop_back(), lk[0], lk[1], lk[2], "shopper")
		if i < 11:
			n.start_inside()
		else:
			n.away_t = randf_range(2.0, 40.0)   # kommt später
	# Personal
	var cafe = _make_npc("Frau Graf", Color("e9d8c4"), [1], Color("8e4c5c"), "staff")
	cafe.start_inside()
	aufsicht = _make_npc("Frau Meier", Color("a8b6d6"), [5, 1], Color("5d6b84"), "aufsicht")
	aufsicht.start_inside()
	security = _make_npc("Herr Brunner", SECURITY_LOOK[0], SECURITY_LOOK[1], SECURITY_LOOK[2], "security")
	security.team = "guard"
	security.start_inside()
	# Computer-Mitspieler
	if n_guard == 0:
		var lk2 := _random_look()
		detective = _make_npc(names.pop_back(), lk2[0], lk2[1], lk2[2], "detective")
		detective.team = "guard"
		detective.start_inside()
	var n_ai := clampi(3 - n_thief, 1, 3)
	for i in n_ai:
		var lk3 := _random_look()
		var t = _make_npc(names.pop_back(), lk3[0], lk3[1], lk3[2], "thief")
		t.team = "thief"
		if i == 0:
			t.start_inside()
		else:
			t.away_t = randf_range(5.0, 30.0)
	for p in players.values():
		_enter_day(p, false)
	target = _target()
	phase = "day"
	var names_in: Array = []
	for p in players.values():
		names_in.append("%s (%s)" % [p.nm, "Aufpasser" if p.role == "guard" else "Langfinger"])
		_to(p.id, "_c_day", [_day_setup(p)])
	_send_roster()
	print("[Tag] startet mit %d Spieler(n): %s · Bots: %d Langfinger%s · Ziel %d" % [players.size(), ", ".join(names_in), n_ai,
		", Detektiv" if detective != null else "", target])
	_stat("day_start", {"players": names_in, "npcs": npcs.size(), "private": office_code != "", "target": target,
		"bots": n_ai, "detective": detective != null,
		"guards": ", ".join(players.values().filter(func(q): return q.role == "guard").map(func(q): return q.nm))})


func _target() -> int:
	var h := 0
	var a := 0
	for p in players.values():
		if p.in_day and p.role == "thief":
			h += 1
	for n in npcs:
		if n.kind == "thief":
			a += 1
	return maxi(target, TARGET_BASE + TARGET_HUMAN * h + TARGET_AI * a)


func _make_npc(nm: String, color: Color, acc: Array, acc_color: Color, k: String):
	var npc = NpcScript.new()
	npc.mall = mall
	npc.game = self
	npc.idx = npcs.size()
	npcs_root.add_child(npc)
	npc.setup(nm, color, acc, acc_color, k)
	npc.set_meta("look", [color, acc, acc_color, k == "security"])
	npcs.append(npc)
	npc_nodes.append(npc)
	if k == "security":
		npc.set_tag("SECURITY", Look.WHITE)
	return npc


## Ein Spieler kommt in den Tag: getarnt als Doppelgänger einer braven Kundin / eines Kunden
func _enter_day(p: Dictionary, late: bool) -> void:
	p.in_day = false
	p.sit_spot = -1
	p.twin = -1
	_give_twin(p)
	if late:
		p.pos = _spawn_outside()
		p.yaw = 0.0
	else:
		var sp := _spawn_inside()
		p.pos = sp[0]
		p.yaw = sp[1]
	p.in_day = true
	p.played = true
	p.down_t = 0.0
	p.downs = 0
	p.points = 0
	p.loot = 0
	p.steals = []
	p.hits = 0
	p.misses = 0
	_empty(p)
	p.zone = "out" if late else "in"
	p.cctv = -1
	p.hold = false
	p.hold_t = 0.0
	p.report = false
	p.report_t = 0.0
	p.report_ready = 0.0
	p.check_key = -1
	p.aim = -1
	p.change_ready = 0.0
	p.busy_t = 0.0
	p.last_pos = p.pos
	p.was_floor = true
	p.st = {"t0": _time, "late": late, "dist": 0.0, "sprint": 0.0, "jumps": 0, "rooms": {}, "uses": 0,
		"steals": 0, "banked": 0, "checks": 0, "changes": 0, "untags": 0, "pays": 0, "mogel": 0, "done": false}


func _empty(c) -> void:
	c.basket = []
	c.bag = []
	c.receipt = 0
	c.alarm_t = 0.0
	c.stich_t = 0.0


## Neues Aussehen: genau wie eine brave Figur, die noch kein anderer Spieler kopiert
func _give_twin(p: Dictionary) -> void:
	var taken: Array = []
	for q in players.values():
		if q.id != p.id and q.in_day and q.twin >= 0:
			taken.append(q.twin)
	var pool: Array = []
	var here: Array = []
	for n in npcs:
		if n.kind == "shopper" and n.idx != p.twin and not n.idx in taken and not n.gone:
			pool.append(n)
			if n.present:
				here.append(n)
	if not here.is_empty():
		pool = here
	if pool.is_empty():
		p.twin = -1
		var lk := _random_look()
		p.color = lk[0]
		p.acc = lk[1]
		p.acc_color = lk[2]
		return
	var n = pool.pick_random()
	var look: Array = n.get_meta("look")
	p.twin = n.idx
	p.color = look[0]
	p.acc = (look[1] as Array).duplicate()
	p.acc_color = look[2]


func same_look(look: Array, color: Color, acc: Array, acc_color: Color) -> bool:
	return look[0] == color and look[1] == acc and look[2] == acc_color


## Aussehen eines Spielers für einen Betrachter (mate: gleiche Seite, darf den Namen sehen)
func _player_look(p: Dictionary, viewer: Dictionary) -> Array:
	return [p.slot, p.color, p.acc, p.acc_color, p.pos, p.yaw, p.sit_spot >= 0, p.role == viewer.role, p.down_t > 0.0]


## Irgendwo drinnen, nicht zu nah bei anderen: [Ort, Blickrichtung]
func _spawn_inside() -> Array:
	for k in 40:
		var sid: int = mall.by_kind[["shelf", "shelf", "window", "fountain"].pick_random()].pick_random()
		var pt: Vector3 = mall.spots[sid]["pos"] + Vector3(randf_range(-0.4, 0.4), 0, randf_range(-0.3, 0.3))
		var ok: bool = mall.clear_at(pt, 0.4)
		for q in players.values():
			if q.in_day and q.pos.distance_to(pt) < 6.0:
				ok = false
		for n in npcs:
			if n.present and n.position.distance_to(pt) < 0.9:
				ok = false
		if ok:
			return [pt + Vector3(0, 0.1, 0), mall.spots[sid]["yaw"]]
	return [mall.hall_point() + Vector3(0, 0.1, 0), 0.0]


## Draussen auf dem Parkplatz (wer später kommt oder Hausverbot hatte)
func _spawn_outside() -> Vector3:
	var p: Vector3 = mall.spots[mall.by_kind["park"].pick_random()]["pos"]
	return p + Vector3(randf_range(-1.0, 1.0), 0.1, randf_range(-0.6, 0.6))


func _day_setup(p: Dictionary) -> Dictionary:
	var nl: Array = []
	var mates := {}
	for n in npcs:
		nl.append(n.get_meta("look"))
		if n.team == p.role and n.kind != "security":
			mates[n.idx] = n.npc_name
	var pl: Array = []
	for q in players.values():
		if q.in_day:
			pl.append(_player_look(q, p))
	return {"minute": minute, "you": p.slot, "role": p.role, "npcs": nl, "mates": mates, "security": security.idx if security != null else -1,
		"target": target, "players": pl, "doors": mall.doors_closed}


func _join_running_day(p: Dictionary) -> void:
	p.role = "thief"
	_enter_day(p, true)
	target = _target()
	_to(p.id, "_c_day", [_day_setup(p)])
	for q in players.values():
		if q.id != p.id:
			_to(q.id, "_c_player_join", [_player_look(p, q)])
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
			if look[3]:
				a.set_tag("SECURITY", Look.WHITE)
			npc_nodes.append(a)
	minute = setup["minute"]
	my_slot = setup["you"]
	my_role = setup["role"]
	mates_npc = setup["mates"]
	security_idx = setup["security"]
	busted = false
	_reset_me()
	me["target"] = setup["target"]
	_sent_hold = false
	_sent_report = false
	_sent_cam = -1
	for i in mates_npc:
		if i < npc_nodes.size():
			npc_nodes[i].set_tag("%s (Bot)" % mates_npc[i], Look.GREEN)
	for look in setup["players"]:
		if look[0] == my_slot:
			player = PlayerScript.new()
			player.game = self
			players_root.add_child(player)
			player.setup(look[1], look[2], look[3])
			player.teleport(look[4], look[5])
			guide = GuideScript.new()
			fx_root.add_child(guide)
			guide.setup(self, mall)
		else:
			_c_player_join(look)
	phase = "day"
	phase_changed.emit()
	if my_role == "guard":
		banner.emit("DU BIST AUFPASSER! Finde die Langfinger unter der Kundschaft – Taschenkontrolle mit R.", Look.BLUE)
	else:
		banner.emit("Du bist LANGFINGER. Bringt zusammen %s Fr. Beute raus – unauffällig!" % _fr(setup["target"]), Look.YELLOW)
	Sfx.play("start")


@rpc("authority", "call_remote", "reliable")
func _c_player_join(look: Array) -> void:
	var slot: int = look[0]
	if puppets.has(slot) or slot == my_slot:
		return
	var a = ActorScript.new()
	players_root.add_child(a)
	a.setup_look(look[1], look[2], look[3])
	a.net_apply(look[4], look[5], look[6], 0, 0, not look[8])
	if look[7]:
		a.set_tag(name_of(slot), Look.GREEN)   # die eigene Seite erkennt sich
	puppets[slot] = a


## Jemand hat sich umgezogen
@rpc("authority", "call_remote", "reliable")
func _c_look(slot: int, color: Color, acc: Array, acc_color: Color) -> void:
	if slot == my_slot:
		if player:
			player.set_look(color, acc, acc_color)
	elif puppets.has(slot):
		puppets[slot].set_look(color, acc, acc_color)


## Ein Langfinger-Bot kommt nach dem Hausverbot mit neuem Aussehen zurück
func npc_new_look(n) -> void:
	var lk := _random_look()
	n.set_meta("look", [lk[0], lk[1], lk[2], false])
	n.set_look(lk[0], lk[1], lk[2])
	_remote("_c_npc_look", [n.idx, lk[0], lk[1], lk[2]])


@rpc("authority", "call_remote", "reliable")
func _c_npc_look(i: int, color: Color, acc: Array, acc_color: Color) -> void:
	if i < npc_nodes.size():
		npc_nodes[i].set_look(color, acc, acc_color)


@rpc("authority", "call_remote", "reliable")
func _c_player_out(slot: int) -> void:
	if puppets.has(slot):
		puppets[slot].set_present(false)


@rpc("authority", "call_remote", "reliable")
func _c_player_back(look: Array) -> void:
	var slot: int = look[0]
	if slot == my_slot:
		busted = false
		down_left = 0.0
		if player:
			player.set_look(look[1], look[2], look[3])
			player.set_gone(false)
			player.view_cctv(-1, mall.CAMERAS)
			player.teleport(look[4], look[5])
		banner.emit("Du bist zurück – mit neuem Aussehen, draussen auf dem Parkplatz. Weiter geht's!", Look.GREEN)
		Sfx.play("pop")
	elif puppets.has(slot):
		puppets[slot].set_look(look[1], look[2], look[3])
		puppets[slot].net_apply(look[4], look[5], false, 0, 0, true)


@rpc("authority", "call_remote", "reliable")
func _c_player_gone(slot: int) -> void:
	if puppets.has(slot):
		puppets[slot].queue_free()
		puppets.erase(slot)


# ======================================================================
# Ware, Tasche, Korb
# ======================================================================

func _info(key: String) -> Dictionary:
	return mall.ITEMS.get(key, {"name": "Eigenes", "value": 0, "tag": false, "color": Color.WHITE, "vol": 2})


func items_vol(keys: Array) -> int:
	var v := 0
	for k in keys:
		v += int(_info(k)["vol"])
	return v


func bag_vol(c) -> int:
	var v := 0
	for e in c.bag:
		v += int(_info(e[0])["vol"])
	return v


static func _level(v: int) -> int:
	if v <= 0:
		return 0
	if v <= 2:
		return 1
	if v <= 5:
		return 2
	return 3


## Was man von aussen sieht (siehe actor.carry_mesh)
func carry_code(c) -> int:
	var code := _level(bag_vol(c)) | (_level(items_vol(c.basket)) << 2)
	for e in c.bag:
		if int(_info(e[0])["vol"]) >= 4:
			code |= 16
	for k in c.basket:
		if int(_info(k)["vol"]) >= 4:
			code |= 16
	return code


func has_unpaid(c) -> bool:
	for e in c.bag:
		if not e[1]:
			return true
	return false


func has_tag(c) -> bool:
	for e in c.bag:
		if not e[1] and e[2]:
			return true
	return false


func _unpaid_value(c) -> int:
	var v := 0
	for e in c.bag:
		if not e[1]:
			v += int(_info(e[0])["value"])
	return v


func steal_time(key: String) -> float:
	return 0.6 + 0.45 * float(_info(key)["vol"])


func _fr(n: int) -> String:
	var s := str(absi(n))
	var out := ""
	while s.length() > 3:
		out = "'" + s.right(3) + out
		s = s.left(s.length() - 3)
	return ("-" if n < 0 else "") + s + out


## Wie verdächtig sieht eine Figur aus? (für den Computer-Detektiv: volle Tasche, kleiner Kassenzettel)
func suspicion(c) -> float:
	var lvl := _level(bag_vol(c))
	var s := lvl * 1.4
	if c.receipt <= 0:
		s += 1.0
	elif c.receipt < 25 * lvl:
		s += 0.5
	if c.alarm_t > 0.0:
		s += 10.0
	return s


# ======================================================================
# Orte belegen
# ======================================================================

func spot_has_player(sid: int) -> bool:
	return sit_by_spot.has(sid)


func claim(kind: String, npc) -> int:
	var ids: Array = mall.by_kind.get(kind, []).duplicate()
	ids.shuffle()
	for sid in ids:
		var s: Dictionary = mall.spots[sid]
		if s["occupant"] == null and not sit_by_spot.has(sid):
			s["occupant"] = npc
			return sid
	return -1


func release(sid: int, npc) -> void:
	if mall.spots[sid]["occupant"] == npc:
		mall.spots[sid]["occupant"] = null


# ======================================================================
# Wer sieht wen?
# ======================================================================

## Kundschaft und Personal, die diesen Punkt gerade sehen (keine Langfinger-Bots)
func _witnesses(pos: Vector3, self_npc = null) -> Array:
	var eye := pos + Vector3.UP
	var out: Array = []
	for n in npcs:
		if n == self_npc or not n.present or n.gone or n.activity == "petze" or n.team == "thief":
			continue
		var r := 11.0 if n.team == "guard" else SEE_RANGE
		if n.sees(eye, r):
			out.append(n)
	return out


func npc_witness_count(self_npc) -> int:
	var c := 0
	for n in _witnesses(self_npc.position, self_npc):
		if n.team != "guard":
			c += 1
	return c


## Sieht ein Aufpasser-Bot (Detektiv, Herr Brunner) diese Figur?
func ai_guard_sees(n) -> bool:
	for g in [detective, security]:
		if g != null and g.present and g != n and g.sees(n.position + Vector3.UP, 11.0):
			return true
	return false


## Schaut ein menschlicher Aufpasser gerade hierher (mit eigenen Augen oder durch eine Kamera)?
func human_guard_sees(pos: Vector3) -> bool:
	var eye := pos + Vector3.UP
	for g in players.values():
		if not g.in_day or g.role != "guard" or g.down_t > 0.0:
			continue
		if g.cctv >= 0 and g.cctv < mall.CAMERAS.size():
			if mall.cam_sees(g.cctv, eye):
				return true
			continue
		var to := Vector2(pos.x - g.pos.x, pos.z - g.pos.z)
		if to.length() > 14.0:
			continue
		var fwd := Vector2(-sin(g.look_yaw), -cos(g.look_yaw))
		if to.length() > 1.5 and to.normalized().dot(fwd) < 0.55:
			continue
		var q := PhysicsRayQueryParameters3D.create(g.pos + Vector3(0, 1.5, 0), eye, 1)
		if mall.get_world_3d().direct_space_state.intersect_ray(q).is_empty():
			return true
	return false


## Ist ein Aufpasser (Mensch oder Bot) in der Nähe? (für den Frech-Bonus)
func _guard_near(pos: Vector3, r := 6.0) -> bool:
	for g in players.values():
		if g.in_day and g.role == "guard" and g.down_t <= 0.0 and g.pos.distance_to(pos) < r:
			return true
	for g in [detective, security]:
		if g != null and g.present and g.position.distance_to(pos) < r:
			return true
	return false


## Wohin rennt eine Petze? Zum nächsten Aufpasser.
func guard_pos_near(pos: Vector3) -> Vector3:
	var best := FAR
	var bd := INF
	for g in players.values():
		if g.in_day and g.role == "guard" and g.down_t <= 0.0:
			var d: float = g.pos.distance_to(pos)
			if d < bd:
				bd = d
				best = g.pos
	if best == FAR:
		for g in [detective, security]:
			if g != null and g.present:
				var d2: float = g.position.distance_to(pos)
				if d2 < bd:
					bd = d2
					best = g.position
	return best


func _human_guards() -> bool:
	for g in players.values():
		if g.in_day and g.role == "guard":
			return true
	return false


# ======================================================================
# Ereignisse an alle
# ======================================================================

func _popup(pos: Vector3, text: String, color: Color, size := 72, sfx := "") -> void:
	_c_popup(pos, text, color, size, sfx)
	_remote("_c_popup", [pos, text, color, size, sfx])


@rpc("authority", "call_remote", "reliable")
func _c_popup(pos: Vector3, text: String, color: Color, size: int, sfx: String) -> void:
	if Net.dedicated:
		return
	Look.popup(fx_root, pos, text, color, size)
	if sfx != "":
		Sfx.play_at(sfx, pos, _ear())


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


@rpc("authority", "call_remote", "reliable")
func _c_banner(text: String, color: Color, sfx: String) -> void:
	banner.emit(text, color)
	if sfx != "":
		Sfx.play(sfx)


@rpc("authority", "call_remote", "reliable")
func _c_log(text: String) -> void:
	log_added.emit(text)


@rpc("authority", "call_remote", "reliable")
func _c_alarm(pos: Vector3) -> void:
	mall.alarm()
	mall.close_doors(DOOR_TIME)
	Sfx.play_at("alarm", pos, _ear())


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
				start_day()
		return
	if phase != "day":
		return
	_time += delta
	_net_latest = _time
	minute += delta * (DAY_END - DAY_START) / (Net.show_time if Net.show_time > 0.0 else DAY_SECONDS)
	_glace_t = maxf(0.0, _glace_t - delta)
	for n in npcs:
		n.tick(delta, minute)
		if n.present and n.is_customer():
			_customer_tick(n, n.position, delta)
			n.carrying = carry_code(n)
			n.set_alarm(n.alarm_t > 0.0)
	if player and players.has(1) and players[1].in_day and players[1].down_t <= 0.0:
		var lp: Dictionary = players[1]
		lp.pos = player.global_position
		lp.yaw = player.face_yaw
		lp.look_yaw = player.cam_yaw
		lp.on_floor = player.is_on_floor()
		lp.sprinting = player.sprinting
		lp.cctv = player.cctv
	for p in players.values():
		if not p.in_day:
			continue
		if p.down_t > 0.0:
			p.down_t -= delta
			if p.down_t <= 0.0:
				_respawn(p)
			continue
		_track(p, delta)
		if p.role == "thief":
			_customer_tick(p, p.pos, delta)
		_interact(p, delta)
		if p.id != 1 and puppets.has(p.slot):
			puppets[p.slot].net_apply(p.pos, p.yaw, p.sit_spot >= 0, p.action, carry_code(p), true, _time, p.alarm_t > 0.0)
	# Wird ein Langfinger beobachtet? (sagt nicht, von wem)
	_watch_t -= delta
	if _watch_t <= 0.0:
		_watch_t = 0.3
		for p in players.values():
			if p.in_day and p.role == "thief" and p.down_t <= 0.0:
				p.watched = human_guard_sees(p.pos) or _ai_guard_sees_pos(p.pos)
	# Aufnahmen der Überwachungskameras werden angeschaut
	while not _cam_tips.is_empty() and _cam_tips[0]["t"] <= _time:
		var ct: Dictionary = _cam_tips.pop_front()
		_send_tip(ct["tip"], mall.camera_name(ct["cam"]))
	# Ohne menschliche Aufpasser macht Herr Brunner ab und zu selbst eine Durchsage
	if not _human_guards():
		_ai_glace_t -= delta
		if _ai_glace_t <= 0.0:
			_ai_glace_t = randf_range(80.0, 120.0)
			_announce({})
	if players.has(1):
		_c_me(_me_state(players[1]))
	_pos_t -= delta
	if _pos_t <= 0.0 and Net.dedicated:
		_pos_t = 5.0
		for p in players.values():
			if p.in_day and p.down_t <= 0.0:
				_pstat(p, "pos", {"x": snappedf(p.pos.x, 0.1), "z": snappedf(p.pos.z, 0.1), "room": mall.room_at(p.pos),
					"role": p.role, "m": int(minute), "bag": bag_vol(p), "cctv": p.cctv})
	_me_t -= delta
	if _me_t <= 0.0:
		_me_t = 0.1
		for p in players.values():
			if p.id != 1:
				_c_me.rpc_id(p.id, _me_state(p))
	_rc_t -= delta
	if _rc_t <= 0.0:
		_rc_t = 0.5
		_send_receipts()
	_snap_t -= delta
	if _snap_t <= 0.0:
		_snap_t = 0.05
		_send_snapshot()
	_scores_t -= delta
	if _scores_dirty and _scores_t <= 0.0:
		_scores_dirty = false
		_scores_t = 0.5
		_send_roster()
	if Net.show_time > 0.0 and Net.dedicated or OS.get_cmdline_user_args().has("--debug"):
		_dbg_t += delta
		if _dbg_t > 10.0:
			_dbg_t = 0.0
			var st := {}
			for n in npcs:
				var k: String = "%s/%s" % [n.kind, n.activity if n.state != "away" else "weg"]
				st[k] = st.get(k, 0) + 1
			print("[%02d:%02d] Beute %d/%d, Fehlkontrollen %d  %s" % [int(minute) / 60, int(minute) % 60, beute, target, strikes, st])
	if not _pending.is_empty():
		_end_day(_pending[0], _pending[1])
	elif minute >= DAY_END:
		_closing_time()
	elif not _anyone_in_day():
		_end_day("", "")


func _ai_guard_sees_pos(pos: Vector3) -> bool:
	for g in [detective, security]:
		if g != null and g.present and g.sees(pos + Vector3.UP, 11.0):
			return true
	return false


func _anyone_in_day() -> bool:
	for p in players.values():
		if p.in_day:
			return true
	return false


## Für jede Figur mit Tasche: Ausgang, Alarm, Beute, Stichprobe
func _customer_tick(c, pos: Vector3, delta: float) -> void:
	if c.alarm_t > 0.0:
		c.alarm_t = maxf(0.0, c.alarm_t - delta)
	# Stichprobe an der Kasse
	if c.stich_t > 0.0:
		var sp: Vector3 = c.stich_pos if c is Dictionary else mall.spots[c.stich_spot]["pos"] if c.stich_spot >= 0 else pos
		if Vector2(pos.x - sp.x, pos.z - sp.z).length() > 2.3:
			c.stich_t = 0.0
			_ran_away(c, pos)
		else:
			c.stich_t -= delta
			if c.stich_t <= 0.0:
				_stich_done(c, pos)
	# Ausgang: hinaus durch die Diebstahlsicherung, drinnen ist man wieder «in»
	var z := pos.z
	match c.zone:
		"in":
			if z > mall.GATE_Z + 0.25:
				c.zone = "gate"
				if has_tag(c) or not c.basket.is_empty():
					_alarm(c, pos)
		"gate":
			if z < mall.GATE_Z - 0.5:
				c.zone = "in"
			elif z > mall.OUTSIDE_Z + 0.3:
				c.zone = "out"
		"out":
			if z < mall.OUTSIDE_Z - 0.3:
				c.zone = "back"
		"back":
			if z < mall.GATE_Z - 0.5:
				c.zone = "in"
			elif z > mall.OUTSIDE_Z + 0.3:
				c.zone = "out"
	if c.zone == "out" and c.alarm_t <= 0.0 and (has_unpaid(c) or not c.basket.is_empty()):
		_bank(c)
	elif c.zone == "out" and c.alarm_t <= 0.0 and (not c.bag.is_empty()) and c is Dictionary:
		# nur Bezahltes: ins Auto damit, die Tasche ist wieder leer
		c.bag = []
		c.receipt = 0


# ---------- Stand an die Spieler ----------

func _me_state(p: Dictionary) -> Array:
	var petzen := PackedInt32Array()
	if p.role == "thief":
		for n in npcs:
			if n.activity == "petze":
				petzen.append(n.idx)
	return [p.points, carry_code(p), p.ratio, p.witnesses, p.prompt, p.action, beute, target, strikes,
		p.watched and p.role == "thief", _glace_t, maxf(0.0, glace_ready - _time), petzen, p.aim,
		p.bag, p.basket, p.receipt, p.alarm_t, p.stich_t, p.loot]


@rpc("authority", "call_remote", "unreliable_ordered")
func _c_me(a: Array) -> void:
	me = {"points": a[0], "carry": a[1], "hold": a[2], "witnesses": a[3], "prompt": a[4], "action": a[5],
		"beute": a[6], "target": a[7], "strikes": a[8], "watched": a[9], "glace": a[10], "glace_in": a[11],
		"petzen": a[12], "aim": a[13], "bag": a[14], "basket": a[15], "receipt": a[16], "alarm": a[17], "stich": a[18],
		"loot": a[19]}
	if player and not busted:
		player.set_carry(a[1])
		player.action = a[5]
	if a[3] > 0 and _last_witnesses == 0:
		Sfx.play("uhoh", -6.0)
	_last_witnesses = a[3]


func _send_snapshot() -> void:
	var nd := PackedFloat32Array()
	nd.resize(npcs.size() * 4)
	for i in npcs.size():
		var n = npcs[i]
		nd[i * 4] = n.position.x
		nd[i * 4 + 1] = n.position.z
		nd[i * 4 + 2] = n.yaw
		nd[i * 4 + 3] = float((1 if n.present else 0) | (2 if n.sitting else 0) | (n.action << 2) | (n.carrying << 6)
			| (2048 if n.alarm_t > 0.0 else 0))
	var pd := PackedFloat32Array()
	for p in players.values():
		if p.in_day and p.down_t <= 0.0:
			var code: int = (1 if p.sit_spot >= 0 else 0) | (carry_code(p) << 1) | (p.action << 6) | (1024 if p.alarm_t > 0.0 else 0)
			pd.append_array(PackedFloat32Array([p.slot, p.pos.x, p.pos.y, p.pos.z, p.yaw, code]))
	_remote("_c_snap", [_time, minute, nd, pd])


@rpc("authority", "call_remote", "unreliable")
func _c_snap(t: float, m: float, nd: PackedFloat32Array, pd: PackedFloat32Array) -> void:
	if phase != "day":
		return
	if t <= _net_latest and t > _net_latest - 5.0:
		return
	_net_latest = t
	minute = m
	var count: int = mini(npc_nodes.size(), nd.size() / 4)
	for i in count:
		var code := int(nd[i * 4 + 3])
		npc_nodes[i].net_apply(Vector3(nd[i * 4], 0, nd[i * 4 + 1]), nd[i * 4 + 2], code & 2 != 0, (code >> 2) & 15,
			(code >> 6) & 31, code & 1 != 0, t, code & 2048 != 0)
	for k in pd.size() / 6:
		var slot := int(pd[k * 6])
		if slot == my_slot or not puppets.has(slot):
			continue
		var c := int(pd[k * 6 + 5])
		puppets[slot].net_apply(Vector3(pd[k * 6 + 1], pd[k * 6 + 2], pd[k * 6 + 3]), pd[k * 6 + 4], c & 1 != 0, (c >> 6) & 15,
			(c >> 1) & 31, true, t, c & 1024 != 0)


## Kassenzettel aller Figuren mit Tasche (nur an die Aufpasser)
func _send_receipts() -> void:
	var nr := PackedInt32Array()
	nr.resize(npcs.size())
	for i in npcs.size():
		var n = npcs[i]
		nr[i] = n.receipt if n.present and n.is_customer() and n.team != "guard" and (n.receipt > 0 or not n.bag.is_empty()) else -1
	var pr := PackedInt32Array()
	for p in players.values():
		if p.in_day and p.role == "thief" and p.down_t <= 0.0 and (p.receipt > 0 or not p.bag.is_empty()):
			pr.append_array(PackedInt32Array([p.slot, p.receipt]))
	_side("guard", "_c_receipts", [nr, pr])


@rpc("authority", "call_remote", "unreliable")
func _c_receipts(nr: PackedInt32Array, pr: PackedInt32Array) -> void:
	receipts_npc = nr
	receipts_pl.clear()
	for k in pr.size() / 2:
		receipts_pl[pr[k * 2]] = pr[k * 2 + 1]


# ---------- Eingaben der eigenen Figur ----------

## Der Hinweistext zerlegt, für die Knöpfe auf dem Handy: [Benutzen, Halten, Kontrolle, übrige Hinweise]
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


## Nächste Überwachungskamera (Aufpasser; nach der letzten wieder die eigene Sicht)
func next_cam() -> void:
	if player == null or my_role != "guard" or busted:
		return
	var i: int = player.cctv + 1
	if i >= mall.CAMERAS.size():
		i = -1
	player.view_cctv(i, mall.CAMERAS)
	Sfx.play("click", -4.0)


func _local_input(delta: float) -> void:
	if phase != "day" or player == null:
		return
	if busted:
		# Hausverbot: Bis zur Rückkehr durch die Kameras zuschauen
		_spect_t -= delta
		if _spect_t <= 0.0:
			_spect_t = 4.0
			player.view_cctv((player.cctv + 1) % mall.CAMERAS.size(), mall.CAMERAS)
		return
	var can: bool = player.can_control()
	if Net.bot:
		_bot_tick(delta)
	elif can and Input.is_action_just_pressed("use"):
		_srv("_s_use")
	if can and Input.is_action_just_pressed("cams"):
		next_cam()
	if player.cctv != _sent_cam:
		_sent_cam = player.cctv
		_srv("_s_cam", [_sent_cam])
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
			_s_state.rpc_id(1, player.global_position, player.face_yaw, (1 if player.is_on_floor() else 0) | (2 if player.sprinting else 0), player.cam_yaw)


@rpc("any_peer", "call_remote", "unreliable_ordered")
func _s_state(pos: Vector3, yaw: float, code: int, look_yaw := 0.0) -> void:
	var p = _sender()
	if p == null or not p.in_day or p.sit_spot >= 0 or p.down_t > 0.0:
		return
	p.pos = pos
	p.yaw = yaw
	p.look_yaw = look_yaw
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
func _s_cam(i: int) -> void:
	var p = _sender()
	if p != null and p.role == "guard":
		p.cctv = i
		if i >= 0:
			_pstat(p, "cctv", {"cam": i, "m": int(minute)})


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


# ---------- Was kann man hier tun? ----------

func _find_target(p: Dictionary) -> Dictionary:
	if p.sit_spot >= 0:
		return {"type": "seat", "spot": p.sit_spot}
	var pos: Vector3 = p.pos
	if p.role == "thief":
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
	var bd := 99.0
	var reach := {"kasse": 1.0, "cabin": 0.9, "shelf": 1.25, "bench": 0.9, "cafe": 0.9}
	for k in reach:
		if p.role == "guard" and k not in ["bench", "cafe"]:
			continue
		for sid in mall.by_kind.get(k, []):
			var s: Dictionary = mall.spots[sid]
			var d := Vector2(pos.x - s["pos"].x, pos.z - s["pos"].z).length()
			if d < reach[k] and d < bd:
				bd = d
				best = {"type": "seat" if s["seat"] else k, "spot": sid}
	return best


func _npc_on_spot(sid: int) -> bool:
	var occ = mall.spots[sid]["occupant"]
	return occ != null and occ.state == "at" and occ.spot == sid


## Teuerste Ware im Korb, die in die Tasche passt
func _pocketable(p: Dictionary) -> String:
	var best := ""
	var bv := -1
	for k in p.basket:
		var info := _info(k)
		if int(info["vol"]) <= 3 and bag_vol(p) + int(info["vol"]) <= BAG_MAX and int(info["value"]) > bv:
			bv = int(info["value"])
			best = k
	return best


func _most_valuable(keys: Array) -> String:
	var best := ""
	var bv := -1
	for k in keys:
		if int(_info(k)["value"]) > bv:
			bv = int(_info(k)["value"])
			best = k
	return best


## Was geht mit E (benutzen) und F (halten)? Liefert [E-Art, E-Text, F-Art, F-Text, F-Ware]
func _options(p: Dictionary, t: Dictionary) -> Array:
	var e_kind := ""
	var e_text := ""
	var f_kind := ""
	var f_text := ""
	var f_item := ""
	var thief: bool = p.role == "thief"
	match t.get("type", ""):
		"petze":
			f_kind = "talk"
			f_text = "Petze ablenken"
		"seat":
			var sid: int = t["spot"]
			var taken: bool = _npc_on_spot(sid) or (sit_by_spot.has(sid) and sit_by_spot[sid] != p.id)
			if p.sit_spot == sid:
				e_kind = "stand"
				e_text = "Aufstehen"
			elif not taken:
				e_kind = "sit"
				e_text = "Hinsetzen"
		"kasse":
			if p.stich_t > 0.0:
				e_text = "(Stichprobe – kurz warten!)"
			elif p.basket.is_empty():
				e_text = "(Kasse: zuerst Ware in den Korb legen)"
			else:
				var total := 0
				for k in p.basket:
					total += int(_info(k)["value"])
				e_kind = "pay"
				e_text = "Scannen und bezahlen (%d Artikel, %s Fr.)" % [p.basket.size(), _fr(total)]
				f_kind = "mogel"
				f_item = _most_valuable(p.basket)
				f_text = "Mogeln: %s nicht scannen" % _info(f_item)["name"]
		"cabin":
			if _time >= p.change_ready:
				e_kind = "change"
				e_text = "Umziehen (neues Aussehen)"
			else:
				e_text = "(Umziehen wieder in %d s)" % int(ceil(p.change_ready - _time))
			var n_tag := 0
			for e in p.bag:
				if not e[1] and e[2]:
					n_tag += 1
			if n_tag > 0:
				f_kind = "untag"
				f_text = "Etiketten entfernen (%d)" % n_tag
		"shelf":
			var key: String = mall.spots[t["spot"]]["item"]
			var info := _info(key)
			var nm: String = info["name"]
			var vol := int(info["vol"])
			if items_vol(p.basket) + vol <= BASKET_MAX:
				e_kind = "basket"
				e_text = "In den Korb: %s (%s Fr.)" % [nm, _fr(info["value"])]
			else:
				e_text = "(Korb voll)"
			if vol >= 4:
				f_text = "(%s passt nicht in die Tasche – Korb und Kasse!)" % nm
			elif bag_vol(p) + vol > BAG_MAX:
				f_text = "(Tasche voll)"
			else:
				f_kind = "steal"
				f_item = key
				f_text = "Einstecken: %s (%s Fr.%s)" % [nm, _fr(info["value"]), ", Etikett" if info["tag"] else ""]
	if thief and f_kind == "" and f_text == "" and p.sit_spot < 0 and not p.basket.is_empty():
		var k2 := _pocketable(p)
		if k2 != "":
			f_kind = "pocket"
			f_item = k2
			f_text = "Aus dem Korb einstecken: %s" % _info(k2)["name"]
	if not thief and f_kind == "" and p.sit_spot < 0:
		if _time >= glace_ready:
			f_kind = "announce"
			f_text = "Durchsage: Gratis-Glace beim Brunnen!"
	return [e_kind, e_text, f_kind, f_text, f_item]


func _hold_need(kind: String, item: String, p: Dictionary) -> float:
	match kind:
		"steal", "pocket":
			return steal_time(item)
		"untag":
			var n := 0
			for e in p.bag:
				if not e[1] and e[2]:
					n += 1
			return 0.8 + 0.6 * n
	return HOLDS.get(kind, 1.0)


## Wen würde ein Aufpasser jetzt kontrollieren? Die nächste Figur in Reichweite: [Bot/NPC, Spieler]
func _check_target(p: Dictionary) -> Array:
	var best: Array = []
	var bd := CHECK_RANGE
	var pos: Vector3 = p.pos
	for n in npcs:
		if n.present and not n.gone and n.is_customer() and n.team != "guard":
			var d := Vector2(pos.x - n.position.x, pos.z - n.position.z).length()
			if d < bd:
				bd = d
				best = [n, null]
	for q in players.values():
		if q.in_day and q.id != p.id and q.role == "thief" and q.down_t <= 0.0:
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
		if p.hold_kind != f_kind:
			p.hold_kind = f_kind
			p.hold_t = 0.0
		p.hold_t += delta
		p.action = 7 if f_kind in ["talk", "announce"] else 1
		if f_kind == "talk":
			t["npc"].hold_still()
		elif f_kind in ["steal", "pocket", "mogel"]:
			# Wer sieht gerade zu? Fragezeichen – und einer von ihnen wird petzen.
			for n in _witnesses(p.pos):
				if f_kind == "mogel" and n.position.distance_to(p.pos) > 4.5 and n.kind != "aufsicht":
					continue
				p.witnesses += 1
				var ai_guard: bool = n.team == "guard"
				_mark_npc(n, "!" if ai_guard else "?", Look.RED if ai_guard else Look.YELLOW)
				if ai_guard and p.hold_t > 0.4:
					n.chase(null, p)
		var need := _hold_need(f_kind, o[4], p)
		p.ratio = p.hold_t / need
		if p.hold_t >= need:
			p.hold_t = 0.0
			p.ratio = 0.0
			_do(p, f_kind, t, o[4])
	else:
		p.hold_t = 0.0
		p.hold_kind = ""

	# Taschenkontrolle: nah an eine Figur heran und R halten
	var r_text := ""
	if p.role == "guard" and p.sit_spot < 0 and p.hold_t <= 0.0:
		var rt := _check_target(p)
		if not rt.is_empty():
			var key: int = rt[0].idx if rt[0] != null else 1000 + rt[1].slot
			if key != p.check_key:
				p.check_key = key
				p.report_t = 0.0
			p.aim = key
			if _time < p.report_ready:
				r_text = "(kurz durchatmen …)"
			else:
				r_text = "[R halten] Taschenkontrolle"
				if p.report:
					p.report_t += delta
					p.action = 7
					p.ratio = p.report_t / CHECK_HOLD
					if p.report_t >= CHECK_HOLD:
						p.report_t = 0.0
						p.ratio = 0.0
						p.report_ready = _time + CHECK_COOLDOWN
						check_figure(rt[0], rt[1], p)
				else:
					p.report_t = 0.0
		else:
			p.report_t = 0.0
			p.check_key = -1
	else:
		p.report_t = 0.0

	var lines: Array = []
	if o[1] != "":
		lines.append(o[1] if o[1].begins_with("(") else "[E] " + o[1])
	if o[3] != "":
		lines.append(o[3] if o[3].begins_with("(") else "[F halten] " + o[3])
	if r_text != "":
		lines.append(r_text)
	p.prompt = "     ".join(lines)


func _do(p: Dictionary, kind: String, t: Dictionary, item: String) -> void:
	match kind:
		"talk":
			_intercept(p, t["npc"])
		"steal":
			_steal(p, item, false)
		"pocket":
			_steal(p, item, true)
		"mogel":
			_pay(p, t["spot"], true)
		"untag":
			_untag(p)
		"announce":
			_announce(p)


func _free_seat(p: Dictionary) -> void:
	if p.sit_spot >= 0:
		sit_by_spot.erase(p.sit_spot)
		p.sit_spot = -1


func _use(p: Dictionary, t: Dictionary, o: Array) -> void:
	var e_kind: String = o[0]
	match e_kind:
		"stand":
			_free_seat(p)
			_to(p.id, "_c_stand")
		"sit":
			var sid: int = t["spot"]
			var s: Dictionary = mall.spots[sid]
			p.sit_spot = sid
			sit_by_spot[sid] = p.id
			p.pos = s["pos"]
			p.yaw = s["yaw"]
			_to(p.id, "_c_sit", [s["pos"], s["yaw"]])
			_used(p, "sit")
		"basket":
			var key: String = mall.spots[t["spot"]]["item"]
			p.basket.append(key)
			p.busy_t = 0.7
			p.busy_action = 1
			_to(p.id, "_c_log", ["In den Korb: %s" % _info(key)["name"]])
			_used(p, "basket")
		"pay":
			_pay(p, t["spot"], false)
		"change":
			_change(p)


# ---------- Klauen, Kasse, Kabine ----------

## Ein Spieler steckt etwas ein (vom Regal oder aus dem Korb)
func _steal(p: Dictionary, key: String, from_basket: bool) -> void:
	var info := _info(key)
	if from_basket:
		p.basket.erase(key)
	var frech := _guard_near(p.pos)
	p.bag.append([key, false, bool(info["tag"]), frech])
	var seen := _after_steal(p.pos, p.color, p.acc, p.acc_color, p.slot, key, null, p)
	var t := "Eingesteckt: %s (%s Fr.)" % [info["name"], _fr(info["value"])]
	var col := Look.YELLOW
	var sfx := "pop"
	if seen[0] != "":
		t += " – %s hat dich gesehen und rennt zu den Aufpassern! Ablenken (F) oder umziehen." % seen[0]
		col = Look.RED
		sfx = "uhoh"
	elif seen[1]:
		t += " – Achtung, eine Kamera hat dich gefilmt!"
		col = Look.ORANGE
		sfx = "uhoh"
	else:
		t += " – niemand hat's gesehen."
		if frech:
			t += " Frech, so nah beim Aufpasser: ×1,5!"
	if info["tag"]:
		t += " Etikett noch dran!"
	_to(p.id, "_c_banner", [t, col, sfx])
	p.st["steals"] = p.st.get("steals", 0) + 1
	_pstat(p, "steal", {"item": key, "value": info["value"], "room": mall.room_at(p.pos), "basket": from_basket,
		"witness": seen[0] != "", "camera": seen[1], "frech": frech, "m": int(minute)})


## Langfinger-Bot steckt etwas ein
func npc_steal(n, key: String) -> void:
	var info := _info(key)
	n.bag.append([key, false, bool(info["tag"]), _guard_near(n.position)])
	var look: Array = n.get_meta("look")
	_after_steal(n.position, look[0], look[1], look[2], -1, key, n, null)


## Wer hat es gesehen? Petze losschicken, Aufpasser-Bots greifen ein, Kamera merkt es sich.
## Liefert [Name der Petze oder "", Kamera hat gefilmt]
func _after_steal(pos: Vector3, color: Color, acc: Array, acc_color: Color, slot: int, key: String, self_npc, p) -> Array:
	var room: String = mall.room_at(pos)
	var info := {"color": color, "acc": acc.duplicate(), "acc_color": acc_color, "room": room, "pos": pos, "slot": slot,
		"what": _info(key)["name"], "npc": self_npc.idx if self_npc != null else -1}
	var snitch = null
	var sd := 999.0
	for n in _witnesses(pos, self_npc):
		if n.team == "guard":
			n.chase(self_npc, p)
			continue
		if n.kind == "aufsicht":
			continue
		var dn: float = n.position.distance_to(pos)
		if dn < sd:
			sd = dn
			snitch = n
	if snitch != null and guard_pos_near(pos).x < 9000.0:
		snitch.tattle(info)
		_side("thief", "_c_log", ["Petze unterwegs: %s hat etwas gesehen!" % snitch.npc_name])
	else:
		snitch = null
	var cam: int = mall.camera_sees(pos + Vector3.UP)
	if cam >= 0:
		_cam_tips.append({"t": _time + CAM_DELAY, "tip": info, "cam": cam})
	return [snitch.npc_name if snitch != null else "", cam >= 0]


## An der Kasse: alles scannen – oder beim Mogeln das Teuerste nicht
func _pay(c, sid: int, mogel: bool) -> Dictionary:
	var skip := _most_valuable(c.basket) if mogel else ""
	var total := 0
	for k in c.basket:
		if k == skip:
			c.bag.append([k, false, bool(_info(k)["tag"]), false])
			skip = "#"
		else:
			total += int(_info(k)["value"])
			c.bag.append([k, true, false, false])
	c.basket = []
	c.receipt += total
	var pos: Vector3 = c.pos if c is Dictionary else c.position
	var res := {"total": total, "stich": false}
	if c is Dictionary:
		c.busy_t = 1.2
		c.busy_action = 1
		var t := "Bezahlt: %s Fr." % _fr(total)
		if mogel:
			t = "Gemogelt! Bezahlt nur %s Fr." % _fr(total)
		_to(c.id, "_c_banner", [t, Look.GREEN if not mogel else Look.YELLOW, "kaching"])
		c.st["pays" if not mogel else "mogel"] = c.st.get("pays" if not mogel else "mogel", 0) + 1
		_pstat(c, "pay", {"total": total, "mogel": mogel, "m": int(minute)})
	# Stichprobe: zufällig – oder sicher, wenn die Kassenaufsicht das Mogeln gesehen hat
	var caught_eye := false
	if mogel and aufsicht != null and aufsicht.present and aufsicht.sees(pos + Vector3.UP, 7.0):
		caught_eye = true
	if caught_eye or randf() < STICH_P:
		_start_stich(c, sid, pos, caught_eye)
		res["stich"] = true
	return res


func npc_pay(n, mogel: bool) -> void:
	_pay(n, n.spot, mogel)


func _start_stich(c, sid: int, pos: Vector3, seen: bool) -> void:
	c.stich_t = STICH_TIME
	if c is Dictionary:
		c.stich_pos = pos
		_to(c.id, "_c_banner", ["STICHPROBE! %s Bleib an der Kasse stehen …" % ("Die Aufsicht hat genau hingeschaut." if seen else "Zufällig ausgewählt."), Look.ORANGE, "uhoh"])
	else:
		c.stich_spot = sid
	_popup(pos + Vector3.UP * 2.3, "STICHPROBE", Look.ORANGE, 52, "ding")
	if aufsicht != null:
		aufsicht.go_check(pos + Vector3(1.0, 0, -0.4))


func _stich_done(c, pos: Vector3) -> void:
	if has_unpaid(c):
		_popup(pos + Vector3.UP * 2.3, "ERTAPPT!", Look.RED, 80, "fired")
		check_figure(c if not c is Dictionary else null, c if c is Dictionary else null, {}, "Stichprobe")
	else:
		_popup(pos + Vector3.UP * 2.3, "ALLES OK", Look.GREEN, 52, "pop")
		if c is Dictionary:
			_to(c.id, "_c_banner", ["Stichprobe bestanden. Danke für den Einkauf!", Look.GREEN, ""])


## Vor der Stichprobe davongelaufen: Herr Brunner kommt
func _ran_away(c, pos: Vector3) -> void:
	c.alarm_t = ALARM_TIME
	_popup(pos + Vector3.UP * 2.3, "HALT! STICHPROBE!", Look.RED, 70, "uhoh")
	if security != null:
		security.chase(c if not c is Dictionary else null, c if c is Dictionary else null, true)
	_side("guard", "_c_banner", ["Jemand ist vor der Stichprobe davongelaufen! (rot markiert)", Look.RED, "uhoh"])
	if c is Dictionary:
		_to(c.id, "_c_banner", ["Du bist vor der Stichprobe weggelaufen – jetzt bist du markiert!", Look.RED, "uhoh"])
	else:
		c.flee()


func _untag(p: Dictionary) -> void:
	var n := 0
	for e in p.bag:
		if not e[1] and e[2]:
			e[2] = false
			n += 1
	p.busy_t = 0.6
	p.busy_action = 1
	p.st["untags"] = p.st.get("untags", 0) + n
	_to(p.id, "_c_banner", ["%d Etikett%s entfernt – jetzt piepst nichts mehr." % [n, "" if n == 1 else "e"], Look.GREEN, "pop"])
	_pstat(p, "untag", {"n": n, "room": mall.room_at(p.pos), "m": int(minute)})


func npc_untag(n) -> void:
	for e in n.bag:
		if not e[1] and e[2]:
			e[2] = false


## Umziehen in der Kabine: neuer Doppelgänger. Alte Steckbriefe passen dann nur noch aufs Original.
func _change(p: Dictionary) -> void:
	p.change_ready = _time + CHANGE_COOLDOWN
	p.busy_t = 0.8
	p.busy_action = 3
	_give_twin(p)
	p.st["changes"] = p.st.get("changes", 0) + 1
	_all("_c_look", [p.slot, p.color, p.acc, p.acc_color])
	var like: String = npcs[p.twin].npc_name if p.twin >= 0 else "niemand sonst"
	_to(p.id, "_c_banner", ["Umgezogen! Du siehst jetzt aus wie %s." % like, Look.GREEN, "pop"])
	_pstat(p, "change", {"room": mall.room_at(p.pos), "m": int(minute)})


# ---------- Ausgang ----------

## Die Diebstahlsicherung piepst: Türen zu, Herr Brunner rennt los
func _alarm(c, pos: Vector3) -> void:
	c.alarm_t = ALARM_TIME
	mall.alarm()
	mall.close_doors(DOOR_TIME)
	_remote("_c_alarm", [pos])
	if not Net.dedicated and player:
		Sfx.play_at("alarm", pos, _ear())
	_popup(pos + Vector3.UP * 2.4, "PIEP PIEP PIEP!", Look.RED, 90)
	if security != null:
		security.chase(c if not c is Dictionary else null, c if c is Dictionary else null, true)
	var why := "Etikett" if has_tag(c) else "Korb nicht bezahlt"
	_side("guard", "_c_banner", ["ALARM am Ausgang (%s)! Die Türen sind zu – schnapp dir die rot markierte Figur!" % why, Look.RED, ""])
	if c is Dictionary:
		_to(c.id, "_c_banner", ["ALARM (%s)! Die Türen gehen zu – lauf weg, tauch unter, Etiketten ab!" % why, Look.RED, ""])
		_side("thief", "_c_log", ["Alarm bei %s!" % c.nm], c.id)
		_pstat(c, "alarm", {"why": why, "m": int(minute)})
	else:
		_side("thief", "_c_log", ["Alarm bei %s (Bot)!" % c.npc_name])
		c.flee()
	_stat("alarm", {"who": c.nm if c is Dictionary else c.npc_name, "bot": not c is Dictionary, "why": why, "m": int(minute)})


## Draussen mit Ware, die niemand bezahlt hat: Beute!
func _bank(c) -> void:
	var total := 0
	var names: Array = []
	var frech := false
	var best_v := 0
	var best_k := ""
	var loot: Array = []
	for e in c.bag:
		if not e[1]:
			loot.append([e[0], e[3]])
	for k in c.basket:
		loot.append([k, false])
	for l in loot:
		var v := int(_info(l[0])["value"])
		if l[1]:
			v = int(v * FRECH_MUL)
			frech = true
		total += v
		names.append(_info(l[0])["name"])
		if v > best_v:
			best_v = v
			best_k = l[0]
	var cover: bool = c.receipt > 0
	if cover:
		total = int(total * (1.0 + RECEIPT_BONUS))
	c.bag = []
	c.basket = []
	c.receipt = 0
	if total <= 0:
		return
	beute += total
	_scores_dirty = true
	var who: String = c.nm if c is Dictionary else c.npc_name
	if _best_item.is_empty() or best_v > int(_best_item[2]):
		_best_item = [who + ("" if c is Dictionary else " (Bot)"), _info(best_k)["name"], best_v]
	var extra: Array = []
	if frech:
		extra.append("frech ×1,5")
	if cover:
		extra.append("mit Kassenzettel +20 %")
	var ex := " (%s)" % ", ".join(extra) if not extra.is_empty() else ""
	if c is Dictionary:
		c.points += total
		c.loot += total
		c.steals.append([", ".join(names), total])
		c.st["banked"] = c.st.get("banked", 0) + total
		_to(c.id, "_c_banner", ["BEUTE! +%s Fr. – %s%s" % [_fr(total), ", ".join(names), ex], Look.GREEN, "kaching"])
		_pstat(c, "bank", {"value": total, "items": names, "frech": frech, "cover": cover, "m": int(minute)})
	else:
		_bot_loot[c.npc_name] = _bot_loot.get(c.npc_name, 0) + total
		_stat("bank", {"name": c.npc_name, "bot": true, "value": total, "items": names, "m": int(minute)})
	_side("thief", "_c_log", ["+%s Fr.  %s: %s" % [_fr(total), who, ", ".join(names)]])
	_side("guard", "_c_log", ["Inventur: %s fehlt! (−%s Fr.)" % [", ".join(names), _fr(total)]])
	print("[Beute] %s: +%d (%s)%s" % [who, total, ", ".join(names), ex])
	if phase == "day" and beute >= target and _pending.is_empty():
		_pending = ["thief", "Genug Beute rausgebracht!"]


## Eine Figur ist auf dem Parkplatz angekommen und fährt heim
func npc_left(n) -> void:
	if has_unpaid(n) or not n.basket.is_empty():
		_bank(n)
	n.bag.clear()
	n.basket.clear()
	n.receipt = 0


# ---------- Petzen, Kameras, Durchsage ----------

func deliver_tip(n) -> void:
	var tip: Dictionary = n.tip
	n.calm()
	_react_npc(n, 7, 2.5)
	_popup(n.position + Vector3.UP * 2.3, "DA HAT JEMAND GEKLAUT!", Look.RED, 56, "uhoh")
	_send_tip(tip, n.npc_name)
	var q = null
	for x in players.values():
		if x.slot == tip["slot"]:
			q = x
	if q != null and q.in_day:
		if same_look([q.color, q.acc, q.acc_color], tip["color"], tip["acc"], tip["acc_color"]):
			_to(q.id, "_c_banner", ["%s hat dich bei den Aufpassern beschrieben. Zieh dich schnell um!" % n.npc_name, Look.RED, "uhoh"])
		else:
			_to(q.id, "_c_banner", ["%s hat dich verpfiffen – aber du siehst längst anders aus." % n.npc_name, Look.GREEN, ""])
	_stat("tip", {"by": n.npc_name, "culprit": q.nm if q != null else "", "what": tip["what"], "room": tip["room"], "m": int(minute)})


## Steckbrief an die menschlichen Aufpasser – oder ein Bot geht der Sache nach
func _send_tip(tip: Dictionary, who: String) -> void:
	if _human_guards():
		_side("guard", "_c_tip", [tip["color"], tip["acc"], tip["acc_color"], tip["room"], who, tip["what"]])
		return
	var hunter = detective if detective != null and detective.present else security
	if hunter != null:
		hunter.hunt(tip)


@rpc("authority", "call_remote", "reliable")
func _c_tip(color: Color, acc: Array, acc_color: Color, room: String, who: String, what: String) -> void:
	tips.push_front({"color": color, "acc": acc, "acc_color": acc_color, "room": room, "who": who, "what": what,
		"t": Time.get_ticks_msec()})
	while tips.size() > 4:
		tips.pop_back()
	tips_changed.emit()
	banner.emit("%s: Jemand hat %s eingesteckt (%s)! Steckbrief links." % [who, what, room], Look.YELLOW)
	Sfx.play("ding")


func _intercept(p: Dictionary, n) -> void:
	if n.tip == null:
		return
	n.calm()
	_react_npc(n, 7, 3.0)
	_popup(n.position + Vector3.UP * 2.2, "ACH, EGAL …", Look.TEAL, 56, "pop")
	p.points += P_TALK
	_to(p.id, "_c_banner", ["Petze abgelenkt! %s hat alles vergessen. +%d" % [n.npc_name, P_TALK], Look.GREEN, "ding"])
	_side("thief", "_c_log", ["%s hat die Petze %s abgelenkt" % [p.nm, n.npc_name]])
	_pstat(p, "intercept", {"npc": n.npc_name, "room": mall.room_at(p.pos), "m": int(minute)})


## Durchsage: Gratis-Glace beim Brunnen. Die Kundschaft geht hin – wer weiter einkauft, fällt auf.
func _announce(p: Dictionary) -> void:
	glace_ready = _time + GLACE_COOLDOWN
	_glace_t = GLACE_TIME
	for n in npcs:
		n.glace(GLACE_TIME)
	_popup(mall.FOUNTAIN + Vector3.UP * 3.0, "GRATIS-GLACE!", Look.PINK, 90, "ding")
	if not p.is_empty():
		_to(p.id, "_c_banner", ["Durchsage! Die Kundschaft geht zum Brunnen – wer kauft jetzt noch ein?", Look.YELLOW, ""])
		_side("guard", "_c_log", ["%s macht eine Durchsage" % p.nm], p.id)
		_pstat(p, "announce", {"m": int(minute)})
	_side("thief", "_c_banner", ["DURCHSAGE: Gratis-Glace beim Brunnen! Alle gehen hin – wer jetzt noch einkauft, fällt auf.", Look.PINK, "ding"])


# ---------- Taschenkontrolle ----------

## Eine Figur wird kontrolliert: n = Bot/NPC oder q = Spieler. by = Aufpasser als Spieler ({} = Computer).
## how: "Stichprobe" = zufällige Kontrolle an der Kasse (ohne Fehlkontrolle)
func check_figure(n, q, by: Dictionary = {}, how := "", ai_name := "") -> void:
	var c = q if q != null else n
	if c == null:
		return
	var pos: Vector3 = q.pos if q != null else n.position
	var b_name: String = by.nm if not by.is_empty() else ai_name if ai_name != "" else "Frau Meier"
	var guilty: bool = has_unpaid(c) or (c.alarm_t > 0.0 and not c.basket.is_empty())
	var who: String = q.nm if q != null else n.npc_name
	if guilty:
		var value := _unpaid_value(c)
		for k in c.basket:
			value += int(_info(k)["value"])
		_popup(pos + Vector3.UP * 2.3, "ERWISCHT!", Look.RED, 96, "fired")
		beute = maxi(0, beute - BUST_FINE)
		_scores_dirty = true
		if q != null:
			q.down_t = BAN_TIME
			q.downs += 1
			q.hold_t = 0.0
			_empty(q)
			_free_seat(q)
			_all("_c_player_out", [q.slot])
			_to(q.id, "_c_busted", [BAN_TIME, value, b_name])
			_side("thief", "_c_banner", ["%s wurde erwischt! −%d Fr. Busse" % [q.nm, BUST_FINE], Look.RED, ""], q.id)
		else:
			_side("thief", "_c_log", ["%s (Bot) wurde erwischt" % n.npc_name])
			n.busted()
		if not by.is_empty():
			var pts := P_CATCH + value / 2
			by.points += pts
			by.hits += 1
			_to(by.id, "_c_banner", ["Volltreffer! Ware für %s Fr. sichergestellt. +%d" % [_fr(value), pts], Look.GREEN, "ding"])
			_side("guard", "_c_log", ["%s hat %s erwischt (%s Fr.)" % [by.nm, who, _fr(value)]])
			_pstat(by, "check", {"correct": true, "target": who, "bot": q == null, "value": value, "room": mall.room_at(pos), "m": int(minute)})
		else:
			_side("guard", "_c_log", ["%s hat %s erwischt (%s Fr.)" % [b_name, "jemanden" if q == null else who, _fr(value)]])
		print("[Erwischt] %s (von %s, %s)" % [who, b_name, how if how != "" else "Kontrolle"])
		_stat("bust", {"by": b_name, "ai": by.is_empty(), "target": who, "bot": q == null, "value": value, "how": how,
			"room": mall.room_at(pos), "m": int(minute)})
		return
	if how == "Stichprobe":
		return
	# Unschuldig kontrolliert!
	strikes += 1
	beute += SORRY
	_scores_dirty = true
	_wrong.append([b_name, who])
	_popup(pos + Vector3.UP * 2.3, "FRECHHEIT!", Look.PINK, 80, "scream")
	_all("_c_banner", ["%s war KEIN Dieb! Fehlkontrolle %d von %d" % [who, strikes, MAX_STRIKES], Look.PINK, ""])
	if q != null:
		q.points += SORRY
		_to(q.id, "_c_banner", ["Zu Unrecht kontrolliert – deine Tasche war sauber! +%d Gutschein" % SORRY, Look.GREEN, "ding"])
	else:
		_react_npc(n, 6, 2.0)
		if n.kind == "shopper":
			n.wronged()
			for x in players.values():
				if x.in_day and x.twin == n.idx:
					_to(x.id, "_c_log", ["Dein Doppelgänger %s geht beleidigt heim. Zieh dich besser um!" % n.npc_name])
	if not by.is_empty():
		by.points += P_WRONG
		by.misses += 1
		_pstat(by, "check", {"correct": false, "target": who, "bot": q == null, "value": 0, "room": mall.room_at(pos), "m": int(minute)})
	_side("thief", "_c_log", ["Fehlkontrolle! +%d Fr. Gutschein für euch" % SORRY])
	print("[Fehlkontrolle] %s kontrolliert %s (%d/%d)" % [b_name, who, strikes, MAX_STRIKES])
	_stat("bust", {"by": b_name, "ai": by.is_empty(), "target": who, "bot": q == null, "value": 0, "wrong": true,
		"room": mall.room_at(pos), "m": int(minute)})
	if strikes >= MAX_STRIKES and _pending.is_empty():
		_pending = ["thief", "Drei Unschuldige kontrolliert – die Aufpasser sind gefeuert!"]
	elif beute >= target and _pending.is_empty():
		_pending = ["thief", "Genug Beute – dank der Gutscheine für Unschuldige!"]


## Nach dem Hausverbot: neues Aussehen, draussen auf dem Parkplatz
func _respawn(p: Dictionary) -> void:
	p.down_t = 0.0
	_give_twin(p)
	p.pos = _spawn_outside()
	p.yaw = PI
	p.zone = "out"
	p.change_ready = _time + 6.0
	p.last_pos = p.pos
	for q in players.values():
		_to(q.id, "_c_player_back", [_player_look(p, q)])


@rpc("authority", "call_remote", "reliable")
func _c_busted(secs: float, value: int, by: String) -> void:
	busted = true
	down_left = secs
	_spect_t = 0.0
	if player:
		player.stand()
		player.set_gone(true)
	banner.emit("ERWISCHT von %s! Ware für %s Fr. ist weg. Hausverbot: %d s – schau so lange durch die Kameras." % [by, _fr(value), int(secs)], Look.RED)
	Sfx.play("fired")


# ---------- Ladenschluss ----------

func _closing_time() -> void:
	if beute >= target:
		_end_day("thief", "Genug Beute rausgebracht!")
	else:
		_end_day("guard", "Ladenschluss, und zu wenig Beute draussen.")


## winner: "thief", "guard" oder "" (niemand)
func _end_day(winner: String, reason: String) -> void:
	_pending = []
	var res: Array = []
	for p in players.values():
		var won: bool = p.played and winner != "" and p.role == winner
		if won:
			p.points += P_WIN
			p.wins += 1
		if p.in_day:
			_summary(p, "end", won)
		if p.played:
			res.append({"slot": p.slot, "name": p.nm, "role": p.role, "points": p.points, "total": p.total + p.points,
				"won": won, "downs": p.downs, "steals": p.steals, "loot": p.loot, "hits": p.hits, "misses": p.misses})
			p.total += p.points
			p.points = 0
		p.in_day = false
		p.played = false
	res.sort_custom(func(a, b): return a["points"] > b["points"])
	awards = _awards(res)
	phase = "end"
	_end_t = 18.0
	print("[Ende] Sieger: %s (%s) Beute %d/%d  %s" % [winner if winner != "" else "niemand", reason, beute, target,
		res.map(func(r): return "%s %d%s" % [r["name"], r["points"], " (Aufpasser)" if r["role"] == "guard" else ""])])
	_stat("day_end", {"day": _day_id, "winner": winner, "reason": reason, "beute": beute, "target": target, "strikes": strikes,
		"bots": _bot_loot, "results": res.map(func(r): return {"name": r["name"], "role": r["role"], "points": r["points"], "won": r["won"],
			"busted": r["downs"], "loot": r["loot"], "hits": r["hits"], "misses": r["misses"]})})
	_all("_c_end", [res, _end_t, winner, reason, beute, target, awards])
	_send_roster()


## Auszeichnungen und die grosse Enthüllung: Wer war alles Langfinger?
func _awards(res: Array) -> Array:
	var out: Array = []
	var thieves: Array = []
	for r in res:
		if r["role"] == "thief":
			thieves.append("%s %s Fr." % [r["name"], _fr(r["loot"])])
	for n in npcs:
		if n.kind == "thief":
			thieves.append("%s (Bot) %s Fr." % [n.npc_name, _fr(_bot_loot.get(n.npc_name, 0))])
	out.append("Die Langfinger waren: " + ", ".join(thieves))
	var best_thief := {}
	var best_guard := {}
	var most_busted := {}
	for r in res:
		if r["role"] == "thief" and r["loot"] > 0 and (best_thief.is_empty() or r["loot"] > best_thief["loot"]):
			best_thief = r
		if r["role"] == "guard" and r["hits"] > 0 and (best_guard.is_empty() or r["hits"] > best_guard["hits"]):
			best_guard = r
		if r["downs"] >= 2 and (most_busted.is_empty() or r["downs"] > most_busted["downs"]):
			most_busted = r
	if not best_thief.is_empty():
		out.append("Meisterdieb·in: %s (%s Fr.)" % [best_thief["name"], _fr(best_thief["loot"])])
	if not _best_item.is_empty():
		out.append("Dreistester Klau: %s mit %s (%s Fr.)" % _best_item)
	if not best_guard.is_empty():
		out.append("Adlerauge: %s (%d erwischt)" % [best_guard["name"], best_guard["hits"]])
	for w in _wrong.slice(0, 2):
		out.append("Peinlichste Kontrolle: %s hat %s durchsucht – unschuldig!" % w)
	if not most_busted.is_empty():
		out.append("Stammgast beim Hausverbot: %s (%d×)" % [most_busted["name"], most_busted["downs"]])
	return out


@rpc("authority", "call_remote", "reliable")
func _c_end(res: Array, wait := 18.0, winner := "", reason := "", b := 0, tg := 0, aw: Array = []) -> void:
	results = res
	awards = aw
	end_wait = wait
	end_left = wait
	end_winner = winner
	end_reason = reason
	me["beute"] = b
	me["target"] = tg
	_bot_ends += 1
	_bot_quit = 0.0
	var mine := my_result()
	career_gain = maxi(0, int(mine.get("points", 0)))
	if not mine.is_empty() and not Net.bot:
		_career_add(career_gain, mine.get("won", false))
	busted = false
	phase = "end"
	if player:
		player.frozen = true
		player.view_cctv(-1, mall.CAMERAS)
	phase_changed.emit()
	Sfx.play("end" if not mine.get("won", false) else "ding")


func my_result() -> Dictionary:
	for r in results:
		if r["slot"] == my_slot:
			return r
	return {}


func rank_title(r: Dictionary) -> String:
	if r.get("role", "thief") == "guard":
		if r.get("misses", 0) >= 2:
			return "Blindes Huhn mit Funkgerät"
		if r.get("hits", 0) >= 3:
			return "Adlerauge vom Dienst"
		if r.get("hits", 0) >= 1:
			return "Ladendetektiv·in mit Riecher"
		return "Hat schön aufgepasst"
	var loot: int = r.get("loot", 0)
	if r.get("downs", 0) >= 2:
		return "Stammgast beim Hausverbot"
	if loot >= 1200:
		return "Phantom vom Center"
	if loot >= 500:
		return "Langfinger mit Talent"
	if loot >= 100:
		return "Gelegenheitsdieb·in"
	return "Ehrliche Haut … leider"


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
			"minute": int(minute), "version": VERSION, "beute": beute, "target": target, "strikes": strikes, "players": list}))
		f.close()


func _pstat(p: Dictionary, event: String, data := {}) -> void:
	if not Net.dedicated:
		return
	data["name"] = p.nm
	data["sid"] = p.sid
	data["pid"] = p.pid
	data["role"] = p.role
	_stat(event, data)


func _used(p: Dictionary, what: String) -> void:
	p.st["uses"] = p.st.get("uses", 0) + 1
	_pstat(p, "use", {"what": what, "room": mall.room_at(p.pos), "m": int(minute)})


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
	var room: String = mall.room_at(p.pos)
	st["rooms"][room] = st["rooms"].get(room, 0.0) + delta


func _summary(p: Dictionary, how: String, won: bool) -> void:
	var st: Dictionary = p.st
	if st.is_empty() or st.get("done", true) or not Net.dedicated:
		return
	st["done"] = true
	var rooms := {}
	for r in st["rooms"]:
		rooms[r] = int(st["rooms"][r])
	_pstat(p, "day_player", {"how": how, "won": won, "points": p.points, "busted": p.downs, "loot": p.loot,
		"hits": p.hits, "misses": p.misses, "steals": st["steals"], "banked": st["banked"], "untags": st["untags"],
		"pays": st["pays"], "mogel": st["mogel"], "uses": st["uses"], "late": st["late"], "changes": st["changes"],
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
# Anzeige bei jedem Spieler und Testspieler (--bot)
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
			print("[Bot %s] Ende (%s): %s Punkte, Beute %s, erwischt %s" % [my_name, r.get("role", "?"), r.get("points", "?"),
				r.get("loot", "?"), r.get("hits", "?")])
			for a in awards:
				print("   ", a)
			if _bot_ends >= Net.rounds:
				get_tree().quit()
			elif solo:
				play_solo(my_name)


## Jedes Bild: Server-Zeit gleichmässig mitzählen; Aufpasser sehen die Kassenzettel in der Nähe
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
	if phase != "day" or player == null:
		return
	var guard := my_role == "guard"
	var cam: int = player.cctv
	var eye: Vector3 = player.global_position
	for i in npc_nodes.size():
		var n = npc_nodes[i]
		var r: int = receipts_npc[i] if guard and i < receipts_npc.size() else -1
		n.set_receipt(_receipt_text(r) if r >= 0 and _near_view(n.position, eye, cam) else "")
	for s in puppets:
		var r2: int = receipts_pl.get(s, -1) if guard else -1
		puppets[s].set_receipt(_receipt_text(r2) if r2 >= 0 and _near_view(puppets[s].position, eye, cam) else "")


func _near_view(p: Vector3, eye: Vector3, cam: int) -> bool:
	if cam >= 0:
		return p.distance_to(mall.CAMERAS[cam][0]) < mall.CAM_RANGE + 2.0
	return p.distance_to(eye) < 9.0


func _receipt_text(r: int) -> String:
	return "Kassenzettel: %s Fr." % _fr(r) if r > 0 else "kein Kassenzettel"


func _bot_tick(delta: float) -> void:
	_bot_t -= delta
	if _bot_t > 0.0:
		return
	_bot_t = 1.0
	_bot_hold = false
	_bot_report = false
	if player.sitting:
		_srv("_s_use")
		_bot_t = 0.5
		return
	var up := Vector3(0, 0.1, 0)
	if my_role == "guard" and Net.lazy:
		# Test: Aufpasser tut nichts (misst, wie viel die Langfinger-Bots allein schaffen)
		player.teleport(Vector3(18.0, 0.1, 21.5), 0.0)
		_bot_t = 30.0
		return
	if my_role == "guard":
		# Test-Aufpasser: stellt sich neben eine Figur und kontrolliert sie, ab und zu eine Durchsage
		match _bot_step % 5:
			0:
				var cands: Array = []
				for s in puppets:
					if puppets[s].present:
						cands.append(puppets[s])
				if cands.is_empty() or randf() < 0.5:
					cands = []
					for n in npc_nodes:
						if n.present and n.carrying & 3 >= 2:
							cands.append(n)
				if not cands.is_empty():
					player.teleport(cands.pick_random().position + Vector3(0.9, 0.1, 0), 0.0)
			1:
				_bot_report = true
				_bot_t = 1.5
			2:
				if _bot_step % 20 == 2:
					player.teleport(mall.FOUNTAIN + Vector3(4.0, 0.1, 0), 0.0)
					_bot_hold = true
					_bot_t = 1.5
			3:
				next_cam()
			4:
				_bot_t = 2.0
		_bot_step += 1
		return
	# Petze unterwegs? Hinlaufen und ablenken
	var pz: PackedInt32Array = me["petzen"]
	if pz.size() > 0 and pz[0] < npc_nodes.size():
		player.teleport(npc_nodes[pz[0]].position + Vector3(0.8, 0.1, 0.0), 0.0)
		_bot_hold = true
		_bot_t = 1.8
		return
	# Test-Langfinger: Regal – einstecken – Kabine – Etiketten ab – raus
	var shelves: Array = mall.by_kind["shelf"]
	match _bot_step % 10:
		0, 2:
			player.teleport(mall.spots[shelves[(randi() % shelves.size())]]["pos"] + up, 0.0)
		1, 3:
			_bot_hold = true
			_bot_t = 2.2
		4:
			var cab: Array = mall.by_kind["cabin"]
			player.teleport(mall.spots[cab[randi() % cab.size()]]["pos"] + up, 0.0)
		5:
			_bot_hold = true
			_bot_t = 3.5
		6:
			player.teleport(Vector3(-5.3, 0.1, 12.5), 0.0)
		7:
			player.teleport(Vector3(-5.3, 0.1, 14.6), 0.0)
		8:
			player.teleport(Vector3(-5.0, 0.1, 17.0), 0.0)
			_bot_t = 2.0
		9:
			player.teleport(Vector3(-5.0, 0.1, 10.0), 0.0)
	_bot_step += 1
