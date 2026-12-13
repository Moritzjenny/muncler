extends Node3D
## Markierungen nur für dich (andere sehen sie nicht).
## Team:  dein Platz (gross, wenn der Chef eine Kontrolle ausruft) und Petzen, die gerade zum
##        Chef rennen – auch durch Wände, damit das Team sie abfangen kann.
## Chef:  ein Pfeil über der Figur, die du mit R feuern würdest.

var game
var office
var _seat: Node3D
var _seat_cone: MeshInstance3D
var _seat_label: Label3D
var _pointer: Node3D
var _snitches: Array = []
var _aim: Node3D
var _t := 0.0
var _path_t := 0.0
var _way := Vector3.ZERO


func setup(g, o) -> void:
	game = g
	office = o
	if game.my_role == "boss":
		_aim = Node3D.new()
		add_child(_aim)
		var cone := Look.part(_aim, Look.cyl(0.26, 0.0, 0.5), Look.RED, Vector3.ZERO, Vector3.ZERO, Vector3.ONE, true, false)
		cone.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		return
	_seat = Node3D.new()
	_seat.position = office.spots[game.my_desk_spot]["pos"]
	add_child(_seat)
	var ring := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 0.62
	tm.outer_radius = 0.76
	ring.mesh = tm
	ring.scale = Vector3(1, 0.1, 1)
	ring.position.y = 0.035
	ring.material_override = _glow(Look.YELLOW, 0.9)
	ring.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_seat.add_child(ring)
	_seat_cone = Look.part(_seat, Look.cyl(0.2, 0.0, 0.38), Look.YELLOW, Vector3(0, 2.2, 0), Vector3.ZERO, Vector3.ONE, true, false)
	_seat_label = Look.label3d("DEIN PLATZ", 40, Look.YELLOW)
	_seat_label.position.y = 2.75
	_seat.add_child(_seat_label)

	_pointer = Node3D.new()
	add_child(_pointer)
	var tri := Look.part(_pointer, PrismMesh.new(), Look.YELLOW, Vector3(0, 0.07, -1.05), Vector3(-PI / 2, 0, 0), Vector3(0.5, 0.5, 0.07), true, false)
	tri.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

	for i in 3:
		var n := Node3D.new()
		add_child(n)
		var l := Look.label3d("PETZE!", 64, Look.RED)
		l.no_depth_test = true
		l.position.y = 0.5
		n.add_child(l)
		var c := Look.part(n, Look.cyl(0.22, 0.0, 0.4), Look.RED, Vector3.ZERO, Vector3.ZERO, Vector3.ONE, true, false)
		c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		n.visible = false
		_snitches.append(n)


func _glow(color: Color, alpha: float) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.albedo_color = Color(color, alpha)
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	return m


func _process(delta: float) -> void:
	if game.player == null or game.phase != "day" or game.fired:
		visible = false
		return
	visible = true
	_t += delta
	var bob := sin(_t * 3.0) * 0.12
	if _aim != null:
		# Chef: Pfeil über der Figur, die R treffen würde
		var key: int = game.me["aim"]
		var node = null
		if key >= 1000:
			node = game.puppets.get(key - 1000)
		elif key >= 0 and key < game.npc_nodes.size():
			node = game.npc_nodes[key]
		_aim.visible = node != null
		if node != null:
			_aim.position = node.position + Vector3(0, 2.5 + bob, 0)
		return

	# Dein Platz: immer markiert; gross mit Pfeil am Boden, wenn der Chef eine Kontrolle ausruft
	var seat_pos: Vector3 = _seat.position
	var me: Vector3 = game.player.global_position
	var rush: bool = game.me["control"] > 0.0 and not game.player.sitting
	_seat_cone.position.y = (2.5 if rush else 2.2) + bob
	_seat_cone.scale = Vector3.ONE * (1.9 if rush else 1.0)
	_seat_label.text = "SCHNELL HINSETZEN!" if rush else "DEIN PLATZ"
	_seat_label.position.y = 3.3 if rush else 2.75
	_seat_label.visible = rush or me.distance_to(seat_pos) > 2.5
	_pointer.visible = rush
	if rush:
		_path_t -= delta
		if _path_t <= 0.0:
			_path_t = 0.2
			_way = seat_pos
			if me.distance_to(seat_pos) > 3.5:
				var path: PackedVector3Array = office.path_to(me, seat_pos)
				for i in range(1, path.size()):
					if Vector2(path[i].x - me.x, path[i].z - me.z).length() > 1.3:
						_way = path[i]
						break
		var d := _way - me
		_pointer.position = Vector3(me.x, maxf(me.y, 0.0), me.z)
		if Vector2(d.x, d.z).length() > 0.3:
			_pointer.rotation.y = lerp_angle(_pointer.rotation.y, atan2(-d.x, -d.z), 1.0 - exp(-10.0 * delta))

	# Petzen: rote Markierung, auch durch Wände sichtbar
	var list: PackedInt32Array = game.me["petzen"]
	for i in _snitches.size():
		var on: bool = i < list.size() and list[i] < game.npc_nodes.size()
		_snitches[i].visible = on
		if on:
			_snitches[i].position = game.npc_nodes[list[i]].position + Vector3(0, 2.6 + bob, 0)
