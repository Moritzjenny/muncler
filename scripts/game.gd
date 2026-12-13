extends Node
## Spiellogik von «Muncler – Live auf Sendung».
##
## Der Server rechnet alles Wichtige: Gegenstände (Physik), Topf, Feuer, TV-Kamera,
## Einschaltquote. Jeder Client steuert nur die eigene Figur (fühlt sich sofort an)
## und zeigt den Rest an. Spielt der Host selbst mit, ist er Server und Client zugleich.
##
## Namensregel: _c_* = Client fragt Server, _s_* = Server meldet an Clients.

signal players_changed
signal phase_changed
signal show_changed
signal banner(text: String, color: Color)
signal chat_received(text: String)
signal status(text: String)
signal results(data: Dictionary)

const PlayerScript := preload("res://scripts/player.gd")
const ItemScript := preload("res://scripts/item.gd")
const FireScript := preload("res://scripts/fire.gd")

# ---------- Balance (hier drehen) ----------
const SHOW_TIME := 300.0         # Sendezeit in Sekunden
const START_QUOTE := 40.0
const COOK_TIME := 7.0
const BURN_TIME := 15.0          # so lange darf ein fertiges Gericht auf dem Herd stehen
const EAT_TIME := 1.6
const SHOT_MIN := 10.0
const SHOT_MAX := 16.0
const PAN_TIME := 1.2
const FIRE_MIN := 35.0
const FIRE_MAX := 60.0
const MAX_ITEMS := 55
const SNAP_RATE := 20.0
const RESULTS_TIME := 15.0

const Q_DECAY := 0.7             # pro Sekunde, wenn nichts passiert
const Q_HOST := 2.6              # jemand moderiert im Bild
const Q_COOKING := 1.0           # der Topf kocht im Bild
const Q_FIRE := 7.0              # Feuer im Bild (mal Stärke)
const Q_MESS := 0.6              # pro Ding am Boden im Bild
const Q_DISH := 15.0             # richtiges Gericht präsentiert
const Q_OLD_DISH := 6.0          # anderes Gericht präsentiert
const Q_CAUGHT := 18.0           # beim Naschen im Bild erwischt

const HEAR := 8.0                # so weit hört man "MAMPF"
const NAMES := ["Krümel", "Mampfi", "Schwabbel", "Blubb", "Knusper", "Wobbel", "Pudding", "Gummi", "Brösmeli", "Chnöpfli"]

@onready var studio = $"../Studio"
@onready var players_root: Node3D = $"../Players"
@onready var items_root: Node3D = $"../Items"
@onready var fx_root: Node3D = $"../FX"

# ---------- Gemeinsamer Zustand (alle) ----------
var players := {}        # id -> {name, color, hat}
var leader := 0
var phase := "menu"      # menu, lobby, show, results
var items := {}          # id -> Item-Knoten
var time_left := 0.0
var quote := START_QUOTE
var shot := 2
var prev_shot := 2
var pan_t := 1.0
var next_shot := 0
var next_in := 0.0
var recipe := 0
var pot_items: Array = []
var pot_state := "collect"   # collect, cooking, ready
var pot_progress := 0.0
var hints: Array = []        # Hinweise für das HUD, z.B. "niemand moderiert"

# ---------- Nur dieser Client ----------
var my_name := ""
var local_player: Node = null
var avatars := {}            # id -> Spielerfigur
var fires_vis := {}          # id -> Feuer-Knoten
var my_item := 0
var prompt_text := ""
var _sent_eat := false
var _sent_use := false
var _send_acc := 0.0

# ---------- Nur Server ----------
var is_server := false
var sv := {}                 # id -> Serverdaten pro Spieler
var sv_fires := {}           # id -> {pos, intensity, full_t}
var _bodies := {}            # id -> AnimatableBody3D (damit Spieler Sachen schubsen)
var _next_id := 0
var _snap_acc := 0.0
var _eval_acc := 0.0
var _restock_acc := 0.0
var _fire_timer := 0.0
var _dish_on_stove := 0
var _burn_t := 0.0
var _results_until := 0.0
var _quote_sum := 0.0
var _quote_n := 0.0
var _presented := 0

# ---------- Bot (nur zum Testen) ----------
var _bot_t := 0.0
var _bot_eat_t := 0.0
var _bot_do: Array = []      # [Methode, Argumente], kurz nach dem Teleportieren ausführen


func _ready() -> void:
	multiplayer.connected_to_server.connect(_on_connected)
	multiplayer.connection_failed.connect(func(): status.emit("Verbindung fehlgeschlagen."); _reset_client())
	multiplayer.server_disconnected.connect(func(): status.emit("Verbindung zum Server verloren."); _reset_client())
	if Net.dedicated:
		var err := Net.host()
		print("[Server] Port %d: %s" % [Net.port, error_string(err)])
		if err == OK:
			start_server()
	elif Net.bot or Net.shot_path != "":
		my_name = ("Bot" if Net.bot else "Kamera") + str(randi() % 100)
		join("ws://localhost:%d" % Net.port, my_name)


func me() -> int:
	return multiplayer.get_unique_id()


func _now() -> float:
	return Time.get_ticks_msec() / 1000.0


func _sender() -> int:
	var s := multiplayer.get_remote_sender_id()
	return s if s != 0 else me()


## Ruft eine RPC bei einem Spieler auf (bei sich selbst direkt).
func _to(id: int, method: String, args: Array = []) -> void:
	if id == me():
		callv(method, args)
	else:
		callv("rpc_id", [id, method] + args)


func _all(method: String, args: Array = []) -> void:
	callv("rpc", [method] + args)


static func hold_point(pos: Vector3, yaw: float) -> Vector3:
	return pos + Vector3(0, 1.0, 0) + Vector3(-sin(yaw), 0, -cos(yaw)) * 0.62


static func esc(t: String) -> String:
	return t.replace("[", "(").replace("]", ")")


func recipe_info() -> Dictionary:
	return Items.RECIPES[recipe]


func shot_name(i: int) -> String:
	return studio.SHOTS[i]["name"]


# ======================================================================
# Verbinden
# ======================================================================

func join(url: String, nick: String) -> void:
	my_name = nick
	var err := Net.join(url)
	if err != OK:
		status.emit("Konnte nicht verbinden (%s)." % error_string(err))
	else:
		status.emit("Verbinde mit %s …" % url)


func host_local(nick: String) -> void:
	my_name = nick
	var err := Net.host()
	if err != OK:
		status.emit("Konnte Server nicht starten (%s). Läuft schon einer?" % error_string(err))
		return
	start_server()
	_to(1, "_c_hello", [nick])


func _on_connected() -> void:
	_to(1, "_c_hello", [my_name])


func _reset_client() -> void:
	Net.leave()
	for id in avatars:
		avatars[id].queue_free()
	avatars.clear()
	for id in items:
		items[id].queue_free()
	items.clear()
	for id in fires_vis:
		fires_vis[id].queue_free()
	fires_vis.clear()
	local_player = null
	players.clear()
	phase = "menu"
	is_server = false
	phase_changed.emit()
	players_changed.emit()


# ======================================================================
# Server
# ======================================================================

func start_server() -> void:
	is_server = true
	phase = "lobby"
	multiplayer.peer_disconnected.connect(_on_peer_disconnected)
	multiplayer.peer_connected.connect(func(id): print("[Server] Verbindung von %d" % id))
	_restock(true)


@rpc("any_peer", "call_local", "reliable")
func _c_hello(nick: String) -> void:
	if not is_server:
		return
	var id := _sender()
	if players.has(id):
		return
	nick = nick.strip_edges().left(16)
	if nick == "":
		nick = NAMES.pick_random()
	var used := {}
	for k in players:
		used[players[k]["color"]] = true
	var c := 0
	while used.has(c) and c < Look.PLAYER_COLORS.size() - 1:
		c += 1
	players[id] = {"name": nick, "color": c, "hat": randi() % Blob.HAT_COUNT}
	sv[id] = {"pos": studio.lobby_point(), "yaw": 0.0, "flags": 0, "prev": Vector3.ZERO, "vel": Vector3.ZERO,
		"eat": false, "eat_t": 0.0, "eat_seen": false, "use": false, "snacks": 0, "caught": 0, "served": 0}
	var body := AnimatableBody3D.new()
	body.collision_layer = 8
	body.collision_mask = 0
	var cs := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.4
	cap.height = 1.5
	cs.shape = cap
	cs.position.y = 0.75
	body.add_child(cs)
	studio.add_child(body)
	_bodies[id] = body
	_update_leader()
	print("[Server] %s ist da (%d Spieler)" % [nick, players.size()])
	# Neuen Spieler auf den aktuellen Stand bringen
	var list: Array = []
	for iid in items:
		list.append([iid, items[iid].kind, items[iid].global_position])
	_to(id, "_s_items_full", [list])
	_to(id, "_s_phase", [phase])
	_to(id, "_s_show_state", [recipe, pot_items, pot_state])
	_to(id, "_s_teleport", [sv[id]["pos"], 0.0])
	_all("_s_players", [players, leader])
	_all("_s_chat", ["[i]%s ist im Studio.[/i]" % esc(nick)])


func _on_peer_disconnected(id: int) -> void:
	if not players.has(id):
		return
	var nick: String = players[id]["name"]
	_release_item_of(id)
	players.erase(id)
	sv.erase(id)
	if _bodies.has(id):
		_bodies[id].queue_free()
		_bodies.erase(id)
	_update_leader()
	print("[Server] %s ist weg (%d Spieler)" % [nick, players.size()])
	_all("_s_players", [players, leader])
	_all("_s_chat", ["[i]%s hat das Studio verlassen.[/i]" % esc(nick)])
	if players.is_empty() and phase != "lobby":
		_back_to_lobby()


func _update_leader() -> void:
	leader = 0
	for id in players:
		if leader == 0 or id < leader:
			leader = id


@rpc("any_peer", "call_local", "unreliable_ordered")
func _c_state(pos: Vector3, yaw: float, flags: int) -> void:
	if not is_server:
		return
	var id := _sender()
	if not sv.has(id):
		return
	var d: Dictionary = sv[id]
	d["pos"] = pos
	d["yaw"] = yaw
	d["flags"] = flags


@rpc("any_peer", "call_local", "reliable")
func _c_grab(item_id: int) -> void:
	if not is_server:
		return
	var id := _sender()
	if not sv.has(id) or not items.has(item_id) or _held_by(id) != 0:
		return
	var it = items[item_id]
	if it.holder != 0:
		return
	if (it.global_position - (sv[id]["pos"] + Vector3.UP * 0.6)).length() > 2.4:
		return
	it.holder = id
	it.on_plate = false
	it.freeze = true
	if item_id == _dish_on_stove:
		_dish_on_stove = 0


@rpc("any_peer", "call_local", "reliable")
func _c_drop(throw: bool) -> void:
	if not is_server:
		return
	var id := _sender()
	var item_id := _held_by(id)
	if item_id == 0:
		return
	var it = items[item_id]
	var d: Dictionary = sv[id]
	it.holder = 0
	it.freeze = false
	var fwd := Vector3(-sin(d["yaw"]), 0, -cos(d["yaw"]))
	if throw:
		it.linear_velocity = fwd * 9.0 + Vector3.UP * 3.5 + d["vel"] * 0.5
		it.angular_velocity = Vector3(randf_range(-8, 8), randf_range(-8, 8), randf_range(-8, 8))
	else:
		it.linear_velocity = d["vel"] * 0.8 + Vector3.UP * 0.5
	d["eat"] = false


@rpc("any_peer", "call_local", "reliable")
func _c_eat(on: bool) -> void:
	if not is_server or not sv.has(_sender()):
		return
	var d: Dictionary = sv[_sender()]
	d["eat"] = on
	if not on:
		d["eat_t"] = 0.0
		d["eat_seen"] = false


@rpc("any_peer", "call_local", "reliable")
func _c_use(on: bool) -> void:
	if not is_server or not sv.has(_sender()):
		return
	sv[_sender()]["use"] = on


@rpc("any_peer", "call_local", "reliable")
func _c_start() -> void:
	if not is_server or _sender() != leader or phase != "lobby":
		return
	_start_show()


@rpc("any_peer", "call_local", "reliable")
func _c_chat(text: String) -> void:
	if not is_server:
		return
	var id := _sender()
	if not players.has(id):
		return
	text = text.strip_edges().left(200)
	if text == "":
		return
	var col := Look.player_color(players[id]["color"]).lightened(0.3).to_html(false)
	_all("_s_chat", ["[color=#%s]%s:[/color] %s" % [col, esc(players[id]["name"]), esc(text)]])


func _held_by(id: int) -> int:
	for iid in items:
		if items[iid].holder == id:
			return iid
	return 0


func _release_item_of(id: int) -> void:
	var iid := _held_by(id)
	if iid != 0:
		items[iid].holder = 0
		items[iid].freeze = false


# ---------- Gegenstände (Server) ----------

func _spawn(kind: String, pos: Vector3) -> int:
	_next_id += 1
	var id := _next_id
	_create_item(id, kind, pos)
	_all("_s_item_add", [id, kind, pos])
	return id


func _remove(id: int) -> void:
	if not items.has(id):
		return
	items[id].queue_free()
	items.erase(id)
	if id == _dish_on_stove:
		_dish_on_stove = 0
	_all("_s_item_del", [id])


func _create_item(id: int, kind: String, pos: Vector3) -> void:
	if items.has(id):
		return
	var it = ItemScript.new()
	it.setup(id, kind, is_server)
	items_root.add_child(it)
	it.global_position = pos
	it.net_pos = pos
	items[id] = it


func _restock(initial := false) -> void:
	if items.size() >= MAX_ITEMS:
		return
	for s in studio.shelves:
		var n := 0
		for iid in items:
			var it = items[iid]
			if it.kind == s["kind"] and it.holder == 0 and it.global_position.distance_to(s["pos"]) < 1.3:
				n += 1
		if n < 2:
			_spawn(s["kind"], s["pos"] + Vector3(randf_range(-0.5, 0.5), 0.1, randf_range(-0.15, 0.15)))
			if initial:
				_spawn(s["kind"], s["pos"] + Vector3(randf_range(-0.5, 0.5), 0.3, 0))
	var ext := 0
	var chicken := 0
	for iid in items:
		if items[iid].kind == "extinguisher":
			ext += 1
		elif items[iid].kind == "chicken":
			chicken += 1
	for i in range(ext, studio.EXT_HOOKS.size()):
		_spawn("extinguisher", studio.EXT_HOOKS[i])
	if chicken == 0:
		_spawn("chicken", Vector3(8.0, 1.0, -7.5))


# ---------- Ablauf (Server) ----------

func _start_show() -> void:
	for iid in items.keys():
		if Items.is_dish(items[iid].kind) or items[iid].kind == "burnt":
			_remove(iid)
	for f in sv_fires.keys():
		sv_fires.erase(f)
	phase = "show"
	time_left = Net.show_time if Net.show_time > 0.0 else SHOW_TIME
	quote = START_QUOTE
	_quote_sum = 0.0
	_quote_n = 0
	_presented = 0
	recipe = randi() % Items.RECIPES.size()
	pot_items = []
	pot_state = "collect"
	pot_progress = 0.0
	_dish_on_stove = 0
	_fire_timer = randf_range(FIRE_MIN, FIRE_MAX) * 0.6
	prev_shot = shot
	shot = 2
	pan_t = 0.0
	next_in = randf_range(SHOT_MIN, SHOT_MAX)
	next_shot = randi() % 2
	var ids := players.keys()
	ids.sort()
	for i in ids.size():
		var d: Dictionary = sv[ids[i]]
		d["snacks"] = 0
		d["caught"] = 0
		d["served"] = 0
		d["pos"] = studio.spawn_point(i)
		_to(ids[i], "_s_teleport", [d["pos"], 0.0])
	print("[Server] Sendung startet: %s" % recipe_info()["name"])
	_all("_s_phase", ["show"])
	_all("_s_show_state", [recipe, pot_items, pot_state])
	_all("_s_event", ["onair", "ON AIR! Heute: %s" % recipe_info()["name"], Vector3.ZERO])


func _end_show() -> void:
	phase = "results"
	_results_until = _now() + RESULTS_TIME
	var avg := _quote_sum / maxf(1.0, _quote_n)
	var stars := 0
	if avg >= 70.0:
		stars = 3
	elif avg >= 50.0:
		stars = 2
	elif avg >= 30.0:
		stars = 1
	var rows: Array = []
	for id in players:
		var d: Dictionary = sv[id]
		rows.append({"name": players[id]["name"], "color": players[id]["color"], "snacks": d["snacks"],
			"caught": d["caught"], "served": d["served"]})
	var data := {"avg": avg, "stars": stars, "dishes": _presented, "rows": rows}
	print("[Server] Sendung vorbei: Quote %.0f%%, %d Sterne, %d Gerichte" % [avg, stars, _presented])
	for f in sv_fires.keys():
		sv_fires.erase(f)
	_all("_s_phase", ["results"])
	_all("_s_results", [data])


func _back_to_lobby() -> void:
	phase = "lobby"
	for f in sv_fires.keys():
		sv_fires.erase(f)
	pot_items = []
	pot_state = "collect"
	_all("_s_phase", ["lobby"])
	_all("_s_show_state", [recipe, pot_items, pot_state])


func _physics_process(delta: float) -> void:
	if is_server:
		_server_tick(delta)
	if not Net.dedicated:
		_client_tick(delta)


func _server_tick(delta: float) -> void:
	# Spieler-Körper nachführen (damit sie Sachen anstossen) und Tempo schätzen
	for id in sv:
		var d: Dictionary = sv[id]
		d["vel"] = d["vel"].lerp((d["pos"] - d["prev"]) / delta, 0.2)
		d["prev"] = d["pos"]
		if _bodies.has(id):
			_bodies[id].global_position = d["pos"]

	# Getragene Gegenstände vor die Figur halten
	for iid in items:
		var it = items[iid]
		if it.holder != 0 and sv.has(it.holder):
			var d: Dictionary = sv[it.holder]
			it.global_transform = Transform3D(Basis(Vector3.UP, d["yaw"]), hold_point(d["pos"], d["yaw"]))
		elif it.holder != 0:
			it.holder = 0
			it.freeze = false
		if it.global_position.y < -5.0:
			it.global_position = Vector3(0, 1.5, -5)
			it.linear_velocity = Vector3.ZERO

	_camera_tick(delta)
	_eat_and_use(delta)
	_fires_tick(delta)
	_trash_tick()

	_restock_acc += delta
	if _restock_acc > 3.0:
		_restock_acc = 0.0
		_restock()

	if phase == "show":
		time_left -= delta
		_pot_tick(delta)
		_plate_tick()
		_fire_timer -= delta
		if _fire_timer <= 0.0:
			_fire_timer = randf_range(FIRE_MIN, FIRE_MAX)
			_start_fire(studio.FIRE_SPOTS.pick_random(), "Kurzschluss!")
		_eval_acc += delta
		if _eval_acc >= 0.25:
			_eval_quote(_eval_acc)
			_eval_acc = 0.0
		if time_left <= 0.0:
			_end_show()
	elif phase == "results" and _now() >= _results_until:
		_back_to_lobby()

	_snap_acc += delta
	if _snap_acc >= 1.0 / SNAP_RATE:
		_snap_acc = 0.0
		_send_snapshot()


func _camera_tick(delta: float) -> void:
	pan_t = minf(1.0, pan_t + delta / PAN_TIME)
	next_in -= delta
	if next_in <= 0.0:
		prev_shot = shot
		shot = next_shot
		pan_t = 0.0
		next_in = randf_range(SHOT_MIN, SHOT_MAX)
		var opts := [0, 1, 2]
		opts.erase(shot)
		next_shot = opts.pick_random()


func _cam() -> Array:
	return studio.cam_transform(prev_shot, shot, pan_t)


func _eat_and_use(delta: float) -> void:
	for id in sv:
		var d: Dictionary = sv[id]
		var iid := _held_by(id)
		# Naschen
		if d["eat"] and iid != 0 and Items.is_food(items[iid].kind):
			d["eat_t"] += delta
			if phase == "show" and not d["eat_seen"] and studio.in_frame(_cam(), d["pos"] + Vector3.UP * 1.2):
				d["eat_seen"] = true
				d["caught"] += 1
				quote = maxf(0.0, quote - Q_CAUGHT)
				_all("_s_event", ["caught", "ERTAPPT! %s nascht live im Fernsehen!" % players[id]["name"], d["pos"]])
			if d["eat_t"] >= EAT_TIME:
				d["snacks"] += 1
				d["eat_t"] = 0.0
				d["eat_seen"] = false
				d["eat"] = false
				_all("_s_event", ["munched", Items.label(items[iid].kind), d["pos"]])
				_remove(iid)
		else:
			d["eat_t"] = 0.0
		# Feuerlöscher
		if d["use"] and iid != 0 and items[iid].kind == "extinguisher":
			var fwd := Vector3(-sin(d["yaw"]), 0, -cos(d["yaw"]))
			for fid in sv_fires:
				var f: Dictionary = sv_fires[fid]
				var to: Vector3 = f["pos"] - d["pos"]
				to.y = 0.0
				if to.length() < 3.5 and (to.length() < 0.8 or to.normalized().dot(fwd) > 0.55):
					f["intensity"] -= delta * 0.7


func _fires_tick(delta: float) -> void:
	for fid in sv_fires.keys():
		var f: Dictionary = sv_fires[fid]
		if f["intensity"] <= 0.0:
			sv_fires.erase(fid)
			_all("_s_event", ["fire_out", "Feuer gelöscht!", f["pos"]])
			continue
		f["intensity"] = minf(1.0, f["intensity"] + delta * 0.05)
		if f["intensity"] >= 1.0:
			f["full_t"] += delta
			if f["full_t"] > 12.0 and sv_fires.size() < 6:
				f["full_t"] = 0.0
				var p: Vector3 = f["pos"] + Vector3(randf_range(-1.6, 1.6), 0, randf_range(-1.6, 1.6))
				p.y = 0.0
				_start_fire(p, "Das Feuer breitet sich aus!")


func _start_fire(pos: Vector3, why: String) -> void:
	if phase != "show":
		return
	for fid in sv_fires:
		if sv_fires[fid]["pos"].distance_to(pos) < 0.8:
			return
	_next_id += 1
	sv_fires[_next_id] = {"pos": pos, "intensity": 0.25, "full_t": 0.0}
	_all("_s_event", ["fire", "FEUER! " + why, pos])


func _trash_tick() -> void:
	for iid in items.keys():
		var it = items[iid]
		if it.holder != 0 or it.kind == "extinguisher":
			continue
		var p: Vector3 = it.global_position
		if Vector2(p.x - studio.TRASH.x, p.z - studio.TRASH.z).length() < 0.6 and p.y < 1.6:
			_remove(iid)


func _pot_tick(delta: float) -> void:
	var need: Array = recipe_info()["needs"].duplicate()
	for k in pot_items:
		need.erase(k)
	# Zutaten, die in den Topf fallen
	for iid in items.keys():
		var it = items[iid]
		if it.holder != 0:
			continue
		var p: Vector3 = it.global_position
		if Vector2(p.x - studio.POT.x, p.z - studio.POT.z).length() > 0.5 or p.y < 0.8 or p.y > 2.0:
			continue
		if Items.is_dish(it.kind) or it.kind in ["extinguisher", "burnt"] or it.reject_until > _now():
			continue
		if pot_state == "collect" and it.kind in need:
			need.erase(it.kind)
			pot_items.append(it.kind)
			_remove(iid)
			if need.is_empty():
				pot_state = "cooking"
				pot_progress = 0.0
			_all("_s_show_state", [recipe, pot_items, pot_state])
		else:
			# Falsche Zutat: der Topf spuckt sie aus
			it.reject_until = _now() + 2.0
			it.global_position = studio.POT + Vector3(0, 0.6, 0.6)
			it.linear_velocity = Vector3(randf_range(-1.5, 1.5), 4.0, 3.5)
			_all("_s_event", ["wrong", "Igitt, %s gehört da nicht rein!" % Items.label(it.kind), p])
	if pot_state == "cooking":
		pot_progress += delta / COOK_TIME
		if pot_progress >= 1.0:
			pot_state = "ready"
			pot_items = []
			_dish_on_stove = _spawn(recipe_info()["dish"], studio.POT + Vector3(0, 0.55, 0))
			_burn_t = 0.0
			_all("_s_show_state", [recipe, pot_items, pot_state])
			_all("_s_event", ["ready", "%s ist fertig!" % recipe_info()["name"], studio.POT])
	elif pot_state == "ready":
		var dish_there := false
		if _dish_on_stove != 0 and items.has(_dish_on_stove):
			var p: Vector3 = items[_dish_on_stove].global_position
			dish_there = Vector2(p.x - studio.POT.x, p.z - studio.POT.z).length() < 0.8
		if not dish_there:
			_dish_on_stove = 0
			pot_state = "collect"
			_all("_s_show_state", [recipe, pot_items, pot_state])
		else:
			_burn_t += delta
			if _burn_t >= BURN_TIME:
				var pos: Vector3 = items[_dish_on_stove].global_position
				_remove(_dish_on_stove)
				_spawn("burnt", pos)
				pot_state = "collect"
				_all("_s_show_state", [recipe, pot_items, pot_state])
				_start_fire(studio.POT + Vector3(0, 0.05, 0), "Das Essen brennt an!")


func _plate_tick() -> void:
	var cam := _cam()
	for iid in items.keys():
		var it = items[iid]
		if it.holder != 0 or not Items.is_dish(it.kind):
			continue
		var p: Vector3 = it.global_position
		if Vector2(p.x - studio.PLATE.x, p.z - studio.PLATE.z).length() > 0.6 or p.y < 0.8 or p.y > 2.0:
			continue
		if not it.on_plate:
			it.on_plate = true
			it.freeze = true
			it.global_transform = Transform3D(Basis(), studio.PLATE + Vector3(0, 0.12, 0))
		if studio.in_frame(cam, studio.PLATE + Vector3(0, 0.3, 0)):
			var right: bool = it.kind == recipe_info()["dish"]
			quote = minf(100.0, quote + (Q_DISH if right else Q_OLD_DISH))
			_presented += 1
			var nm := Items.label(it.kind)
			_remove(iid)
			if right:
				var old := recipe
				while Items.RECIPES.size() > 1 and recipe == old:
					recipe = randi() % Items.RECIPES.size()
				pot_items = []
				pot_state = "collect" if pot_state != "cooking" else pot_state
				_all("_s_event", ["applause", "APPLAUS! %s serviert. Nächstes: %s" % [nm, recipe_info()["name"]], studio.PLATE])
			else:
				_all("_s_event", ["applause", "Höflicher Applaus für %s." % nm, studio.PLATE])
			_all("_s_show_state", [recipe, pot_items, pot_state])


func _eval_quote(dt: float) -> void:
	var cam := _cam()
	var dq := -Q_DECAY
	hints = []
	var hosting := false
	for id in sv:
		var p: Vector3 = sv[id]["pos"]
		if Vector2(p.x - studio.MOD_SPOT.x, p.z - studio.MOD_SPOT.z).length() < 1.2 and studio.in_frame(cam, p + Vector3.UP * 1.2):
			hosting = true
	if hosting:
		dq += Q_HOST
		hints.append("host")
	if pot_state == "cooking" and studio.in_frame(cam, studio.POT + Vector3.UP * 0.4):
		dq += Q_COOKING
		hints.append("cooking")
	for fid in sv_fires:
		var f: Dictionary = sv_fires[fid]
		if studio.in_frame(cam, f["pos"] + Vector3.UP * 0.3):
			dq -= Q_FIRE * f["intensity"]
			if not hints.has("fire"):
				hints.append("fire")
	var mess := 0
	for iid in items:
		var it = items[iid]
		if it.holder != 0 or it.on_plate or it.kind == "extinguisher":
			continue
		if it.global_position.y < 0.4 and studio.in_frame(cam, it.global_position + Vector3.UP * 0.15):
			mess += 3 if it.kind == "burnt" else 1
	if mess > 0:
		dq -= Q_MESS * mini(mess, 8)
		hints.append("mess")
	if studio.SHOTS[shot]["name"] == "Moderation" and not hosting:
		hints.append("nohost")
	quote = clampf(quote + dq * dt, 0.0, 100.0)
	_quote_sum += quote * dt
	_quote_n += dt


func _send_snapshot() -> void:
	var pl: Array = []
	for id in sv:
		var d: Dictionary = sv[id]
		pl.append([id, d["pos"], d["yaw"], d["flags"]])
	var it_arr: Array = []
	for iid in items:
		var it = items[iid]
		it_arr.append([iid, it.global_position, it.global_transform.basis.get_rotation_quaternion(), it.holder])
	var fr: Array = []
	for fid in sv_fires:
		fr.append([fid, sv_fires[fid]["pos"], sv_fires[fid]["intensity"]])
	var show := [maxf(time_left, 0.0), quote, shot, prev_shot, pan_t, next_shot, next_in, pot_progress, hints]
	_all("_s_snapshot", [pl, it_arr, fr, show])


# ======================================================================
# Client: Nachrichten vom Server
# ======================================================================

@rpc("authority", "call_local", "reliable")
func _s_players(list: Dictionary, leader_id: int) -> void:
	if Net.dedicated:
		return
	players = list
	leader = leader_id
	for id in avatars.keys():
		if not players.has(id):
			avatars[id].queue_free()
			avatars.erase(id)
	for id in players:
		if not avatars.has(id):
			var p = PlayerScript.new()
			players_root.add_child(p)
			p.setup(id, id == me(), players[id])
			p.global_position = studio.lobby_point()
			avatars[id] = p
			if id == me():
				local_player = p
		else:
			avatars[id].set_info(players[id])
	players_changed.emit()


@rpc("authority", "call_local", "reliable")
func _s_phase(p: String) -> void:
	if Net.dedicated:
		return
	phase = p
	if p != "show":
		_clear_fire_visuals()
	phase_changed.emit()


@rpc("authority", "call_local", "reliable")
func _s_show_state(r: int, contents: Array, state: String) -> void:
	if Net.dedicated:
		return
	recipe = r
	pot_items = contents
	pot_state = state
	studio.set_recipe_text("Heute: %s" % recipe_info()["name"] if phase == "show" else "")
	show_changed.emit()


@rpc("authority", "call_local", "reliable")
func _s_items_full(list: Array) -> void:
	if Net.dedicated or is_server:
		return
	for e in list:
		_create_item(e[0], e[1], e[2])


@rpc("authority", "call_local", "reliable")
func _s_item_add(id: int, kind: String, pos: Vector3) -> void:
	if Net.dedicated or is_server:
		return
	_create_item(id, kind, pos)


@rpc("authority", "call_local", "reliable")
func _s_item_del(id: int) -> void:
	if Net.dedicated or is_server:
		return
	if items.has(id):
		items[id].queue_free()
		items.erase(id)


@rpc("authority", "call_local", "reliable")
func _s_teleport(pos: Vector3, yaw: float) -> void:
	if Net.dedicated:
		return
	if local_player:
		local_player.teleport(pos, yaw)
	else:
		# Figur entsteht gleich, Position merken
		await get_tree().process_frame
		if local_player:
			local_player.teleport(pos, yaw)


@rpc("authority", "call_local", "unreliable_ordered")
func _s_snapshot(pl: Array, it_arr: Array, fr: Array, show: Array) -> void:
	if Net.dedicated:
		return
	for e in pl:
		var id: int = e[0]
		if id == me() or not avatars.has(id):
			continue
		var a = avatars[id]
		a.net_pos = e[1]
		a.net_yaw = e[2]
		a.set_flags(e[3])
		a.has_net = true
	my_item = 0
	for e in it_arr:
		if e[3] == me():
			my_item = e[0]
		if is_server or not items.has(e[0]):
			continue
		var it = items[e[0]]
		it.net_pos = e[1]
		it.net_rot = e[2]
		it.holder = e[3]
		it.has_net = true
	# Feuer anzeigen
	var seen := {}
	for e in fr:
		seen[e[0]] = true
		if not fires_vis.has(e[0]):
			var f = FireScript.new()
			fx_root.add_child(f)
			f.global_position = e[1]
			fires_vis[e[0]] = f
		fires_vis[e[0]].intensity = e[2]
	for fid in fires_vis.keys():
		if not seen.has(fid):
			fires_vis[fid].queue_free()
			fires_vis.erase(fid)
	time_left = show[0]
	quote = show[1]
	shot = show[2]
	prev_shot = show[3]
	pan_t = show[4]
	next_shot = show[5]
	next_in = show[6]
	pot_progress = show[7]
	hints = show[8]


@rpc("authority", "call_local", "reliable")
func _s_event(kind: String, text: String, pos: Vector3) -> void:
	if Net.dedicated:
		print("[Ereignis] ", text if text != "" else kind)
		return
	match kind:
		"caught":
			banner.emit(text, Color("ff4d6d"))
			Look.popup(fx_root, pos + Vector3.UP * 2.0, "ERTAPPT!", Color("ff4d6d"), 96)
		"munched":
			Look.popup(fx_root, pos + Vector3.UP * 2.0, "*schluck*", Color("ffb703"))
		"fire":
			banner.emit(text, Color("ff7b00"))
			Look.popup(fx_root, pos + Vector3.UP * 1.2, "FEUER!", Color("ff7b00"), 90)
		"fire_out":
			Look.popup(fx_root, pos + Vector3.UP * 1.0, "PFFFT", Color("caf0f8"))
		"wrong":
			Look.popup(fx_root, pos + Vector3.UP * 0.8, "BLÖRP!", Color("80ed99"))
			banner.emit(text, Color("80ed99"))
		"ready":
			banner.emit(text, Color("ffd23f"))
			Look.popup(fx_root, pos + Vector3.UP * 1.2, "FERTIG!", Color("ffd23f"), 80)
		"applause":
			banner.emit(text, Color("72efdd"))
			Look.popup(fx_root, pos + Vector3.UP * 1.0, "APPLAUS!", Color("72efdd"), 96)
			studio.cheer()
		"onair":
			banner.emit(text, Color("ff1f3d"))
			studio.cheer()


@rpc("authority", "call_local", "reliable")
func _s_chat(text: String) -> void:
	if Net.dedicated:
		return
	chat_received.emit(text)


@rpc("authority", "call_local", "reliable")
func _s_results(data: Dictionary) -> void:
	if Net.dedicated:
		return
	results.emit(data)


func _clear_fire_visuals() -> void:
	for fid in fires_vis:
		fires_vis[fid].queue_free()
	fires_vis.clear()


# ======================================================================
# Client: eigene Steuerung und Anzeige
# ======================================================================

func request_start() -> void:
	_to(1, "_c_start")


func send_chat(text: String) -> void:
	_to(1, "_c_chat", [text])


func _client_tick(delta: float) -> void:
	studio.show_camera(studio.cam_transform(prev_shot, shot, pan_t), phase == "show")
	_place_items(delta)
	_update_pot_label()
	if local_player == null or phase == "menu":
		return
	_handle_input()
	_send_acc += delta
	if is_server or _send_acc >= 0.05:
		_send_acc = 0.0
		_to(1, "_c_state", [local_player.global_position, local_player.face_yaw, local_player.get_flags()])
	_fx_tick(delta)
	if Net.bot:
		_bot_tick(delta)


func _update_pot_label() -> void:
	if phase != "show":
		studio.set_pot_text("")
		return
	match pot_state:
		"cooking":
			studio.set_pot_text("Kocht … %d%%" % int(pot_progress * 100.0))
		"ready":
			studio.set_pot_text("FERTIG! Ab auf die Servierplatte!")
		_:
			var need: Array = recipe_info()["needs"].duplicate()
			var parts: Array = []
			for k in pot_items:
				need.erase(k)
				parts.append(Items.label(k) + " ✓")
			for k in need:
				parts.append(Items.label(k) + " ?")
			studio.set_pot_text("TOPF: " + ", ".join(parts))


## Gegenstände weich an ihre Server-Position bringen; getragene Dinge vor die Figur halten.
func _place_items(delta: float) -> void:
	if is_server:
		return
	var t := 1.0 - exp(-18.0 * delta)
	for iid in items:
		var it = items[iid]
		if it.holder != 0 and avatars.has(it.holder):
			var a = avatars[it.holder]
			it.global_transform = Transform3D(Basis(Vector3.UP, a.face_yaw), hold_point(a.global_position, a.face_yaw))
		elif it.has_net:
			if it.global_position.distance_to(it.net_pos) > 4.0:
				it.global_position = it.net_pos
			else:
				it.global_position = it.global_position.lerp(it.net_pos, t)
			it.quaternion = it.quaternion.slerp(it.net_rot.normalized(), t)


func _nearest_item() -> int:
	var p: Vector3 = local_player.global_position
	var fwd := Vector3(-sin(local_player.face_yaw), 0, -cos(local_player.face_yaw))
	var best := 0
	var best_score := 999.0
	for iid in items:
		var it = items[iid]
		if it.holder != 0:
			continue
		var to: Vector3 = it.global_position - p
		if to.y < -0.3 or to.y > 2.2:
			continue
		to.y = 0.0
		var d := to.length()
		if d > 1.7:
			continue
		var score := d - (to.normalized().dot(fwd) * 0.4 if d > 0.01 else 0.0)
		if score < best_score:
			best_score = score
			best = iid
	return best


func _handle_input() -> void:
	var can: bool = local_player.can_control()
	var bot := Net.bot
	var holding := my_item != 0 and items.has(my_item)
	var kind: String = items[my_item].kind if holding else ""
	var target := 0 if holding else _nearest_item()

	if can and not bot and Input.is_action_just_pressed("grab"):
		if holding:
			_to(1, "_c_drop", [false])
		elif target != 0:
			_to(1, "_c_grab", [target])
	if can and not bot and Input.is_action_just_pressed("throw") and holding and kind != "extinguisher":
		_to(1, "_c_drop", [true])

	var want_use := holding and kind == "extinguisher" and ((can and Input.is_action_pressed("throw")) or (bot and _bot_t > 0.0))
	var want_eat := holding and Items.is_food(kind) and ((can and Input.is_action_pressed("eat")) or (bot and _bot_eat_t > 0.0))
	if want_use != _sent_use:
		_sent_use = want_use
		_to(1, "_c_use", [want_use])
	if want_eat != _sent_eat:
		_sent_eat = want_eat
		_to(1, "_c_eat", [want_eat])

	local_player.action = 2 if want_eat else (1 if want_use else (3 if holding else 0))

	# Hinweistext unten
	if holding:
		if kind == "extinguisher":
			prompt_text = "[F / Klick halten] Löschen    [E] Ablegen"
		elif want_eat:
			prompt_text = "Mampf mampf … (pssst, nicht vor der Kamera!)"
		else:
			var t := "[E] Ablegen    [F / Klick] Werfen"
			if Items.is_food(kind):
				t += "    [Q halten] Heimlich naschen"
			prompt_text = "%s: %s" % [Items.label(kind), t]
	elif target != 0:
		prompt_text = "[E] %s nehmen" % Items.label(items[target].kind)
	else:
		prompt_text = ""


func _fx_tick(delta: float) -> void:
	var me_pos: Vector3 = local_player.global_position
	for id in avatars:
		var a = avatars[id]
		a.fx_cd -= delta
		if a.fx_cd > 0.0:
			continue
		if a.action == 2 and a.global_position.distance_to(me_pos) < HEAR:
			a.fx_cd = 0.5
			Look.popup(fx_root, a.global_position + Vector3.UP * 2.0, ["MAMPF", "SCHMATZ", "NOM"].pick_random(), Color("ffb703"))
		elif a.action == 1:
			a.fx_cd = 0.25
			Look.popup(fx_root, a.global_position + Vector3.UP * 1.1 + Vector3(-sin(a.face_yaw), 0, -cos(a.face_yaw)) * 1.2,
				"PSCHHH", Color("e0fbfc"), 48)


# ---------- Testspieler ----------

func _bot_tick(delta: float) -> void:
	_bot_t -= delta
	_bot_eat_t -= delta
	if phase == "lobby" and leader == me() and players.size() >= 2 and _bot_t < -2.0:
		_bot_t = 0.0
		request_start()
		return
	if phase != "show" or _bot_t > -0.7:
		return
	_bot_t = 0.0
	if not _bot_do.is_empty():
		_to(1, _bot_do[0], _bot_do[1])
		_bot_do = []
		return
	var holding := my_item != 0 and items.has(my_item)
	if holding:
		var kind: String = items[my_item].kind
		if Items.is_food(kind) and randf() < 0.15:
			_bot_eat_t = 2.0
		elif Items.is_dish(kind):
			local_player.teleport(studio.PLATE + Vector3(0, -0.9, 0.9), 0.0)
			_bot_do = ["_c_drop", [false]]
		elif kind == "extinguisher":
			if fires_vis.is_empty():
				_bot_do = ["_c_drop", [false]]
			else:
				var f = fires_vis.values()[0]
				local_player.teleport(f.global_position + Vector3(0, 0.1, 1.2), 0.0)
				_bot_t = 2.5
		else:
			local_player.teleport(studio.POT + Vector3(0, -0.9, 0.9), 0.0)
			_bot_do = ["_c_drop", [false]]
		return
	# Etwas Passendes suchen
	var need: Array = recipe_info()["needs"].duplicate()
	for k in pot_items:
		need.erase(k)
	var pick := 0
	for iid in items:
		var it = items[iid]
		if it.holder != 0:
			continue
		if (not fires_vis.is_empty() and it.kind == "extinguisher") or Items.is_dish(it.kind) or it.kind in need:
			pick = iid
			if it.kind == "extinguisher" or Items.is_dish(it.kind):
				break
	if pick != 0:
		var p: Vector3 = items[pick].global_position
		local_player.teleport(Vector3(p.x, 0.1, p.z) + Vector3(0, 0, 0.8), 0.0)
		_bot_do = ["_c_grab", [pick]]
