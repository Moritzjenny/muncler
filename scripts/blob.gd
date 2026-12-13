class_name Blob
extends Node3D
## Wabbelfigur im Bohnen-Stil: runder Körper, helles Gesichtsfeld mit Knopfaugen,
## Stummelarme und -beine, dazu Büro-Accessoires. Alles aus einfachen Formen und
## im Code animiert (Federn statt Animationsdateien), darum wirkt alles weich.
##
## Aktionen: 0 nichts, 1 tippen/werkeln, 2 essen, 3 tragen, 4 trinken,
##           5 lachen, 6 erschrecken, 7 reden

const ACC_COUNT := 7
const SKIN := Color("ffe6cc")

var body_pivot: Node3D
var mouth: MeshInstance3D
var sitting := false
var _parts: Array = []
var _eyes: Array = []
var _legs: Array = []
var _arms: Array = []

var _tilt := Vector2.ZERO
var _tilt_vel := Vector2.ZERO
var _squash := 1.0
var _squash_vel := 0.0
var _walk := 0.0
var _prev_vel := Vector3.ZERO
var _was_floor := true
var _t := 0.0
var _sit := 0.0
var _blink := 2.0
var _hands_ready := false


func _p(parent: Node3D, mesh: Mesh, color: Color, pos := Vector3.ZERO, scl := Vector3.ONE, outline := true) -> MeshInstance3D:
	var mi := Look.part(parent, mesh, color, pos, Vector3.ZERO, scl, outline)
	_parts.append([mi, color, outline])
	return mi


## acc: Liste von Accessoire-Nummern (0 Krawatte, 1 Brille, 2 Headset, 3 Haarbüschel,
## 4 Fliege, 5 Badge, 6 Mütze)
func build(color: Color, acc: Array, acc_color := Color("e63946")) -> void:
	_t = randf() * 10.0
	_blink = randf_range(1.0, 4.0)
	body_pivot = Node3D.new()
	body_pivot.position.y = 0.3
	add_child(body_pivot)

	# Körper: hohe Bohne
	_p(body_pivot, Look.capsule(0.46, 1.45), color, Vector3(0, 0.72, 0))
	# Gesichtsfeld
	_p(body_pivot, Look.sphere(0.5), SKIN, Vector3(0, 1.04, -0.33), Vector3(0.6, 0.42, 0.26))
	for s in [-1.0, 1.0]:
		var eye := _p(body_pivot, Look.sphere(0.075), Look.INK, Vector3(0.12 * s, 1.08, -0.45), Vector3(0.75, 1.15, 0.5), false)
		_eyes.append(eye)
		_p(body_pivot, Look.sphere(0.02), Color.WHITE, Vector3(0.12 * s + 0.02, 1.12, -0.48), Vector3.ONE, false)
	mouth = _p(body_pivot, Look.sphere(0.5), Color("5a1029"), Vector3(0, 0.94, -0.455), Vector3(0.12, 0.03, 0.03), false)

	# Beine (an der Hüfte aufgehängt)
	for s in [-1.0, 1.0]:
		var hip := Node3D.new()
		hip.position = Vector3(0.17 * s, 0.32, 0)
		add_child(hip)
		_p(hip, Look.capsule(0.12, 0.42), color.darkened(0.12), Vector3(0, -0.16, 0))
		_legs.append(hip)

	# Stummelarme (frei im Raum, an Federn)
	for s in [-1.0, 1.0]:
		var arm := _p(self, Look.capsule(0.1, 1.0), color)
		arm.top_level = true
		var hand := _p(self, Look.sphere(0.12), color.lightened(0.08))
		hand.top_level = true
		_arms.append({"side": s, "shoulder": Vector3(0.4 * s, 0.85, 0.0), "mesh": arm, "hand": hand,
			"pos": Vector3.ZERO, "vel": Vector3.ZERO})

	for a in acc:
		_accessory(int(a) % ACC_COUNT, acc_color, color)


func _accessory(a: int, c: Color, body: Color) -> void:
	var bp := body_pivot
	match a:
		0: # Krawatte
			_p(bp, Look.box(Vector3(0.12, 0.06, 0.05)), c.darkened(0.2), Vector3(0, 0.8, -0.455))
			var tie := _p(bp, PrismMesh.new(), c, Vector3(0, 0.6, -0.455), Vector3(0.14, 0.36, 0.04))
			tie.rotation.z = PI
		1: # Brille
			for s in [-1.0, 1.0]:
				var ring := TorusMesh.new()
				ring.inner_radius = 0.075
				ring.outer_radius = 0.1
				var r := _p(bp, ring, Look.INK, Vector3(0.12 * s, 1.08, -0.49), Vector3.ONE, false)
				r.rotation.x = PI / 2
			_p(bp, Look.box(Vector3(0.06, 0.02, 0.02)), Look.INK, Vector3(0, 1.1, -0.5), Vector3.ONE, false)
		2: # Headset
			var band := TorusMesh.new()
			band.inner_radius = 0.45
			band.outer_radius = 0.5
			# Bügel von Ohr zu Ohr über den Kopf
			var b := _p(bp, band, Color("343a40"), Vector3(0, 1.0, 0), Vector3.ONE, false)
			b.rotation.x = PI / 2
			_p(bp, Look.sphere(0.1), Color("343a40"), Vector3(0.46, 1.08, 0), Vector3(0.6, 1, 1))
			_p(bp, Look.sphere(0.1), Color("343a40"), Vector3(-0.46, 1.08, 0), Vector3(0.6, 1, 1))
			_p(bp, Look.cyl(0.015, 0.015, 0.3), Color("343a40"), Vector3(-0.38, 0.96, -0.2), Vector3.ONE, false).rotation = Vector3(1.2, 0, 0.3)
		3: # Haarbüschel
			for i in 3:
				var h := _p(bp, Look.capsule(0.05, 0.28), body.darkened(0.35), Vector3(-0.07 + i * 0.07, 1.5, -0.05))
				h.rotation.z = (i - 1) * 0.45
		4: # Fliege
			for s in [-1.0, 1.0]:
				var w := _p(bp, PrismMesh.new(), c, Vector3(0.07 * s, 0.8, -0.46), Vector3(0.12, 0.12, 0.04))
				w.rotation.z = PI / 2 * s
			_p(bp, Look.sphere(0.03), c.darkened(0.3), Vector3(0, 0.8, -0.48), Vector3.ONE, false)
		5: # Badge am Band
			_p(bp, Look.box(Vector3(0.16, 0.2, 0.02)), Color.WHITE, Vector3(0.12, 0.55, -0.46))
			_p(bp, Look.box(Vector3(0.12, 0.05, 0.01)), c, Vector3(0.12, 0.6, -0.475), Vector3.ONE, false)
		6: # Mütze
			var cap := _p(bp, Look.sphere(0.44), c, Vector3(0, 1.3, 0), Vector3(1.0, 0.55, 1.0))
			cap.rotation.x = -0.15
			_p(bp, Look.sphere(0.09), Color.WHITE, Vector3(0, 1.55, 0.02))


func set_ghost(g: bool) -> void:
	for p in _parts:
		p[0].material_override = Look.mat(p[1], p[2] and not g, 0.35 if g else 1.0)


func jump() -> void:
	_squash_vel += 4.0


func startle() -> void:
	_squash_vel -= 3.0


func animate(delta: float, vel: Vector3, on_floor: bool, action: int) -> void:
	if body_pivot == null:
		return
	_t += delta
	var b := global_transform.basis.orthonormalized()
	var inv := b.inverse()
	var acc := ((vel - _prev_vel) / maxf(delta, 0.001)).limit_length(40.0)
	var lv := inv * vel
	var la := inv * acc
	var hspeed := Vector2(vel.x, vel.z).length()
	var sit_target := 1.0 if sitting else 0.0
	_sit = move_toward(_sit, sit_target, delta * 5.0)

	if on_floor and not _was_floor:
		_squash_vel -= clampf(-_prev_vel.y * 0.6, 0.6, 5.0)
	_was_floor = on_floor
	_prev_vel = vel

	# Neigung mit Nachschwabbeln
	var target := Vector2(-lv.z * 0.05 + la.z * 0.012, lv.x * 0.04 - la.x * 0.012)
	if action == 5:
		target.x += sin(_t * 18.0) * 0.08 - 0.1
	_tilt_vel += ((target - _tilt) * 90.0 - _tilt_vel * 8.0) * delta
	_tilt = (_tilt + _tilt_vel * delta).limit_length(0.6)
	body_pivot.rotation = Vector3(-_tilt.x, 0.0, -_tilt.y)

	# Quetschen
	_squash_vel += ((1.0 - _squash) * 180.0 - _squash_vel * 8.0) * delta
	_squash = clampf(_squash + _squash_vel * delta, 0.6, 1.45)
	var sy := _squash + sin(_t * 2.2) * 0.012
	if action == 2:
		sy += sin(_t * 16.0) * 0.035
	elif action == 5:
		sy += absf(sin(_t * 14.0)) * 0.05
	var sxz := 1.0 + (1.0 - _squash) * 0.5
	body_pivot.scale = Vector3(sxz, sy, sxz)

	# Laufen / Sitzen
	var stride := clampf(hspeed / 3.5, 0.0, 1.0) * (1.0 - _sit)
	if on_floor and hspeed > 0.2:
		_walk += delta * hspeed * 3.2
	var bounce := absf(sin(_walk)) * 0.07 * stride
	body_pivot.position.y = lerpf(0.3, 0.34, _sit) + bounce
	for i in 2:
		var ph := _walk + (PI if i == 1 else 0.0)
		var swing := sin(ph) * 0.7 * stride
		_legs[i].rotation.x = lerpf(swing, PI / 2 - 0.1, _sit)
		_legs[i].position.y = lerpf(0.32, 0.42, _sit)

	# Blinzeln
	_blink -= delta
	var eye_y := 1.15
	if _blink < 0.0:
		eye_y = 0.15
		if _blink < -0.12:
			_blink = randf_range(2.0, 5.0)
	if action == 6:
		eye_y = 1.6
	for e in _eyes:
		e.scale = Vector3(0.75, eye_y, 0.5)

	# Mund
	var m := Vector3(0.12, 0.03, 0.03)
	match action:
		2:
			m = Vector3(0.14, 0.03 + absf(sin(_t * 14.0)) * 0.07, 0.04)
		5:
			m = Vector3(0.16, 0.06 + absf(sin(_t * 18.0)) * 0.04, 0.04)
		6:
			m = Vector3(0.08, 0.09, 0.04)
		7:
			m = Vector3(0.12, 0.03 + absf(sin(_t * 11.0)) * 0.05, 0.04)
	if not on_floor and action == 0:
		m = Vector3(0.08, 0.07, 0.04)
	mouth.scale = mouth.scale.lerp(m, 0.35)

	# Arme
	var fwd := -b.z
	var right := b.x
	for arm in _arms:
		var s: float = arm["side"]
		var sh: Vector3 = body_pivot.to_global(arm["shoulder"])
		var tgt: Vector3
		match action:
			1:
				tgt = body_pivot.to_global(Vector3(0.2 * s, 0.62, -0.62)) + Vector3.UP * absf(sin(_t * 22.0 + s * 1.3)) * 0.06
			2:
				tgt = body_pivot.to_global(Vector3(0.08 * s, 0.92, -0.62)) + Vector3.UP * sin(_t * 15.0 + s) * 0.05
			3:
				tgt = body_pivot.to_global(Vector3(0.24 * s, 0.75, -0.6))
			4:
				if s > 0.0:
					tgt = body_pivot.to_global(Vector3(0.1, 0.95, -0.6))
				else:
					tgt = sh + Vector3.DOWN * 0.42
			5:
				tgt = body_pivot.to_global(Vector3(0.25 * s, 0.45, -0.5)) + Vector3.UP * sin(_t * 18.0) * 0.05
			6:
				tgt = sh + Vector3.UP * 0.45 + right * s * 0.25
			7:
				tgt = body_pivot.to_global(Vector3(0.45 * s, 0.75 + sin(_t * 6.0 + s * 2.0) * 0.15, -0.4))
			_:
				if not on_floor:
					tgt = sh + Vector3.UP * 0.35 + right * s * 0.3
				elif _sit > 0.5:
					tgt = body_pivot.to_global(Vector3(0.3 * s, 0.45, -0.45))
				else:
					var sw := sin(_walk + (0.0 if s > 0.0 else PI)) * stride * 0.3
					tgt = sh + Vector3.DOWN * 0.42 + right * s * 0.1 + fwd * sw
		var pos: Vector3 = arm["pos"]
		var v: Vector3 = arm["vel"]
		if not _hands_ready:
			pos = tgt
		v += ((tgt - pos) * 150.0 - v * 12.0) * delta
		pos += v * delta
		var d := pos - sh
		if d.length() > 0.55:
			pos = sh + d.normalized() * 0.55
		arm["pos"] = pos
		arm["vel"] = v
		_place_arm(arm["mesh"], sh, pos)
		arm["hand"].global_position = pos
	_hands_ready = true


func hide_arms(h: bool) -> void:
	for arm in _arms:
		arm["mesh"].visible = not h
		arm["hand"].visible = not h


func _place_arm(mi: MeshInstance3D, a: Vector3, c: Vector3) -> void:
	var d := c - a
	var l := d.length()
	if l < 0.02:
		return
	var y := d / l
	var x := y.cross(Vector3.FORWARD)
	if x.length() < 0.1:
		x = y.cross(Vector3.RIGHT)
	x = x.normalized()
	var z := x.cross(y)
	mi.global_transform = Transform3D(Basis(x, y * maxf(l, 0.2), z), (a + c) * 0.5)
