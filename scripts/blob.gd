class_name Blob
extends Node3D
## Das Aussehen einer Wabbel-Figur: Bohnen-Körper, Glupschaugen, Schürze, Hut,
## schlackernde Arme. Alles aus einfachen Formen und im Code animiert
## (Federn statt Animationsdateien), darum wirkt alles weich und wabbelig.

const HAT_COUNT := 6
const HAT_NAMES := ["Kochmütze", "Pilzhut", "Propeller", "Zylinder", "Mütze", "Partyhut"]

var body_pivot: Node3D
var mouth: MeshInstance3D
var _parts: Array = []        # [MeshInstance3D, Color, Umriss?]
var _pupils: Array = []
var _pupil_base: Array = []
var _feet: Array = []
var _arms: Array = []
var _propeller: Node3D

var _tilt := Vector2.ZERO
var _tilt_vel := Vector2.ZERO
var _squash := 1.0
var _squash_vel := 0.0
var _walk := 0.0
var _prev_vel := Vector3.ZERO
var _was_floor := true
var _t := 0.0
var _pup := Vector2.ZERO
var _pup_vel := Vector2.ZERO
var _hands_ready := false


func _p(parent: Node3D, mesh: Mesh, color: Color, pos := Vector3.ZERO, outline := true) -> MeshInstance3D:
	var mi := Look.part(parent, mesh, color, pos, Vector3.ZERO, Vector3.ONE, outline)
	_parts.append([mi, color, outline])
	return mi


func build(color: Color, hat: int) -> void:
	_t = randf() * 10.0
	body_pivot = Node3D.new()
	body_pivot.position.y = 0.12
	add_child(body_pivot)

	# Körper und Bauch
	_p(body_pivot, Look.capsule(0.42, 1.3), color, Vector3(0, 0.65, 0))
	# Schürze (wir sind schliesslich Fernsehköche)
	var apron := _p(body_pivot, Look.box(Vector3(0.5, 0.5, 0.06)), Color("fffdf7"), Vector3(0, 0.42, -0.385))
	apron.rotation.x = -0.08
	_p(body_pivot, Look.box(Vector3(0.18, 0.1, 0.03)), color.darkened(0.15), Vector3(0, 0.5, -0.425), false)

	# Glupschaugen
	for s in [-1.0, 1.0]:
		_p(body_pivot, Look.sphere(0.14), Color.WHITE, Vector3(0.15 * s, 0.98, -0.33))
		var pupil := _p(body_pivot, Look.sphere(0.065), Look.INK, Vector3(0.15 * s, 0.98, -0.45), false)
		_pupils.append(pupil)
		_pupil_base.append(pupil.position)

	# Mund
	mouth = _p(body_pivot, Look.sphere(0.5), Color("5a1029"), Vector3(0, 0.76, -0.4), false)
	mouth.scale = Vector3(0.2, 0.04, 0.08)

	# Füsse
	for s in [-1.0, 1.0]:
		var f := _p(self, Look.sphere(0.13), color.darkened(0.3), Vector3(0.2 * s, 0.08, -0.05))
		f.scale = Vector3(1.0, 0.6, 1.4)
		_feet.append(f)

	# Arme (frei im Raum, an Federn aufgehängt)
	for s in [-1.0, 1.0]:
		var arm := _p(self, Look.capsule(0.075, 1.0), color)
		arm.top_level = true
		var hand := _p(self, Look.sphere(0.115), color.lightened(0.15))
		hand.top_level = true
		_arms.append({"side": s, "shoulder": Vector3(0.36 * s, 0.82, 0.0), "mesh": arm, "hand": hand,
			"pos": Vector3.ZERO, "vel": Vector3.ZERO})

	_build_hat(hat % HAT_COUNT, color)


func _build_hat(hat: int, color: Color) -> void:
	var h := Node3D.new()
	h.position.y = 1.3
	body_pivot.add_child(h)
	match hat:
		0: # Kochmütze
			_p(h, Look.cyl(0.24, 0.22, 0.26), Color.WHITE, Vector3(0, 0.1, 0))
			var top := _p(h, Look.sphere(0.32), Color.WHITE, Vector3(0, 0.3, 0))
			top.scale = Vector3(1.0, 0.7, 1.0)
		1: # Pilzhut, rot mit weissen Punkten
			var cap := _p(h, Look.sphere(0.46), Color("e63946"), Vector3(0, 0.05, 0))
			cap.scale = Vector3(1.0, 0.55, 1.0)
			for i in 7:
				var a := TAU * i / 7.0
				var tilt := 0.65 if i % 2 == 0 else 1.05
				var d := Vector3(sin(tilt) * cos(a), cos(tilt), sin(tilt) * sin(a)) * 0.44
				var dot := _p(cap, Look.sphere(0.075), Color("fff8ee"), d, false)
				dot.scale = Vector3(1, 1, 1)
			_p(cap, Look.sphere(0.09), Color("fff8ee"), Vector3(0, 0.45, 0), false)
		2: # Propellermütze
			var beanie := _p(h, Look.sphere(0.36), Color("3a86ff"), Vector3(0, -0.02, 0))
			beanie.scale = Vector3(1.0, 0.6, 1.0)
			_p(h, Look.cyl(0.02, 0.02, 0.18), Look.INK, Vector3(0, 0.26, 0), false)
			_propeller = Node3D.new()
			_propeller.position.y = 0.35
			h.add_child(_propeller)
			_p(_propeller, Look.box(Vector3(0.5, 0.02, 0.09)), Color("ffd23f"))
			_p(_propeller, Look.box(Vector3(0.09, 0.02, 0.5)), Color("ff5a5f"))
		3: # Zylinder
			_p(h, Look.cyl(0.36, 0.36, 0.04), Look.INK, Vector3(0, 0.02, 0))
			_p(h, Look.cyl(0.22, 0.22, 0.42), Color("2b2d42"), Vector3(0, 0.24, 0))
			_p(h, Look.cyl(0.225, 0.225, 0.07), Color("e63946"), Vector3(0, 0.08, 0), false)
		4: # Mütze mit Bommel
			var b := _p(h, Look.sphere(0.4), color.lightened(0.4), Vector3(0, -0.02, 0))
			b.scale = Vector3(1.0, 0.62, 1.0)
			_p(h, Look.sphere(0.1), Color.WHITE, Vector3(0, 0.27, 0))
		5: # Partyhut
			var cone := _p(h, Look.cyl(0.0, 0.2, 0.46), Color("ff7eb9"), Vector3(0.05, 0.2, 0))
			cone.rotation.z = -0.25
			_p(h, Look.sphere(0.06), Color("ffd23f"), Vector3(0.11, 0.44, 0))


func set_ghost(g: bool) -> void:
	for p in _parts:
		p[0].material_override = Look.mat(p[1], p[2] and not g, 0.35 if g else 1.0)


## Sprung-Impuls: kurz in die Länge ziehen.
func jump() -> void:
	_squash_vel += 4.0


## Jeden Physik-Schritt aufrufen. action: 0 nichts, 1 sprühen/arbeiten, 2 essen, 3 tragen
func animate(delta: float, vel: Vector3, on_floor: bool, action: int, girth := 1.0) -> void:
	if body_pivot == null:
		return
	_t += delta
	var b := global_transform.basis.orthonormalized()
	var inv := b.inverse()
	var acc := ((vel - _prev_vel) / maxf(delta, 0.001)).limit_length(40.0)
	var lv := inv * vel
	var la := inv * acc
	var hspeed := Vector2(vel.x, vel.z).length()

	# Landen: platt drücken
	if on_floor and not _was_floor:
		_squash_vel -= clampf(-_prev_vel.y * 0.6, 0.6, 5.0)
	_was_floor = on_floor
	_prev_vel = vel

	# Neigung: in Laufrichtung lehnen, bei Beschleunigung nachschwabbeln
	var target := Vector2(-lv.z * 0.05 + la.z * 0.012, lv.x * 0.04 - la.x * 0.012)
	_tilt_vel += ((target - _tilt) * 90.0 - _tilt_vel * 8.0) * delta
	_tilt = (_tilt + _tilt_vel * delta).limit_length(0.6)
	body_pivot.rotation = Vector3(-_tilt.x, 0.0, -_tilt.y)

	# Quetschen und Strecken
	_squash_vel += ((1.0 - _squash) * 180.0 - _squash_vel * 8.0) * delta
	_squash = clampf(_squash + _squash_vel * delta, 0.6, 1.45)
	var sy := _squash + sin(_t * 2.2) * 0.015
	if action == 2:
		sy += sin(_t * 16.0) * 0.04
	var sxz := girth * (1.0 + (1.0 - _squash) * 0.5)
	body_pivot.scale = Vector3(sxz, sy, sxz)

	# Laufen: Füsse und Hüpfen
	var stride := clampf(hspeed / 5.0, 0.0, 1.0)
	if on_floor and hspeed > 0.3:
		_walk += delta * hspeed * 2.6
	body_pivot.position.y = 0.12 + absf(sin(_walk)) * 0.06 * stride
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		var ph := _walk + (PI if i == 1 else 0.0)
		var lift := maxf(0.0, sin(ph)) * 0.14 * stride if on_floor else 0.1
		_feet[i].position = Vector3(0.2 * s * girth, 0.08 + lift, -0.05 + cos(ph) * 0.22 * stride)

	# Glupschaugen schlackern
	_pup_vel += (-_pup * 120.0 - _pup_vel * 6.0 + Vector2(-la.x, la.y) * 0.03) * delta
	_pup = (_pup + _pup_vel * delta).limit_length(0.05)
	var look := Vector2(sin(_t * 0.7) * 0.015, 0.0)
	for i in _pupils.size():
		_pupils[i].position = _pupil_base[i] + Vector3(_pup.x + look.x, _pup.y, 0.0)

	# Mund
	if action == 2:
		mouth.scale = Vector3(0.22, 0.04 + absf(sin(_t * 14.0)) * 0.12, 0.08)
	elif not on_floor:
		mouth.scale = mouth.scale.lerp(Vector3(0.12, 0.1, 0.08), 0.3)
	else:
		mouth.scale = mouth.scale.lerp(Vector3(0.2, 0.04, 0.08), 0.2)

	if _propeller:
		_propeller.rotate_y(delta * (5.0 + hspeed * 5.0))

	# Arme: Hände hängen an Federn und schlackern hinterher
	var fwd := -b.z
	var right := b.x
	for arm in _arms:
		var s: float = arm["side"]
		var sh: Vector3 = body_pivot.to_global(arm["shoulder"])
		var tgt: Vector3
		match action:
			1:
				tgt = body_pivot.to_global(Vector3(0.12 * s, 0.8, -0.65)) + Vector3.UP * sin(_t * 30.0) * 0.02
			2:
				tgt = body_pivot.to_global(Vector3(0.1 * s, 0.78, -0.6)) + Vector3.UP * sin(_t * 15.0 + s) * 0.07
			3:
				tgt = body_pivot.to_global(Vector3(0.26 * s, 0.9, -0.55))
			_:
				if not on_floor:
					tgt = sh + Vector3.UP * 0.4 + right * s * 0.3
				else:
					var swing := sin(_walk + (0.0 if s > 0.0 else PI)) * stride * 0.35
					tgt = sh + Vector3.DOWN * 0.48 + right * s * 0.1 + fwd * swing
		var pos: Vector3 = arm["pos"]
		var v: Vector3 = arm["vel"]
		if not _hands_ready:
			pos = tgt
		v += ((tgt - pos) * 140.0 - v * 11.0) * delta
		pos += v * delta
		var d := pos - sh
		if d.length() > 0.75:
			pos = sh + d.normalized() * 0.75
		arm["pos"] = pos
		arm["vel"] = v
		_place_arm(arm["mesh"], sh, pos)
		arm["hand"].global_position = pos
	_hands_ready = true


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
	mi.global_transform = Transform3D(Basis(x, y * l, z), (a + c) * 0.5)
