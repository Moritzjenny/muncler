extends Node3D
## Ein NPC-Angestellter. Folgt seinem Tagesplan, läuft auf dem Wegnetz des Büros,
## sitzt am Platz, trinkt Kaffee, geht aufs WC … und schaut, ob jemand Mist baut.

const SPEED := 2.6

var npc_name := ""
var is_boss := false
var blob: Blob
var office
var game
var schedule: Array = []     # [{start (Minute), kind}]
var desk_spot := -1
var spot := -1
var activity := ""
var state := "away"          # away (nicht da), walk, at
var yaw := 0.0
var vel := Vector3.ZERO
var action := 0
var speed_mul := 1.0

var _sched_i := -1
var _path: PackedVector3Array
var _path_i := 0
var _patrol_left := 0
var _react_t := 0.0
var _react_action := 0
var _mark: Label3D
var _mark_t := 0.0
var _body: AnimatableBody3D
var _t := 0.0


func setup(n: String, color: Color, acc: Array, acc_color: Color, boss := false) -> void:
	npc_name = n
	is_boss = boss
	_t = randf() * 20.0
	blob = Blob.new()
	add_child(blob)
	blob.build(color, acc, acc_color)
	if boss:
		blob.scale = Vector3.ONE * 1.15
	_body = AnimatableBody3D.new()
	_body.collision_layer = 2
	_body.collision_mask = 0
	var cs := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.4
	cap.height = 1.6
	cs.shape = cap
	cs.position.y = 0.8
	_body.add_child(cs)
	add_child(_body)
	_mark = Label3D.new()
	_mark.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	_mark.font_size = 110
	_mark.outline_size = 22
	_mark.outline_modulate = Look.INK
	_mark.pixel_size = 0.005
	_mark.no_depth_test = true
	_mark.position.y = 2.35
	_mark.visible = false
	add_child(_mark)
	_set_present(false)


func _set_present(on: bool) -> void:
	visible = on
	_body.process_mode = Node.PROCESS_MODE_INHERIT if on else Node.PROCESS_MODE_DISABLED
	_body.collision_layer = 2 if on else 0


## Fragezeichen/Ausrufezeichen über dem Kopf
func mark(text: String, color: Color) -> void:
	_mark.text = text
	_mark.modulate = color
	_mark.visible = true
	_mark_t = 0.5


func react(act: int, secs: float) -> void:
	_react_action = act
	_react_t = secs
	if act == 6:
		blob.startle()


func tick(delta: float, minute: float) -> void:
	_t += delta
	# Welcher Eintrag im Tagesplan gilt gerade?
	var idx := -1
	for i in schedule.size():
		if minute >= schedule[i]["start"]:
			idx = i
		else:
			break
	if is_boss and game.boss_angry > 0.0 and activity != "angry" and state != "away":
		_begin("angry")
	elif is_boss and game.boss_angry <= 0.0 and activity == "angry":
		_sched_i = -1
		activity = ""
		speed_mul = 1.0
	if idx != _sched_i and activity != "angry":
		_sched_i = idx
		if idx >= 0:
			_begin(schedule[idx]["kind"])

	var prev := position
	if state == "walk":
		_walk(delta)
	vel = (position - prev) / maxf(delta, 0.001)

	# Was gerade gemacht wird
	action = 0
	if state == "at":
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
	if _react_t > 0.0:
		_react_t -= delta
		action = _react_action
	if _mark_t > 0.0:
		_mark_t -= delta
		if _mark_t <= 0.0:
			_mark.visible = false

	blob.rotation.y = yaw
	blob.animate(delta, vel, true, action)


func _begin(kind: String) -> void:
	_release()
	activity = kind
	blob.sitting = false
	if state == "away":
		if kind == "home":
			return
		position = office.spots[office.by_kind["lift"][randi() % 2]]["pos"]
		_set_present(true)
	var dest: Vector3
	match kind:
		"home":
			dest = office.spots[office.by_kind["lift"][0]]["pos"]
		"patrol", "angry":
			_patrol_left = 5 if kind == "patrol" else 999
			speed_mul = 1.5 if kind == "angry" else 1.0
			dest = _patrol_point()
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
	_go(dest)


func _go(dest: Vector3) -> void:
	_path = office.path_to(position, dest)
	_path.append(dest)
	_path_i = 0
	state = "walk"


func _patrol_point() -> Vector3:
	return office.astar.get_point_position(office.patrol_points.pick_random())


func _release() -> void:
	if spot >= 0:
		game.release(spot, self)
	spot = -1


func _walk(delta: float) -> void:
	if _path_i >= _path.size():
		_arrive()
		return
	var target: Vector3 = _path[_path_i]
	var to := target - position
	to.y = 0.0
	var step := SPEED * speed_mul * delta
	if to.length() <= step:
		position = Vector3(target.x, 0, target.z)
		_path_i += 1
		if _path_i >= _path.size():
			_arrive()
	else:
		position += to.normalized() * step
		yaw = lerp_angle(yaw, atan2(-to.x, -to.z), 1.0 - exp(-10.0 * delta))


func _arrive() -> void:
	state = "at"
	match activity:
		"home":
			state = "away"
			_set_present(false)
			return
		"patrol", "angry", "wander":
			_patrol_left -= 1
			if _patrol_left > 0:
				_go(_patrol_point())
			return
	if spot >= 0:
		var s: Dictionary = office.spots[spot]
		yaw = s["yaw"]
		position = s["pos"]
		blob.sitting = s["seat"] and game.sit_spot != spot
		game.on_arrive(self, spot)


## Sieht dieser NPC den Punkt p? (Blickrichtung, Reichweite, keine Wand dazwischen)
func sees(p: Vector3, max_d: float) -> bool:
	if state == "away" or activity == "wc":
		return false
	var eye := global_position + Vector3(0, 1.1 if blob.sitting else 1.35, 0)
	var to := p - eye
	var flat := Vector2(to.x, to.z)
	if flat.length() > max_d:
		return false
	var fwd := Vector2(-sin(yaw), -cos(yaw))
	if flat.length() > 1.3 and flat.normalized().dot(fwd) < 0.3:
		return false
	return _clear(eye, p)


## Hört/bemerkt dieser NPC etwas bei p? (ohne Blickrichtung)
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
