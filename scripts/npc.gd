extends "res://scripts/actor.gd"
## Ein Kollege mit eigenem Kopf (läuft nur auf dem Server bzw. beim Alleinspielen):
## folgt seinem Tagesplan, läuft auf dem Wegnetz des Büros, sitzt am Platz, trinkt Kaffee,
## geht aufs WC … und schaut, ob jemand Mist baut.

const SPEED := 2.6

var idx := 0
var npc_name := ""
var is_boss := false
var office
var game
var schedule: Array = []     # [{start (Minute), kind}]
var desk_spot := -1
var spot := -1
var activity := ""
var state := "away"          # away (nicht da), walk, at
var speed_mul := 1.0
var mark_cd := 0.0

var _sched_i := -1
var _path: PackedVector3Array
var _path_i := 0
var _patrol_left := 0
var _t := 0.0
var _pace := 1.0             # jeder geht etwas anders schnell
var _hurry := false          # hat es eilig: joggt diese Strecke
var _pause := 0.0            # bleibt kurz stehen und schaut sich um
var _walk_vel := Vector3.ZERO
var _leg_t := 0.0            # wie lange schon zum selben Wegpunkt unterwegs (Schutz gegen Hängenbleiben)
var _leg_i := -1
var _phase := 0.0            # jeder schlingert und trödelt in seinem eigenen Takt
var _lingered := false       # hat vor dem Hinsetzen schon kurz gezögert
var _fidget := 0.0           # steht am Platz kurz auf
var _detour := Vector3.INF   # eigentliches Ziel, wenn zuerst ein Umweg gemacht wird
var _via := Vector3.INF      # Wegpunkt, über den ein freies Ziel erreicht wird
var gone := false            # vom Chef zu Unrecht gefeuert: geht heim und kommt nicht wieder
var tip = null               # Petze: hat einen Streich gesehen und läuft zum Chef (Beschreibung des Täters)
var _tip_t := 0.0
var _repath_t := 0.0
var _still_t := 0.0          # wird gerade in ein Gespräch verwickelt: bleibt stehen
var _order_t := 0.0          # Kontrolle: bleibt so lange am Platz
var _direct := false         # ohne Umweg ans Ziel
# Nur der Chef (wenn ihn der Computer spielt): geht Tipps nach und feuert
var _hunt = null             # Tipp, dem er gerade nachgeht
var _prey_npc = null
var _prey_player = null
var _chase_t := 0.0
var _near_t := 0.0
var _lost_t := 0.0


func setup(n: String, color: Color, acc: Array, acc_color: Color, boss := false) -> void:
	npc_name = n
	is_boss = boss
	puppet = false
	_t = randf() * 20.0
	_pace = randf_range(0.88, 1.12)
	_phase = randf() * TAU
	setup_look(color, acc, acc_color, boss)
	set_present(false)


## Ist schon da, wenn der Tag beginnt: sitzt bereits am eigenen Pult
func start_at_desk() -> void:
	if desk_spot < 0 or schedule.is_empty():
		return
	var s: Dictionary = office.spots[desk_spot]
	spot = desk_spot
	activity = schedule[0]["kind"]
	state = "at"
	_sched_i = 0
	position = s["pos"]
	yaw = s["yaw"]
	sitting = s["seat"]
	set_present(true)


func tick(delta: float, minute: float) -> void:
	_t += delta
	mark_cd -= delta
	if gone and state == "away":
		return
	# Welcher Eintrag im Tagesplan gilt gerade?
	var i := -1
	for k in schedule.size():
		if minute >= schedule[k]["start"]:
			i = k
		else:
			break
	if _order_t > 0.0:
		_order_t -= delta
		if _order_t <= 0.0:
			_sched_i = i if i >= 0 and schedule[i]["kind"] == activity else -1
	var special: bool = activity == "petze" or activity == "hunt" or activity == "chase"
	if is_boss and not special:
		if game.boss_angry > 0.0 and activity != "angry" and state != "away":
			_begin("angry")
		elif game.boss_angry <= 0.0 and activity == "angry":
			_sched_i = -1
			activity = ""
			speed_mul = 1.0
	if i != _sched_i and activity != "angry" and not special and _order_t <= 0.0 and not gone:
		_sched_i = i
		if i >= 0:
			_begin(schedule[i]["kind"])
	if activity == "petze":
		_petze_tick(delta)
	elif is_boss and special:
		_boss_tick(delta)

	var prev := position
	if state == "walk":
		_walk(delta)
	vel = (position - prev) / maxf(delta, 0.001)

	# Am Platz zwischendurch kurz aufstehen (strecken, umschauen) und wieder hinsetzen
	if state == "at" and spot >= 0 and not is_boss:
		if _fidget > 0.0:
			_fidget -= delta
			yaw = office.spots[spot]["yaw"] + sin(_t * 1.3) * 0.7
			if _fidget <= 0.0:
				yaw = office.spots[spot]["yaw"]
				sitting = office.spots[spot]["seat"] and not game.spot_has_player(spot)
		elif sitting and activity == "desk" and _order_t <= 0.0 and randf() < delta / 70.0:
			sitting = false
			_fidget = randf_range(2.0, 6.0)

	# Was gerade gemacht wird
	action = 0
	if state == "at" and _fidget <= 0.0:
		match activity:
			"desk", "boss_chair", "reception":
				action = 1 if fmod(_t, 7.0) < 5.0 else 0
			"coffee":
				action = 4 if fmod(_t, 4.0) < 2.5 else 0
			"snack":
				action = 2
			"copy":
				action = 1
			"chat":
				action = 7 if fmod(_t, 6.0) < 3.0 else (5 if fmod(_t, 13.0) < 1.0 else 0)
			"meetA", "meetB":
				action = 7 if fmod(_t, 17.0) < 2.5 else 0


# ---------- Petzen ----------

## Hat einen Streich gesehen: rennt zum Chef und beschreibt den Täter
func tattle(info: Dictionary) -> void:
	if state == "away" or gone or activity == "petze":
		return
	_release()
	tip = info
	activity = "petze"
	sitting = false
	_fidget = 0.0
	_detour = Vector3.INF
	_order_t = 0.0
	_hurry = false
	speed_mul = 1.45
	_tip_t = 0.0
	_repath_t = 1.0
	_go(game.boss_pos())
	_pause = 0.7   # kurz stutzen, dann los


## Hat es vergessen oder erledigt: zurück zum Tagesplan
func calm() -> void:
	tip = null
	speed_mul = 1.0
	activity = ""
	_sched_i = -1


## Wird gerade in ein Gespräch verwickelt
func hold_still() -> void:
	_still_t = 0.25


func _petze_tick(delta: float) -> void:
	_tip_t += delta
	var bp: Vector3 = game.boss_pos()
	if _tip_t > 45.0 or bp.x > 9000.0:
		calm()
		return
	game._mark_npc(self, "!", Look.RED)
	if _still_t > 0.0:
		return
	if Vector2(position.x - bp.x, position.z - bp.z).length() < 2.2 and _clear(global_position + Vector3(0, 1.3, 0), bp + Vector3.UP):
		game.deliver_tip(self)
		return
	_repath_t -= delta
	if _repath_t <= 0.0:
		_repath_t = 1.0
		_go(bp)


## Der Chef hat (zu Unrecht) diesen Kollegen gefeuert: Er geht heim und kommt heute nicht wieder
func fired_wrongly() -> void:
	_release()
	tip = null
	gone = true
	activity = "home"
	sitting = false
	speed_mul = 1.0
	_order_t = 0.0
	_fidget = 0.0
	_detour = Vector3.INF
	_go(office.spots[office.by_kind["lift"][0]]["pos"])
	_pause = 1.2


## Kontrolle des Chefs: sofort an den eigenen Platz und dort bleiben
func order_to_desk(secs: float) -> void:
	if state == "away" or gone or is_boss or desk_spot < 0 or activity == "petze":
		return
	_order_t = secs
	if activity == "desk" and (state == "at" or spot == desk_spot):
		return
	_direct = true
	_begin("desk")
	_direct = false
	_hurry = false
	speed_mul = 1.35


# ---------- Der Chef als Computer ----------

## Geht einem Tipp nach: zuerst zum Tatort, dann sucht er die beschriebene Figur
func hunt(info: Dictionary) -> void:
	if not is_boss or state == "away" or Net.no_fire or activity == "chase":
		return
	_release()
	sitting = false
	_hunt = info
	print("[Chef] geht einem Tipp nach (%s)" % info["room"])
	activity = "hunt"
	speed_mul = 1.4
	_chase_t = 0.0
	_go(info["pos"])


## Hat einen Spieler beim Streich gesehen: geht direkt auf ihn los
func chase_player(q: Dictionary) -> void:
	if not is_boss or state == "away" or Net.no_fire or activity == "chase":
		return
	_release()
	sitting = false
	_prey_player = q
	_prey_npc = null
	print("[Chef] hat %s beim Streich gesehen" % q.nm)
	_start_chase()


func _start_chase() -> void:
	activity = "chase"
	speed_mul = 1.5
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
	_sched_i = -1


## Am Tatort: Wer passt auf die Beschreibung? Der echte Kollege oder sein Doppelgänger?
func _pick_suspect() -> void:
	var best_s := -1.0
	_prey_npc = null
	_prey_player = null
	for n in game.npcs:
		if n == self or not n.present or n.gone:
			continue
		if game.same_look(n.get_meta("look"), _hunt["color"], _hunt["acc"], _hunt["acc_color"]) and notices(n.position + Vector3.UP, 14.0):
			var s := randf() + (0.5 if office.room_at(n.position) == _hunt["room"] else 0.0)
			if s > best_s:
				best_s = s
				_prey_npc = n
				_prey_player = null
	for q in game.players.values():
		if not q.in_day or q.role != "team" or q.down_t > 0.0:
			continue
		if game.same_look([q.color, q.acc, q.acc_color], _hunt["color"], _hunt["acc"], _hunt["acc_color"]) and notices(q.pos + Vector3.UP, 14.0):
			var s2 := randf() + (0.5 if office.room_at(q.pos) == _hunt["room"] else 0.0) + (0.5 if q.sprinting else 0.0)
			if s2 > best_s:
				best_s = s2
				_prey_npc = null
				_prey_player = q
	if _prey_npc == null and _prey_player == null:
		print("[Chef] findet am Tatort niemanden, der passt")
		_give_up()
	else:
		print("[Chef] verdächtigt %s" % (_prey_player.nm if _prey_player != null else _prey_npc.npc_name + " (echter Kollege)"))
		_start_chase()


func _boss_tick(delta: float) -> void:
	game._mark_npc(self, "!", Look.RED)
	_chase_t += delta
	if activity == "hunt":
		if _chase_t > 25.0:
			_give_up()
		return   # weiter geht es bei der Ankunft am Tatort (_arrive)
	var alive := false
	var tp := Vector3.ZERO
	if _prey_player != null:
		alive = _prey_player.in_day and _prey_player.down_t <= 0.0
		tp = _prey_player.pos
	elif _prey_npc != null:
		alive = _prey_npc.present and not _prey_npc.gone
		tp = _prey_npc.position
	if not alive or _chase_t > 20.0:
		_give_up()
		return
	var d := Vector2(position.x - tp.x, position.z - tp.z).length()
	# aus den Augen verloren? (nah dran zählt nicht: Möbel verdecken oft nur kurz die Sicht)
	_lost_t = 0.0 if d < 6.0 or notices(tp + Vector3.UP, 14.0) else _lost_t + delta
	if _lost_t > 3.5:
		_give_up()
		return
	if d < 1.8:
		_near_t += delta
		_still_t = 0.2
		yaw = lerp_angle(yaw, atan2(-(tp.x - position.x), -(tp.z - position.z)), 0.2)
		if _near_t >= game.FIRE_HOLD:
			var n = _prey_npc
			var q = _prey_player
			_give_up()
			game.fire_figure(n, q)
	else:
		_near_t = maxf(0.0, _near_t - delta)
		_repath_t -= delta
		if _repath_t <= 0.0:
			_repath_t = 0.4
			_go(tp)


func _begin(kind: String) -> void:
	var was_sitting := sitting
	var arriving := state == "away"
	_release()
	activity = kind
	sitting = false
	speed_mul = 1.0
	_fidget = 0.0
	_detour = Vector3.INF
	if state == "away":
		if kind == "home":
			return
		position = office.spots[office.by_kind["lift"][randi() % 2]]["pos"]
		set_present(true)
	var dest: Vector3
	match kind:
		"home":
			dest = office.spots[office.by_kind["lift"][0]]["pos"]
		"patrol", "angry":
			_patrol_left = 5 if kind == "patrol" else 999
			speed_mul = 1.5 if kind == "angry" else 1.0
			dest = _patrol_point()
		"wander":
			# freie Pause: an ein paar beliebige Orte schlendern und dort herumstehen
			_patrol_left = randi_range(2, 4)
			dest = _hangout()
		_:
			var sid: int = game.claim(kind, self)
			if sid < 0:
				sid = game.claim("chat", self)
			if sid < 0:
				activity = "wander"
				dest = _patrol_point()
			else:
				spot = sid
				dest = office.spots[sid]["pos"]
	_hurry = not is_boss and kind != "home" and randf() < 0.14
	# Manchmal zuerst ein Umweg: irgendwo hingehen, kurz herumstehen, erst dann zum Ziel
	if not is_boss and not arriving and not _hurry and not _direct and kind not in ["home", "angry", "patrol", "wander", "meetA", "meetB"] and randf() < 0.3:
		_detour = dest
		dest = _hangout()
	_go(dest)
	if was_sitting:
		_pause = randf_range(0.3, 1.6)   # erst aufstehen, dann losgehen


func _go(dest: Vector3) -> void:
	var raw: PackedVector3Array = office.path_to(position, _via if _via != Vector3.INF else dest)
	_via = Vector3.INF
	raw.append(dest)
	_lingered = false
	_path = _humanize(raw)
	_path_i = 0
	_leg_i = -1
	_pause = 0.0
	state = "walk"


## Macht aus dem eckigen Weg über das Wegnetz einen, wie ihn ein Mensch gehen würde:
## Ecken abkürzen, wo der direkte Weg frei ist, und nicht jeder exakt auf derselben Linie.
func _humanize(raw: PackedVector3Array) -> PackedVector3Array:
	var n := raw.size()
	var last := n - 3          # die letzten zwei Punkte sind das Ziel selbst: genau ansteuern
	if last < 2:
		return raw
	var out := PackedVector3Array([raw[0], raw[1]])
	var i := 1
	while i < last:
		var j := mini(last, i + 5)
		while j > i + 1 and not _walkable(raw[i], raw[j]):
			j -= 1
		i = j
		var p := raw[i]
		if i < last:
			p += Vector3(randf_range(-0.25, 0.25), 0, randf_range(-0.25, 0.25))
		out.append(p)
	out.append(raw[n - 2])
	out.append(raw[n - 1])
	return out


## Ist der gerade Weg von a nach b frei (auch links und rechts genug Platz)?
func _walkable(a: Vector3, b: Vector3) -> bool:
	var d := b - a
	d.y = 0.0
	if d.length() < 0.1:
		return true
	var side := Vector3(-d.z, 0, d.x).normalized() * 0.45
	var space := get_world_3d().direct_space_state
	var up := Vector3(0, 0.4, 0)
	for o in [Vector3.ZERO, side, -side]:
		var q := PhysicsRayQueryParameters3D.create(a + o + up, b + o + up, 1 | 16 | 32)
		if not space.intersect_ray(q).is_empty():
			return false
	return true


## Ein beliebiger freier Ort im Grossraumbüro, etwas neben den üblichen Wegen
func _hangout() -> Vector3:
	for k in 6:
		var p: Vector3 = office.astar.get_point_position(office.patrol_points.pick_random())
		var q := p + Vector3(randf_range(-1.2, 1.2), 0, randf_range(-1.0, 1.0))
		if _walkable(p, q):
			_via = p
			return q
	return _patrol_point()


func _patrol_point() -> Vector3:
	return office.astar.get_point_position(office.patrol_points.pick_random())


func _release() -> void:
	if spot >= 0:
		game.release(spot, self)
	spot = -1


func _walk(delta: float) -> void:
	if _still_t > 0.0:
		_still_t -= delta
		_walk_vel = Vector3.ZERO
		return
	if _pause > 0.0:
		# kurz stehen bleiben und sich umsehen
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
		print("[Hinweis] %s hing fest bei %s, Ziel %s (%s)" % [npc_name, position, target, activity])
		position = Vector3(target.x, 0, target.z)
		_walk_vel = Vector3.ZERO
	var to := target - position
	to.y = 0.0
	var dist := to.length()
	var speed := SPEED * speed_mul * _pace * (2.0 if _hurry else 1.0)
	if _path_i >= _path.size() - 2:
		# die letzten Schritte zum Ziel: genau hingehen. Vor dem Stuhl oft kurz stehen bleiben.
		if not _lingered and dist < 0.8 and dist > 0.3 and _detour == Vector3.INF and spot >= 0 and office.spots[spot]["seat"]:
			_lingered = true
			if randf() < 0.75:
				_pause = randf_range(0.3, 2.4)
				return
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
		# unterwegs: weich in Richtung des nächsten Punkts lenken, das gibt Bögen statt Ecken
		if dist < 0.6:
			_path_i += 1
			return
		var busy: bool = _hurry or _order_t > 0.0 or activity in ["angry", "petze", "hunt", "chase", "home"]
		if not busy and randf() < delta * 0.02:
			_pause = randf_range(0.6, 2.5)   # einfach mal stehen bleiben
			return
		var dir := to / dist
		if dist > 1.5:
			dir = dir.rotated(Vector3.UP, 0.26 * sin(_t * 1.7 + _phase) + 0.12 * sin(_t * 3.9 + _phase * 2.0))   # leicht schlingern
		var pace := speed * (0.88 + 0.16 * sin(_t * 0.8 + _phase))
		_walk_vel = _walk_vel.lerp(dir * pace, 1.0 - exp(-7.0 * delta))
		position += _walk_vel * delta
		if not busy and randf() < delta * 0.009:
			game.npc_hop(self)   # ab und zu ein kleiner Hüpfer, wie echte Spieler
	if _walk_vel.length() > 0.2:
		yaw = lerp_angle(yaw, atan2(-_walk_vel.x, -_walk_vel.z), 1.0 - exp(-9.0 * delta))


func _arrive() -> void:
	if _detour != Vector3.INF:
		# Umweg erreicht: kurz herumstehen, dann zum eigentlichen Ziel
		var d := _detour
		_detour = Vector3.INF
		_go(d)
		_pause = randf_range(2.0, 7.0)
		return
	if activity == "petze" or activity == "chase":
		_walk_vel = Vector3.ZERO
		return   # der Chef ist weitergegangen: gleich wird der Weg neu gesucht
	if activity == "hunt":
		_walk_vel = Vector3.ZERO
		_pick_suspect()
		return
	state = "at"
	match activity:
		"home":
			state = "away"
			set_present(false)
			return
		"patrol", "angry", "wander":
			_patrol_left -= 1
			if _patrol_left > 0:
				_go(_hangout() if activity == "wander" else _patrol_point())
				if activity == "wander":
					_pause = randf_range(2.0, 8.0)
				elif activity == "patrol":
					_pause = randf_range(0.5, 3.0)
			return
	if spot >= 0:
		var s: Dictionary = office.spots[spot]
		yaw = s["yaw"]
		position = s["pos"]
		sitting = s["seat"] and not game.spot_has_player(spot)
		game.on_arrive(self, spot)


func at_spot() -> bool:
	return state == "at" and spot >= 0


## Sieht dieser Kollege den Punkt p? (Blickrichtung, Reichweite, keine Wand dazwischen)
func sees(p: Vector3, max_d: float) -> bool:
	if state == "away" or activity == "wc":
		return false
	var eye := global_position + Vector3(0, 1.1 if sitting else 1.35, 0)
	var to := p - eye
	var flat := Vector2(to.x, to.z)
	if flat.length() > max_d:
		return false
	var fwd := Vector2(-sin(yaw), -cos(yaw))
	if flat.length() > 1.3 and flat.normalized().dot(fwd) < 0.3:
		return false
	return _clear(eye, p)


## Hört/bemerkt dieser Kollege etwas bei p? (ohne Blickrichtung)
func notices(p: Vector3, max_d: float) -> bool:
	if state == "away":
		return false
	var eye := global_position + Vector3(0, 1.3, 0)
	if eye.distance_to(p) > max_d:
		return false
	return _clear(eye, p)


func _clear(a: Vector3, b: Vector3) -> bool:
	var q := PhysicsRayQueryParameters3D.create(a, b, 1)
	return get_world_3d().direct_space_state.intersect_ray(q).is_empty()
