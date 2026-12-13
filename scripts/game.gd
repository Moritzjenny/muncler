extends Node
## Spiellogik «Muncler AG» (Einzelspieler-Prototyp).
##
## Ein Arbeitstag (8–17 Uhr) dauert 8 Minuten. Du bist ein Angestellter unter vielen
## NPCs. Halte dich an deinen Tagesplan, spiel heimlich Streiche und lass dich nicht
## erwischen. Streiche gehen erst los, wenn ein Opfer hineintappt; bist du dann an
## deinem Platz, gibt es den Alibi-Bonus.

signal phase_changed
signal banner(text: String, color: Color)
signal log_added(text: String)

const NpcScript := preload("res://scripts/npc.gd")
const PlayerScript := preload("res://scripts/player.gd")

# ---------- Balance ----------
const DAY_START := 480.0          # 08:00
const DAY_END := 1020.0           # 17:00
const DAY_SECONDS := 480.0        # echte Sekunden pro Arbeitstag
const NPC_COUNT := 18
const ABSENCE_GRACE := 35.0       # so lange darf man fehlen, bevor es auffällt
const LOCKER_COOLDOWN := 40.0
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
	"cushion": {"name": "Furzkissen", "pts": 120, "hold": 1.2},
	"coffee": {"name": "Salz im Kaffee", "pts": 80, "hold": 2.5},
	"pudding": {"name": "Tacker im Wackelpudding", "pts": 160, "hold": 2.0},
	"postit": {"name": "Post-it-Attacke", "pts": 90, "hold": 3.0},
	"poop": {"name": "Überraschung auf dem Chefpult", "pts": 300, "hold": 3.5},
}
const NAMES := ["Sandra", "Beat", "Reto", "Monika", "Urs", "Fabienne", "Jürg", "Priska", "Dani", "Corinne",
	"Thomas", "Nadine", "Marco", "Brigitte", "Stefan", "Andrea", "Pascal", "Ursula", "Heinz", "Melanie"]
const ACTIVITY_NAMES := {
	"desk": "Am Platz arbeiten", "meetA": "Meeting im Meetingraum A", "meetB": "Meeting im Meetingraum B",
	"coffee": "Kaffeepause in der Küche", "snack": "Znüni in der Küche", "chat": "Schwatzen in der Küche",
	"wc": "WC-Pause", "copy": "Kopieren im Kopierraum", "home": "Feierabend! Ab zum Lift",
}
const BODY_COLORS := [Color("ff5a5f"), Color("3ec1ff"), Color("ffd23f"), Color("7bd36b"), Color("b57bff"),
	Color("ff9f43"), Color("ff7eb9"), Color("4ee6c4"), Color("f4a261"), Color("90be6d"), Color("e5989b"), Color("a0c4ff")]

@onready var office = $"../Office"
@onready var npcs_root: Node3D = $"../NPCs"
@onready var players_root: Node3D = $"../Players"
@onready var fx_root: Node3D = $"../FX"

var phase := "menu"              # menu, day, end
var minute := DAY_START
var npcs: Array = []
var boss = null
var player = null
var my_desk_spot := -1
var my_sched: Array = []
var suspicion := 0.0
var points := 0
var pranks_done: Array = []
var absent_t := 0.0
var at_place := true
var carrying := ""
var sit_spot := -1
var target := {}
var hold_t := 0.0
var boss_angry := 0.0
var witnesses := 0
var prompt_text := ""
var hold_ratio := 0.0
var end_title := ""
var end_reason := ""

var cushion_on := {}
var coffee_salt := 0
var pudding_trap := false
var postits := {}
var poop := false
var _locker_ready := 0.0
var _time := 0.0
var _warned_absent := false


func _ready() -> void:
	if Net.bot:
		await get_tree().process_frame
		start_day()


# ======================================================================
# Tag starten
# ======================================================================

func start_day() -> void:
	for n in npcs:
		n.queue_free()
	npcs.clear()
	if player:
		player.queue_free()
	for s in office.spots:
		s["occupant"] = null
	for sid in office.cushions:
		office.cushions[sid].visible = false
	for d in office.desks:
		office.set_postit(d["id"], false)
		office.set_stapler(d["id"], true)
		d["owner"] = null
	office.boss_poop.visible = false
	cushion_on.clear()
	postits.clear()
	coffee_salt = 0
	pudding_trap = false
	poop = false
	minute = DAY_START
	suspicion = 0.0
	points = 0
	pranks_done.clear()
	absent_t = 0.0
	carrying = ""
	sit_spot = -1
	boss_angry = 0.0
	_time = 0.0
	_locker_ready = 0.0

	# Arbeitsplätze verteilen
	var desk_spots: Array = office.by_kind["desk"].duplicate()
	desk_spots.shuffle()
	my_desk_spot = desk_spots.pop_back()

	# Meetings verteilen: je 5 NPCs, der Chef in zweien, du in einem oder zwei
	var names: Array = NAMES.duplicate()
	names.shuffle()
	var meeting_people: Array = []
	for m in MEETINGS:
		var idx: Array = range(NPC_COUNT)
		idx.shuffle()
		meeting_people.append(idx.slice(0, 5))
	var my_meetings: Array = [MEETINGS[randi() % 2]]
	if randf() < 0.6:
		my_meetings.append(MEETINGS[2 + randi() % 2])

	# Spieler
	player = PlayerScript.new()
	players_root.add_child(player)
	player.setup(BODY_COLORS.pick_random(), _random_acc(), Color.from_hsv(randf(), 0.7, 0.85))
	var lift: Vector3 = office.spots[office.by_kind["lift"][0]]["pos"]
	player.teleport(lift + Vector3(0.6, 0.1, -0.4), 0.0)
	my_sched = _gen_schedule(DAY_START, my_meetings, false)

	# NPCs
	for i in NPC_COUNT:
		var mine: Array = []
		for mi in MEETINGS.size():
			if i in meeting_people[mi]:
				mine.append(MEETINGS[mi])
		var n = _make_npc(names[i], BODY_COLORS.pick_random(), _random_acc(), Color.from_hsv(randf(), 0.7, 0.85), false)
		n.desk_spot = desk_spots[i]
		office.desks[office.spots[n.desk_spot]["desk"]]["owner"] = n
		n.schedule = _gen_schedule(DAY_START + randf_range(0.0, 40.0), mine, false)
	# Empfang
	var rec = _make_npc(names[NPC_COUNT], Color("ffafcc"), [1, 2], Color("cdb4db"), false)
	rec.schedule = [{"start": DAY_START, "kind": "reception"}, {"start": 690.0, "kind": "coffee"},
		{"start": 700.0, "kind": "reception"}, {"start": 870.0, "kind": "wc"}, {"start": 880.0, "kind": "reception"},
		{"start": DAY_END, "kind": "home"}]
	# Chef
	boss = _make_npc("Herr Brunner", Color("5c677d"), [0, 1], Color("d62828"), true)
	boss.schedule = _gen_schedule(DAY_START + 50.0, [MEETINGS[0], MEETINGS[2]], true)

	phase = "day"
	phase_changed.emit()
	banner.emit("08:00 – Willkommen bei der Muncler AG!", Color("ffd23f"))


func _make_npc(n: String, color: Color, acc: Array, acc_color: Color, is_boss: bool):
	var npc = NpcScript.new()
	npc.office = office
	npc.game = self
	npcs_root.add_child(npc)
	npc.setup(n, color, acc, acc_color, is_boss)
	npcs.append(npc)
	return npc


func _random_acc() -> Array:
	var a: Array = []
	var pool: Array = range(Blob.ACC_COUNT)
	pool.shuffle()
	var n := randi() % 3
	for i in n:
		a.append(pool[i])
	return a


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
			kind = ["coffee", "coffee", "coffee", "wc", "wc", "snack", "snack", "copy", "copy", "chat", "chat"].pick_random()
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
	out.append({"start": DAY_END, "kind": "home"})
	return out


func current_entry(sched: Array) -> Dictionary:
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


# ======================================================================
# Orte belegen (für NPCs)
# ======================================================================

func claim(kind: String, npc) -> int:
	if kind == "desk":
		return npc.desk_spot
	for sid in office.by_kind.get(kind, []):
		var s: Dictionary = office.spots[sid]
		if s["occupant"] == null and sit_spot != sid:
			s["occupant"] = npc
			return sid
	return -1


func release(sid: int, npc) -> void:
	if office.spots[sid]["occupant"] == npc:
		office.spots[sid]["occupant"] = null


## Ein NPC ist an seinem Ziel angekommen: tappt er in eine Falle?
func on_arrive(npc, sid: int) -> void:
	var s: Dictionary = office.spots[sid]
	if sit_spot == sid:
		npc.react(7, 3.0)
		Look.popup(fx_root, npc.global_position + Vector3.UP * 2.2, "DAS IST MEIN PLATZ!", Color("ffb3c1"), 56)
		_add_suspicion(15.0, "%s: «Du sitzt auf meinem Platz!»" % npc.npc_name)
		return
	if cushion_on.has(sid):
		cushion_on.erase(sid)
		office.cushions[sid].visible = false
		_trigger("cushion", npc, "PFFRRRZZ!")
		return
	match s["kind"]:
		"coffee":
			if coffee_salt > 0:
				coffee_salt -= 1
				_trigger("coffee", npc, "BLÄÄH! SALZ?!")
		"snack":
			if pudding_trap:
				pudding_trap = false
				_trigger("pudding", npc, "AUA! EIN TACKER?!")
		"desk":
			var d: int = s["desk"]
			if postits.has(d):
				postits.erase(d)
				office.set_postit(d, false)
				_trigger("postit", npc, "WAS ZUM …?!")
		"boss_chair":
			if poop:
				poop = false
				office.boss_poop.visible = false
				_trigger("poop", npc, "WER WAR DAS?!!")
				boss_angry = 60.0
				banner.emit("Der Chef tobt! Er sucht jetzt den Täter …", Color("ff4d6d"))


func _trigger(kind: String, victim, text: String) -> void:
	var info: Dictionary = PRANKS[kind]
	victim.react(6, 2.5)
	Look.popup(fx_root, victim.global_position + Vector3.UP * 2.3, text, Color("ff7b00"), 90)
	var laughers := 0
	for n in npcs:
		if n == victim or n.is_boss:
			continue
		if n.notices(victim.global_position + Vector3.UP, 10.0):
			n.react(5, randf_range(1.5, 3.0))
			Look.popup(fx_root, n.global_position + Vector3.UP * 2.2, ["HAHA", "HIHI", "PRUST", "LOL"].pick_random(), Color("72efdd"), 48)
			laughers += 1
	var pts: int = info["pts"] + laughers * 25
	var alibi := at_place
	if alibi:
		pts *= 2
	points += pts
	pranks_done.append({"name": info["name"], "pts": pts, "alibi": alibi, "laughers": laughers, "victim": victim.npc_name})
	var extras: Array = []
	if laughers > 0:
		extras.append("%d lachen" % laughers)
	if alibi:
		extras.append("Alibi ×2")
	var t := "%s erwischt %s! +%d" % [info["name"], victim.npc_name, pts]
	if not extras.is_empty():
		t += " (%s)" % ", ".join(extras)
	banner.emit(t, Color("72efdd"))
	log_added.emit("+%d  %s → %s" % [pts, info["name"], victim.npc_name])
	print("[Streich] ", t)
	if victim != boss and boss and boss.notices(victim.global_position + Vector3.UP, BOSS_RANGE):
		boss_angry = maxf(boss_angry, 25.0)


func _add_suspicion(v: float, why := "") -> void:
	suspicion = clampf(suspicion + v, 0.0, 100.0)
	if why != "":
		banner.emit(why, Color("ffb3c1"))


# ======================================================================
# Ablauf
# ======================================================================

func _physics_process(delta: float) -> void:
	if phase != "day":
		return
	_time += delta
	minute += delta * (DAY_END - DAY_START) / (Net.show_time if Net.show_time > 0.0 else DAY_SECONDS)
	boss_angry = maxf(0.0, boss_angry - delta)
	for n in npcs:
		n.tick(delta, minute)
	_check_place(delta)
	_interact(delta)
	_suspicion_tick(delta)
	if Net.bot:
		_bot_tick()
		_dbg_t += delta
		if _dbg_t > 8.0:
			_dbg_t = 0.0
			var st := {}
			for n in npcs:
				var k: String = "%s/%s" % [n.state, n.activity]
				st[k] = st.get(k, 0) + 1
			print("[%02d:%02d] fps %d t %.0f %s" % [int(minute) / 60, int(minute) % 60, Engine.get_frames_per_second(), Time.get_ticks_msec() / 1000.0, st])
	if suspicion >= 100.0 and Net.bot:
		print("[Bot] wäre jetzt gefeuert (Verdacht 100), spielt weiter")
		suspicion = 0.0
	if suspicion >= 100.0:
		_end("GEFEUERT!", "Herr Brunner hat genug gesehen. Pack deine Sachen.")
	elif minute >= DAY_END:
		_end("FEIERABEND!", "Du hast den Tag überstanden.")


func _end(title: String, reason: String) -> void:
	phase = "end"
	end_title = title
	end_reason = reason
	player.frozen = true
	print("[Ende] %s %d Punkte, %d Streiche" % [title, points, pranks_done.size()])
	phase_changed.emit()


func rank_title() -> String:
	if end_title == "GEFEUERT!":
		return "Ex-Angestellte(r)"
	if points >= 1500:
		return "Büro-Legende"
	if points >= 800:
		return "Klassenclown der Abteilung"
	if points >= 300:
		return "Praktikant(in) mit Potenzial"
	return "Musterangestellte(r) – gähn!"


func _check_place(delta: float) -> void:
	var e := current_entry(my_sched)
	var p: Vector3 = player.global_position
	var room: String = office.room_at(p)
	match e["kind"]:
		"desk":
			at_place = p.distance_to(office.spots[my_desk_spot]["pos"]) < 2.0
		"meetA":
			at_place = room == "Meetingraum A"
		"meetB":
			at_place = room == "Meetingraum B"
		"coffee", "snack", "chat":
			at_place = room == "Küche"
		"wc":
			at_place = room == "WC"
		"copy":
			at_place = room == "Kopierraum"
		_:
			at_place = true
	if at_place:
		absent_t = maxf(0.0, absent_t - delta * 2.0)
		_warned_absent = false
	else:
		absent_t += delta
		if absent_t > ABSENCE_GRACE:
			suspicion += S_ABSENT * delta
			if not _warned_absent:
				_warned_absent = true
				banner.emit("Deine Kollegen fragen sich, wo du steckst …", Color("ffb3c1"))


# ---------- Interaktion ----------

func _candidates() -> Array:
	var c: Array = []
	for s in office.spots:
		if s["seat"]:
			c.append({"type": "seat", "pos": s["pos"], "spot": s["id"]})
	for d in office.desks:
		if d["stapler"]:
			c.append({"type": "stapler", "pos": d["stapler_pos"], "desk": d["id"]})
	c.append({"type": "coffee", "pos": office.COFFEE_POS + Vector3(0, 0, 0.5)})
	c.append({"type": "fridge", "pos": office.FRIDGE_POS + Vector3(-1.1, 0, 0)})
	c.append({"type": "bossdesk", "pos": office.BOSS_DESK + Vector3(0, 0, 1.15)})
	c.append({"type": "locker", "pos": office.LOCKER_POS})
	return c


func _find_target() -> Dictionary:
	if sit_spot >= 0:
		return {"type": "seat", "pos": office.spots[sit_spot]["pos"], "spot": sit_spot}
	var p: Vector3 = player.global_position
	var best := {}
	var bd := 1.3
	for c in _candidates():
		var d := Vector2(p.x - c["pos"].x, p.z - c["pos"].z).length()
		if d < bd:
			bd = d
			best = c
	return best


func _boss_at_desk() -> bool:
	return boss != null and boss.spot >= 0 and office.spots[boss.spot]["kind"] == "boss_chair" and boss.state == "at"


## Was geht mit E (benutzen) und F (Streich, halten)? Liefert [E-Text, F-Art, F-Text]
func _options(t: Dictionary) -> Array:
	var e_text := ""
	var f_kind := ""
	var f_text := ""
	match t.get("type", ""):
		"seat":
			var s: Dictionary = office.spots[t["spot"]]
			var occ = s["occupant"]
			var npc_there: bool = occ != null and occ.state == "at" and occ.spot == t["spot"]
			if s["kind"] == "desk":
				var owner = office.desks[s["desk"]]["owner"]
				if owner != null and owner.state == "at" and owner.spot == t["spot"]:
					npc_there = true
			if sit_spot == t["spot"]:
				e_text = "Aufstehen"
			elif not npc_there:
				e_text = "Hinsetzen"
			if sit_spot < 0 and not npc_there:
				if carrying == "cushion" and not cushion_on.has(t["spot"]):
					f_kind = "cushion"
					f_text = "Furzkissen unterlegen"
				elif carrying == "" and s["kind"] == "desk" and t["spot"] != my_desk_spot and not postits.has(s["desk"]):
					if office.desks[s["desk"]]["owner"] != null:
						f_kind = "postit"
						f_text = "Bildschirm mit Post-its zukleben"
		"stapler":
			if carrying == "":
				e_text = "Tacker einstecken"
		"coffee":
			if coffee_salt == 0:
				f_kind = "coffee"
				f_text = "Salz in die Kaffeemaschine"
			else:
				e_text = "(Der Kaffee ist schon versalzen. Hehe.)"
		"fridge":
			if carrying == "stapler" and not pudding_trap:
				f_kind = "pudding"
				f_text = "Tacker im Wackelpudding verstecken"
			elif not pudding_trap:
				e_text = "(Wackelpudding … mit einem Tacker wär's lustiger)"
		"bossdesk":
			if not poop and not _boss_at_desk():
				f_kind = "poop"
				f_text = "Eine «Überraschung» hinterlassen"
		"locker":
			if carrying == "":
				if _time >= _locker_ready:
					e_text = "Furzkissen aus dem Spind holen"
				else:
					e_text = "(Spind leer, noch %d s)" % int(ceil(_locker_ready - _time))
	return [e_text, f_kind, f_text]


func _interact(delta: float) -> void:
	target = _find_target()
	var opts := _options(target)
	var e_text: String = opts[0]
	var f_kind: String = opts[1]
	var f_text: String = opts[2]
	var can: bool = player.can_control()

	if can and Input.is_action_just_pressed("use"):
		_use(target, e_text)

	if f_kind != "" and ((can and Input.is_action_pressed("prank")) or _bot_hold):
		hold_t += delta
		player.action = 1
		var need: float = PRANKS[f_kind]["hold"]
		hold_ratio = hold_t / need
		if hold_t >= need:
			_prepare(f_kind, target)
			hold_t = 0.0
			hold_ratio = 0.0
	else:
		hold_t = 0.0
		hold_ratio = 0.0
		var e := current_entry(my_sched)
		player.action = 1 if (sit_spot >= 0 and sit_spot == my_desk_spot and e["kind"] == "desk") else 0

	var lines: Array = []
	if e_text != "":
		lines.append(e_text if e_text.begins_with("(") else "[E] " + e_text)
	if f_text != "":
		lines.append("[F halten] " + f_text)
	if carrying != "" and target.is_empty():
		lines.append("[E] %s wegstecken" % ("Furzkissen" if carrying == "cushion" else "Tacker"))
	prompt_text = "      ".join(lines)


func _use(t: Dictionary, e_text: String) -> void:
	if t.is_empty():
		if carrying != "":
			carrying = ""
			player.set_carry("")
		return
	if e_text == "" or e_text.begins_with("("):
		return
	match t["type"]:
		"seat":
			if sit_spot == t["spot"]:
				player.stand()
				sit_spot = -1
			else:
				var s: Dictionary = office.spots[t["spot"]]
				sit_spot = t["spot"]
				player.sit_at(s["pos"], s["yaw"])
		"stapler":
			carrying = "stapler"
			player.set_carry("stapler")
			office.set_stapler(t["desk"], false)
		"locker":
			if _time >= _locker_ready:
				carrying = "cushion"
				player.set_carry("cushion")
				_locker_ready = _time + LOCKER_COOLDOWN


func _prepare(kind: String, t: Dictionary) -> void:
	match kind:
		"cushion":
			cushion_on[t["spot"]] = true
			office.cushions[t["spot"]].visible = true
			carrying = ""
			player.set_carry("")
		"postit":
			var d: int = office.spots[t["spot"]]["desk"]
			postits[d] = true
			office.set_postit(d, true)
		"coffee":
			coffee_salt = 3
			Look.popup(fx_root, office.COFFEE_POS + Vector3.UP * 1.6, "*riesel*", Color.WHITE, 48)
		"pudding":
			pudding_trap = true
			carrying = ""
			player.set_carry("")
		"poop":
			poop = true
			office.boss_poop.visible = true
			Look.popup(fx_root, office.BOSS_DESK + Vector3.UP * 1.4, "*plopp*", Color("b08968"), 48)
	log_added.emit("Vorbereitet: %s" % PRANKS[kind]["name"])
	print("[Vorbereitet] ", PRANKS[kind]["name"])


# ---------- Verdacht ----------

func _suspicion_tick(delta: float) -> void:
	var weight := 0.0
	if hold_t > 0.0:
		weight = S_PRANK
	elif player.sprinting:
		weight = S_SPRINT
	elif not player.is_on_floor() and not player.sitting:
		weight = S_JUMP
	var boss_extra := S_CARRY_BOSS if carrying != "" else 0.0
	if office.room_at(player.global_position) == "Chefbüro":
		boss_extra += 4.0
	witnesses = 0
	var total := 0.0
	if weight > 0.0 or boss_extra > 0.0:
		var eye: Vector3 = player.global_position + Vector3.UP * 1.0
		for n in npcs:
			var w: float = weight * (BOSS_FACTOR if n.is_boss else 1.0) + (boss_extra if n.is_boss else 0.0)
			if w <= 0.0:
				continue
			if n.sees(eye, BOSS_RANGE if n.is_boss else SEE_RANGE):
				total += w * (1.0 if witnesses == 0 else 0.4)
				witnesses += 1
				n.mark("!" if n.is_boss else "?", Color("ff4d6d") if n.is_boss else Color("ffd23f"))
	if total > 0.0:
		suspicion += total * delta
	elif absent_t <= ABSENCE_GRACE:
		suspicion -= (2.5 if at_place else 1.0) * delta
	suspicion = clampf(suspicion, 0.0, 100.0)


# ---------- Testspieler (--bot): legt automatisch Streiche, ohne aufzufallen ----------

var _bot_hold := false
var _dbg_t := 0.0
var _bot_step := 0
var _bot_t := 0.0


func _bot_tick() -> void:
	_bot_t -= get_physics_process_delta_time()
	if _bot_t > 0.0:
		return
	_bot_t = 1.0
	_bot_hold = false
	var desk: Vector3 = office.spots[my_desk_spot]["pos"]
	var other: Dictionary = office.desks[(office.spots[my_desk_spot]["desk"] + 1 + _bot_step) % office.desks.size()]
	match _bot_step % 16:
		0:
			player.teleport(office.LOCKER_POS + Vector3(0, 0.1, 0), 0.0)
		1:
			_use(_find_target(), "x")
		2:
			for sid in office.by_kind["meetA"]:
				if office.spots[sid]["occupant"] == null:
					player.teleport(office.spots[sid]["pos"] + Vector3(0, 0.1, 0), 0.0)
					break
		3:
			_bot_hold = true
			_bot_t = 1.6
		4:
			player.teleport(office.COFFEE_POS + Vector3(0, 0.1, 0.5), 0.0)
		5:
			_bot_hold = true
			_bot_t = 3.0
		6:
			player.teleport(other["stapler_pos"] + Vector3(0, 0.1, 0), 0.0)
		7:
			_use(_find_target(), "x")
		8:
			player.teleport(office.FRIDGE_POS + Vector3(-1.1, 0.1, 0), 0.0)
		9:
			_bot_hold = true
			_bot_t = 2.5
		10:
			for d in office.desks:
				var o = d["owner"]
				if o != null and o.state == "walk":
					player.teleport(office.spots[d["seat"]]["pos"] + Vector3(0, 0.1, 0), 0.0)
					break
		11:
			_bot_hold = true
			_bot_t = 3.5
		12:
			player.teleport(office.BOSS_DESK + Vector3(0, 0.1, 1.15), 0.0)
		13:
			_bot_hold = true
			_bot_t = 4.0
		14:
			player.teleport(desk + Vector3(0, 0.1, 0), 0.0)
		15:
			_bot_t = 20.0
	_bot_step += 1
