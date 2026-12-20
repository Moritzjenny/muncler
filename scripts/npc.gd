extends "res://scripts/actor.gd"
## Eine Figur mit eigenem Kopf (läuft nur auf der Autorität: Server, Gastgeber oder allein).
## Arten:
##   shopper    brave Kundschaft: schaut Regale an, legt Ware in den Korb, bezahlt an der Kasse,
##              sitzt im Café, geht aufs WC … und verpetzt, wer etwas einsteckt
##   staff      Bedienung im Café (bleibt hinter der Theke)
##   aufsicht   Kassenaufsicht: macht die Stichproben an der Kasse
##   security   Herr Brunner in Uniform: steht am Ausgang, rennt bei Alarm los, geht Tipps nach
##   detective  Ladendetektiv in Zivil (nur wenn kein Mensch Aufpasser ist)
##   thief      Langfinger (Computer): klaut, wenn niemand hinsieht, entfernt Etiketten, geht raus

const SPEED := 2.5

var idx := 0
var npc_name := ""
var kind := "shopper"
var mall
var game
var spot := -1
var activity := ""
var state := "away"          # away (nicht im Center), walk, at
var speed_mul := 1.0
var mark_cd := 0.0
var gone := false            # zu Unrecht kontrolliert: geht verärgert heim und kommt nicht wieder
var tip = null               # Petze: hat jemanden beim Einstecken gesehen und läuft zum Aufpasser
var team := ""               # thief oder guard (Computer-Mitspieler), sonst leer

# Kundschaft (auch Langfinger): was sie bei sich tragen
var basket: Array = []       # Ware im Korb (offen, noch nicht bezahlt)
var bag: Array = []          # [Ware, bezahlt, Etikett, frech] in der Tasche
var receipt := 0             # so viel steht auf dem Kassenzettel
var alarm_t := 0.0           # Diebstahlsicherung hat gepiepst
var zone := "in"             # in, gate, out
var stich_t := 0.0           # Stichprobe an der Kasse läuft
var stich_spot := -1
var away_t := 0.0            # nicht im Center: kommt nach dieser Zeit wieder
var plan: Array = []
var item := ""               # Ware am aktuellen Regal
var steals := 0              # so oft (in diesem Besuch) eingesteckt

var _sub := ""               # Teilschritt am Ort (browse, steal, scan …)
var _wait := 0.0
var _path: PackedVector3Array
var _path_i := 0
var _t := 0.0
var _pace := 1.0
var _hurry := false
var _pause := 0.0
var _walk_vel := Vector3.ZERO
var _leg_t := 0.0
var _leg_i := -1
var _phase := 0.0
var _via := Vector3.INF
var _tip_t := 0.0
var _repath_t := 0.0
var _still_t := 0.0
var _order_t := 0.0          # Durchsage: so lange beim Brunnen bleiben
var _hunt = null
var _prey_npc = null
var _prey_player = null
var _chase_t := 0.0
var _near_t := 0.0
var _lost_t := 0.0
var _suspect_t := 0.0
var _brave := 0.5            # Langfinger: wie mutig (klaut auch, wenn Kundschaft zuschaut)


func setup(n: String, color: Color, acc: Array, acc_color: Color, k: String) -> void:
	npc_name = n
	kind = k
	puppet = false
	_t = randf() * 20.0
	_pace = randf_range(0.88, 1.12)
	_phase = randf() * TAU
	_brave = randf_range(0.2, 0.6)
	setup_look(color, acc, acc_color, k == "security")
	set_present(false)


func is_customer() -> bool:
	return kind == "shopper" or kind == "thief" or kind == "detective"


## Steht schon im Center, wenn der Tag beginnt (irgendwo mitten im Einkauf)
func start_inside() -> void:
	match kind:
		"staff":
			_place(_claim("staff"))
			activity = "staff"
		"aufsicht":
			_place(_claim("aufsicht"))
			activity = "aufsicht"
		"security":
			_place(_claim("post"))
			activity = "post"
			_wait = randf_range(10.0, 30.0)
		_:
			_make_plan()
			# mitten im Einkauf: ein, zwei Schritte sind schon erledigt
			if kind == "shopper" and randf() < 0.5:
				for i in randi_range(1, 2):
					basket.append(game.mall.ITEMS.keys().pick_random())
			if not plan.is_empty() and randf() < 0.5:
				plan.pop_front()
			var sid := -1
			for k in 6:
				sid = _claim(["shelf", "shelf", "window", "fountain", "bench", "cafe"].pick_random())
				if sid >= 0:
					break
			if sid >= 0:
				_place(sid)
				activity = mall.spots[sid]["kind"]
				_wait = randf_range(1.0, 8.0)
				if activity == "shelf":
					item = mall.spots[sid]["item"]
					_sub = "browse"
			else:
				position = mall.hall_point()
				set_present(true)
				_next()


func _place(sid: int) -> void:
	set_present(true)
	if sid < 0:
		position = mall.hall_point()
		state = "at"
		return
	var s: Dictionary = mall.spots[sid]
	spot = sid
	position = s["pos"]
	yaw = s["yaw"]
	sitting = s["seat"]
	state = "at"


## Kommt (wieder) ins Center: vom Parkplatz her
func arrive() -> void:
	gone = false
	basket.clear()
	bag.clear()
	receipt = 0
	alarm_t = 0.0
	stich_t = 0.0
	steals = 0
	zone = "out"
	tip = null
	speed_mul = 1.0
	# Manche bringen schon eine volle Tasche mit (anderswo eingekauft): die Aufpasser sehen nur die Tasche
	if kind == "shopper" and randf() < 0.3:
		for i in randi_range(1, 4):
			bag.append(["fremd", true, false, false])
	var p: Vector3 = mall.spots[mall.by_kind["park"].pick_random()]["pos"]
	position = p + Vector3(randf_range(-0.8, 0.8), 0, randf_range(-0.5, 0.5))
	set_present(true)
	_make_plan()
	_next()


func _make_plan() -> void:
	plan.clear()
	match kind:
		"shopper":
			var opts := ["shelf", "shelf", "shelf", "shelf", "shelf", "window", "fountain", "bench", "cafe", "cafe", "wc", "umkleide", "wander"]
			for i in randi_range(2, 5):
				plan.append(opts.pick_random())
			plan.append("kasse_if")
			plan.append("leave")
		"thief":
			# zuerst wie alle anderen bummeln, dann zugreifen
			plan.append(["window", "fountain", "cafe", "bench", "wander"].pick_random())
			for i in randi_range(2, 3):
				plan.append("shelf")
			if randf() < 0.6:
				plan.insert(1 + randi() % (plan.size() - 1), ["window", "fountain", "cafe", "wander", "shelf"].pick_random())
			plan.append("tags")
			plan.append("kasse_if")
			plan.append("leave")
		"detective":
			for i in 6:
				plan.append(["shelf", "shelf", "window", "wander", "bench", "fountain", "cafe"].pick_random())
		"security":
			plan = ["patrol", "patrol", "patrol", "post"]


func tick(delta: float, _minute: float) -> void:
	_t += delta
	mark_cd -= delta
	if state == "away":
		if not gone and away_t > 0.0:
			away_t -= delta
			if away_t <= 0.0:
				if kind == "thief":
					game.npc_new_look(self)
				arrive()
		return
	if _order_t > 0.0:
		_order_t -= delta
		if _order_t <= 0.0 and activity == "glace":
			_next()
	if activity == "petze":
		_petze_tick(delta)
	elif activity == "hunt" or activity == "chase":
		_chase_tick(delta)
	elif kind == "detective" and state != "away":
		_watch_tick(delta)

	var prev := position
	if state == "walk":
		_walk(delta)
	elif state == "at":
		_at_tick(delta)
	vel = (position - prev) / maxf(delta, 0.001)

	# Was gerade gemacht wird (Animation)
	action = 0
	if state == "at":
		match activity:
			"shelf":
				action = 1 if _sub == "steal" or _sub == "take" else 0
			"kasse":
				action = 1 if _sub == "scan" else 0
			"staff", "aufsicht":
				action = 1 if fmod(_t, 9.0) < 3.0 else 0
			"cafe":
				action = 4 if fmod(_t, 7.0) < 3.0 else 2
			"bench", "fountain":
				action = 7 if fmod(_t + _phase, 11.0) < 2.0 else 0
			"glace":
				action = 2 if fmod(_t, 5.0) < 3.0 else 5


func _at_tick(delta: float) -> void:
	if activity in ["staff", "aufsicht"]:
		return
	if activity == "kasse" and stich_t > 0.0:
		return   # Stichprobe: stehen bleiben, bis die Aufsicht fertig ist
	if _order_t > 0.0 and activity == "glace":
		return
	# am Regal ab und zu den Kopf drehen
	if activity == "shelf" and _sub == "browse" and spot >= 0:
		yaw = mall.spots[spot]["yaw"] + sin(_t * 0.9 + _phase) * 0.35
	if kind == "thief" and _sub == "steal" and game.ai_guard_sees(self):
		# ein Aufpasser schaut her: lieber aufhören
		_sub = "browse"
		_wait = randf_range(1.0, 3.0)
	_wait -= delta
	if _wait <= 0.0:
		_done()


## Der Aufenthalt an einem Ort ist vorbei: was passiert jetzt?
func _done() -> void:
	match activity:
		"shelf":
			if kind == "thief":
				if _sub == "browse":
					_thief_decide()
					return
				if _sub == "steal":
					game.npc_steal(self, item)
					steals += 1
					if steals >= 2 or game.bag_vol(self) >= 4:
						while not plan.is_empty() and plan[0] == "shelf":
							plan.pop_front()
				elif _sub == "take":
					basket.append(item)
			elif kind == "shopper" and _sub == "browse":
				if randf() < 0.55 and game.items_vol(basket) + game.mall.ITEMS[item]["vol"] <= 6:
					_sub = "take"
					_wait = 0.9
					return
			elif kind == "shopper" and _sub == "take":
				basket.append(item)
				if randf() < 0.25:
					_sub = "browse"
					_wait = randf_range(1.5, 4.0)
					return
		"kasse":
			if _sub == "scan":
				var mogel := kind == "thief" and randf() < 0.35
				game.npc_pay(self, mogel)
				_sub = "packen"
				_wait = 1.2
				return
		"cabin":
			if kind == "thief" and randf() < 0.85:
				game.npc_untag(self)
		"post":
			if kind == "security":
				_make_plan()
		"flee":
			if kind == "thief":
				game.npc_untag(self)
	_next()


## Langfinger am Regal: Schaut jemand? Dann nur anschauen oder offen in den Korb.
func _thief_decide() -> void:
	var info: Dictionary = mall.ITEMS[item]
	var fits: bool = int(info["vol"]) <= 3 and game.bag_vol(self) + int(info["vol"]) <= game.BAG_MAX
	var eyes: int = game.npc_witness_count(self)
	var guard_eyes: bool = game.ai_guard_sees(self) or game.human_guard_sees(position)
	var cam: bool = mall.camera_sees(position + Vector3.UP) >= 0
	var risk := float(eyes) * 0.35 + (1.5 if guard_eyes else 0.0) + (0.4 if cam else 0.0)
	if fits and risk <= _brave:
		_sub = "steal"
		_wait = game.steal_time(item)
		return
	if randf() < 0.35 and game.items_vol(basket) + int(info["vol"]) <= 6:
		_sub = "take"
		_wait = 0.9
		return
	_next()


func _next() -> void:
	_release()
	sitting = false
	_sub = ""
	speed_mul = 1.0
	_hurry = false
	if kind == "staff" or kind == "aufsicht":
		var sid0 := _claim(kind if kind == "staff" else "aufsicht")
		activity = kind
		_go_spot(sid0)
		return
	if plan.is_empty():
		if kind == "detective" or kind == "security":
			_make_plan()
		else:
			plan.append("leave")
	var step: String = plan.pop_front()
	if step == "leave" and not basket.is_empty() and kind != "detective":
		# nie mit unbezahltem Korb hinaus: zuerst an die Kasse
		plan.push_front("leave")
		step = "kasse_if"
	match step:
		"kasse_if":
			if basket.is_empty():
				_next()
				return
			step = "kasse"
		"tags":
			if not game.has_tag(self):
				_next()
				return
			step = "umkleide" if randf() < 0.5 else "wc"
	activity = step
	match step:
		"shelf":
			var sid := _claim_shelf()
			if sid < 0:
				_next()
				return
			item = mall.spots[sid]["item"]
			_sub = "browse"
			_go_spot(sid)
		"window", "fountain", "bench", "cafe", "kasse", "post":
			var sid2 := _claim(step)
			if sid2 < 0:
				if step == "kasse":
					plan.push_front("kasse_if")   # alle Kassen besetzt: kurz warten
				activity = "wander"
				_go(mall.hall_point())
			else:
				if step == "kasse":
					_sub = "scan"
				_go_spot(sid2)
		"wc", "umkleide":
			var sid3 := _claim_cabin("WC" if step == "wc" else "Mode")
			if sid3 < 0:
				activity = "wander"
				_go(mall.hall_point())
			else:
				activity = "cabin"
				_go_spot(sid3)
		"wander", "patrol":
			_go(mall.hall_point() if step == "wander" or randf() < 0.5 else _shop_point())
		"leave":
			var park: Vector3 = mall.spots[mall.by_kind["park"].pick_random()]["pos"]
			_go(park + Vector3(randf_range(-1.0, 1.0), 0, randf_range(-0.6, 0.6)))
	_hurry = kind == "shopper" and step != "leave" and randf() < 0.1


## Ein Ort mitten in einem Laden (für die Runde von Herrn Brunner)
func _shop_point() -> Vector3:
	var ids: Array = mall.by_kind["shelf"]
	return mall.spots[ids.pick_random()]["pos"]


func _claim(k: String) -> int:
	return game.claim(k, self)


func _claim_shelf() -> int:
	var ids: Array = mall.by_kind["shelf"].duplicate()
	ids.shuffle()
	if kind == "thief" and randf() < 0.45:
		# lieber etwas Wertvolles
		ids.sort_custom(func(a, b): return mall.ITEMS[mall.spots[a]["item"]]["value"] > mall.ITEMS[mall.spots[b]["item"]]["value"])
		ids = ids.slice(0, 18)
		ids.shuffle()
	for sid in ids:
		if mall.spots[sid]["occupant"] == null and not game.spot_has_player(sid):
			mall.spots[sid]["occupant"] = self
			return sid
	return -1


func _claim_cabin(room: String) -> int:
	for sid in mall.by_kind["cabin"]:
		var s: Dictionary = mall.spots[sid]
		if s["room"] == room and s["occupant"] == null and not game.spot_has_player(sid):
			s["occupant"] = self
			return sid
	return -1


func _go_spot(sid: int) -> void:
	spot = sid
	if sid < 0:
		_go(mall.hall_point())
		return
	_go(mall.spots[sid]["pos"])


func _release() -> void:
	if spot >= 0:
		game.release(spot, self)
	spot = -1


# ---------- Ereignisse von aussen ----------

## Durchsage «Gratis-Glace beim Brunnen!»: alle hin (Langfinger nur manchmal)
func glace(secs: float) -> void:
	if state == "away" or gone or not is_customer() or kind == "detective":
		return
	if activity in ["petze", "leave", "flee", "hunt", "chase"] or stich_t > 0.0 or alarm_t > 0.0:
		return
	if kind == "thief" and randf() < 0.5:
		return
	if activity != "glace":
		plan.push_front(activity if activity in ["shelf", "window", "cafe", "bench", "wander"] else "wander")
	_release()
	sitting = false
	_sub = ""
	activity = "glace"
	_order_t = secs
	var a := randf() * TAU
	_go(mall.FOUNTAIN + Vector3(cos(a), 0, sin(a)) * randf_range(2.4, 3.6))
	speed_mul = 1.3


## Hat gesehen, wie jemand etwas einsteckt: läuft zum nächsten Aufpasser und beschreibt den Täter
func tattle(info: Dictionary) -> void:
	if state == "away" or gone or activity == "petze" or kind != "shopper" and kind != "staff":
		return
	_release()
	tip = info
	activity = "petze"
	sitting = false
	_sub = ""
	_hurry = false
	speed_mul = 1.45
	_tip_t = 0.0
	_repath_t = 1.0
	_go(game.guard_pos_near(position))
	_pause = 0.7


## Kassenaufsicht: zur Stichprobe hinüber
func go_check(p: Vector3) -> void:
	if kind != "aufsicht" or state == "away":
		return
	_release()
	activity = "stich"
	_sub = ""
	_go(p)


func calm() -> void:
	tip = null
	speed_mul = 1.0
	activity = ""
	_next()


func hold_still() -> void:
	_still_t = 0.25


func _petze_tick(delta: float) -> void:
	_tip_t += delta
	var gp: Vector3 = game.guard_pos_near(position)
	if _tip_t > 40.0 or gp.x > 9000.0:
		calm()
		return
	game._mark_npc(self, "!", Look.RED)
	if _still_t > 0.0:
		return
	if Vector2(position.x - gp.x, position.z - gp.z).length() < 2.2 and _clear(global_position + Vector3(0, 1.3, 0), gp + Vector3.UP):
		game.deliver_tip(self)
		return
	_repath_t -= delta
	if _repath_t <= 0.0:
		_repath_t = 1.0
		_go(gp)


## Zu Unrecht kontrolliert: verärgert nach Hause, kommt heute nicht wieder
func wronged() -> void:
	_release()
	tip = null
	gone = true
	plan = []
	basket.clear()
	activity = "leave"
	sitting = false
	_sub = ""
	speed_mul = 1.2
	_order_t = 0.0
	stich_t = 0.0
	var park: Vector3 = mall.spots[mall.by_kind["park"].pick_random()]["pos"]
	_go(park)
	_pause = 1.5


## Langfinger erwischt: Hausverbot, kommt nach einer Weile mit neuem Aussehen wieder
func busted() -> void:
	_release()
	basket.clear()
	bag.clear()
	receipt = 0
	alarm_t = 0.0
	stich_t = 0.0
	plan = []
	activity = ""
	state = "away"
	sitting = false
	set_present(false)
	away_t = randf_range(14.0, 22.0)


## Alarm am Ausgang: weg hier, in eine Kabine, Etiketten ab
func flee() -> void:
	if kind != "thief":
		return
	_release()
	plan = ["leave"]
	activity = "flee"
	sitting = false
	_sub = ""
	speed_mul = 1.9
	var sid := _claim_cabin("WC" if randf() < 0.5 else "Mode")
	if sid >= 0:
		_go_spot(sid)
	else:
		_go(mall.hall_point())
	_wait = randf_range(3.0, 5.0)


# ---------- Aufpasser (Computer): Herr Brunner und der Detektiv ----------

## Einem Tipp nachgehen: zuerst zum Tatort, dann die beschriebene Figur suchen
func hunt(info: Dictionary) -> void:
	if state == "away" or Net.no_fire or activity == "chase":
		return
	_release()
	sitting = false
	_hunt = info
	activity = "hunt"
	speed_mul = 1.5
	_chase_t = 0.0
	_go(info["pos"])


## Direkt auf eine Figur los (gesehen beim Klauen oder Alarm)
func chase(n, q, fast := false) -> void:
	if state == "away" or Net.no_fire:
		return
	if activity == "chase" and (_prey_npc != null or _prey_player != null) and not fast:
		return
	_release()
	sitting = false
	_prey_npc = n
	_prey_player = q
	activity = "chase"
	speed_mul = 2.1 if fast else 1.6
	_chase_t = 0.0
	_near_t = 0.0
	_lost_t = 0.0
	_repath_t = 0.0
	_pause = 0.0


func _give_up() -> void:
	_hunt = null
	_prey_npc = null
	_prey_player = null
	activity = ""
	speed_mul = 1.0
	_next()


func _pick_suspect() -> void:
	var best_s := -1.0
	_prey_npc = null
	_prey_player = null
	for n in game.npcs:
		if n == self or not n.present or n.gone or not n.is_customer() or n.team == "guard":
			continue
		if game.same_look(n.get_meta("look"), _hunt["color"], _hunt["acc"], _hunt["acc_color"]) and notices(n.position + Vector3.UP, 15.0):
			var s := randf() + (0.5 if mall.room_at(n.position) == _hunt["room"] else 0.0)
			if s > best_s:
				best_s = s
				_prey_npc = n
	for q in game.players.values():
		if not q.in_day or q.role != "thief" or q.down_t > 0.0:
			continue
		if game.same_look([q.color, q.acc, q.acc_color], _hunt["color"], _hunt["acc"], _hunt["acc_color"]) and notices(q.pos + Vector3.UP, 15.0):
			var s2 := randf() + (0.5 if mall.room_at(q.pos) == _hunt["room"] else 0.0) + (0.5 if q.sprinting else 0.0)
			if s2 > best_s:
				best_s = s2
				_prey_npc = null
				_prey_player = q
	if _prey_npc == null and _prey_player == null:
		_give_up()
	else:
		activity = "chase"
		_chase_t = 0.0
		_near_t = 0.0
		_lost_t = 0.0
		_repath_t = 0.0


func _chase_tick(delta: float) -> void:
	game._mark_npc(self, "!", Look.RED)
	_chase_t += delta
	if activity == "hunt":
		if _chase_t > 25.0:
			_give_up()
		return
	var alive := false
	var tp := Vector3.ZERO
	var alarm := false
	if _prey_player != null:
		alive = _prey_player.in_day and _prey_player.down_t <= 0.0
		tp = _prey_player.pos
		alarm = _prey_player.alarm_t > 0.0
	elif _prey_npc != null:
		alive = _prey_npc.present and not _prey_npc.gone
		tp = _prey_npc.position
		alarm = _prey_npc.alarm_t > 0.0
	if not alive or _chase_t > 22.0:
		_give_up()
		return
	var d := Vector2(position.x - tp.x, position.z - tp.z).length()
	_lost_t = 0.0 if d < 6.0 or alarm or notices(tp + Vector3.UP, 15.0) else _lost_t + delta
	if _lost_t > 4.0:
		_give_up()
		return
	if d < 1.7:
		_near_t += delta
		_still_t = 0.2
		yaw = lerp_angle(yaw, atan2(-(tp.x - position.x), -(tp.z - position.z)), 0.2)
		if _near_t >= game.CHECK_HOLD:
			var n = _prey_npc
			var q = _prey_player
			_give_up()
			game.check_figure(n, q, {}, "", npc_name)
	else:
		_near_t = maxf(0.0, _near_t - delta)
		_repath_t -= delta
		if _repath_t <= 0.0:
			_repath_t = 0.4
			_go(tp)


## Der Detektiv schaut sich unauffällig um: Wer hat eine volle Tasche, aber nichts bezahlt?
func _watch_tick(delta: float) -> void:
	_suspect_t -= delta
	if _suspect_t > 0.0 or activity in ["hunt", "chase", "petze"]:
		return
	_suspect_t = 3.0
	var best = null
	var best_q = null
	var bs := 0.0
	for n in game.npcs:
		if n == self or not n.present or not n.is_customer() or n.gone:
			continue
		var s: float = game.suspicion(n)
		if s > bs and sees(n.position + Vector3.UP, 9.0):
			bs = s
			best = n
			best_q = null
	for q in game.players.values():
		if not q.in_day or q.role != "thief" or q.down_t > 0.0:
			continue
		var s2: float = game.suspicion(q)
		if s2 > bs and sees(q.pos + Vector3.UP, 9.0):
			bs = s2
			best = null
			best_q = q
	if bs >= 3.5 and randf() < 0.06 * (bs - 2.5):
		chase(best, best_q)


# ---------- Laufen ----------

func _go(dest: Vector3) -> void:
	var raw: PackedVector3Array = mall.path_to(position, _via if _via != Vector3.INF else dest)
	_via = Vector3.INF
	raw.append(dest)
	_path = _humanize(raw)
	_path_i = 0
	_leg_i = -1
	_pause = 0.0
	state = "walk"


## Ecken abkürzen, wo der direkte Weg frei ist, und nicht alle exakt auf derselben Linie
func _humanize(raw: PackedVector3Array) -> PackedVector3Array:
	var n := raw.size()
	var last := n - 3
	if last < 2:
		return raw
	var out := PackedVector3Array([raw[0], raw[1]])
	var i := 1
	while i < last:
		var j := mini(last, i + 6)
		while j > i + 1 and not mall.segment_free(raw[i], raw[j]):
			j -= 1
		i = j
		var p := raw[i]
		if i < last:
			p += Vector3(randf_range(-0.2, 0.2), 0, randf_range(-0.2, 0.2))
		out.append(p)
	out.append(raw[n - 2])
	out.append(raw[n - 1])
	return out


func _walk(delta: float) -> void:
	if _still_t > 0.0:
		_still_t -= delta
		_walk_vel = Vector3.ZERO
		return
	if _pause > 0.0:
		_pause -= delta
		yaw += sin(_t * 2.6) * 1.1 * delta
		_walk_vel = Vector3.ZERO
		return
	if _path_i >= _path.size():
		_arrive()
		return
	var target: Vector3 = _path[_path_i]
	if _leg_i != _path_i:
		_leg_i = _path_i
		_leg_t = 0.0
	_leg_t += delta
	if _leg_t > 12.0:
		position = Vector3(target.x, 0, target.z)
		_walk_vel = Vector3.ZERO
	var to := target - position
	to.y = 0.0
	var dist := to.length()
	var speed := SPEED * speed_mul * _pace * (1.8 if _hurry else 1.0)
	# Türen zu (Alarm): draussen bzw. drinnen warten
	if mall.doors_closed and absf(position.z - 14.25) < 0.9 and (target.z - 14.25) * (position.z - 14.25) < 0.0:
		_walk_vel = Vector3.ZERO
		return
	if _path_i >= _path.size() - 2:
		var step := minf(speed, 3.0) * delta
		if dist <= step:
			position = Vector3(target.x, 0, target.z)
			_path_i += 1
			if _path_i >= _path.size():
				_walk_vel = Vector3.ZERO
				_arrive()
			return
		_walk_vel = to / dist * (step / delta)
		position += to / dist * step
	else:
		if dist < 0.6:
			_path_i += 1
			return
		var busy: bool = _hurry or activity in ["petze", "hunt", "chase", "flee", "glace"]
		if not busy and randf() < delta * 0.02:
			_pause = randf_range(0.6, 2.2)
			return
		var dir := to / dist
		if dist > 1.5:
			dir = dir.rotated(Vector3.UP, 0.22 * sin(_t * 1.7 + _phase) + 0.1 * sin(_t * 3.9 + _phase * 2.0))
		var pace := speed * (0.88 + 0.16 * sin(_t * 0.8 + _phase))
		_walk_vel = _walk_vel.lerp(dir * pace, 1.0 - exp(-7.0 * delta))
		position += _walk_vel * delta
		if not busy and randf() < delta * 0.006:
			game.npc_hop(self)
	if _walk_vel.length() > 0.2:
		yaw = lerp_angle(yaw, atan2(-_walk_vel.x, -_walk_vel.z), 1.0 - exp(-9.0 * delta))


func _arrive() -> void:
	_walk_vel = Vector3.ZERO
	if activity in ["petze", "chase"]:
		return
	if activity == "hunt":
		_pick_suspect()
		return
	state = "at"
	match activity:
		"leave":
			if gone or kind == "detective":
				state = "away"
				set_present(false)
				return
			game.npc_left(self)
			state = "away"
			set_present(false)
			away_t = randf_range(6.0, 25.0)
			return
		"wander", "patrol":
			_wait = randf_range(2.0, 6.0) if activity == "wander" else randf_range(1.0, 3.0)
			return
		"glace":
			yaw = mall.yaw_to(position, mall.FOUNTAIN)
			_wait = 999.0
			return
		"flee":
			return
		"stich":
			_wait = 4.5
			return
	if spot >= 0:
		var s: Dictionary = mall.spots[spot]
		yaw = s["yaw"]
		position = s["pos"]
		sitting = s["seat"] and not game.spot_has_player(spot)
	match activity:
		"shelf":
			_wait = randf_range(2.0, 6.0) if kind != "thief" else randf_range(1.2, 3.0)
		"kasse":
			_wait = randf_range(2.5, 4.5)
		"cafe":
			_wait = randf_range(12.0, 30.0)
		"bench":
			_wait = randf_range(8.0, 20.0)
		"fountain", "window":
			_wait = randf_range(3.0, 9.0)
		"cabin":
			_wait = randf_range(4.0, 9.0)
		"post":
			_wait = randf_range(15.0, 35.0)
		_:
			_wait = randf_range(2.0, 5.0)


func at_spot() -> bool:
	return state == "at" and spot >= 0


func in_cabin() -> bool:
	return state == "at" and spot >= 0 and mall.spots[spot]["kind"] == "cabin"


## Sieht diese Figur den Punkt p? (Blickrichtung, Reichweite, keine Wand und kein Regal dazwischen)
func sees(p: Vector3, max_d: float) -> bool:
	if state == "away" or in_cabin():
		return false
	var eye := global_position + Vector3(0, 1.1 if sitting else 1.4, 0)
	var to := p - eye
	var flat := Vector2(to.x, to.z)
	if flat.length() > max_d:
		return false
	var fwd := Vector2(-sin(yaw), -cos(yaw))
	if flat.length() > 1.3 and flat.normalized().dot(fwd) < 0.25:
		return false
	return _clear(eye, p)


func notices(p: Vector3, max_d: float) -> bool:
	if state == "away":
		return false
	var eye := global_position + Vector3(0, 1.4, 0)
	if eye.distance_to(p) > max_d:
		return false
	return _clear(eye, p)


func _clear(a: Vector3, b: Vector3) -> bool:
	var q := PhysicsRayQueryParameters3D.create(a, b, 1)
	return get_world_3d().direct_space_state.intersect_ray(q).is_empty()
