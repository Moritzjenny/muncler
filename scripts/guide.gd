extends Node3D
## Wegweiser nur für dich (Mitspieler sehen ihn nicht): markiert deinen Platz im Büro,
## zeigt mit einem grossen Pfeil auf den Ort, an dem du laut Tagesplan sein solltest,
## und ein kleiner Pfeil am Boden zeigt dir den Weg dorthin (durch die Türen).

var game
var office
var _seat: Node3D
var _seat_cone: MeshInstance3D
var _seat_label: Label3D
var _goal: Node3D
var _zone: MeshInstance3D
var _zone_mat: StandardMaterial3D
var _pointer: Node3D
var _t := 0.0
var _path_t := 0.0
var _way := Vector3.ZERO


func setup(g, o) -> void:
	game = g
	office = o
	var seat_pos: Vector3 = office.spots[game.my_desk_spot]["pos"]
	_seat = Node3D.new()
	_seat.position = seat_pos
	add_child(_seat)
	var ring := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 0.62
	tm.outer_radius = 0.76
	ring.mesh = tm
	ring.scale = Vector3(1, 0.1, 1)
	ring.position.y = 0.035
	ring.material_override = _glow(0.9)
	ring.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_seat.add_child(ring)
	_seat_cone = Look.part(_seat, Look.cyl(0.2, 0.0, 0.38), Look.YELLOW, Vector3(0, 2.2, 0), Vector3.ZERO, Vector3.ONE, true, false)
	_seat_label = Look.label3d("DEIN PLATZ", 40, Look.YELLOW)
	_seat_label.position.y = 2.75
	_seat.add_child(_seat_label)

	_goal = Node3D.new()
	add_child(_goal)
	Look.part(_goal, Look.cyl(0.42, 0.0, 0.75), Look.YELLOW, Vector3.ZERO, Vector3.ZERO, Vector3.ONE, true, false)
	var gl := Look.label3d("HIERHIN", 72, Look.YELLOW)
	gl.position.y = 0.95
	_goal.add_child(gl)

	_zone = MeshInstance3D.new()
	_zone.mesh = Look.box(Vector3.ONE)
	_zone_mat = _glow(0.25)
	_zone.material_override = _zone_mat
	_zone.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(_zone)

	_pointer = Node3D.new()
	add_child(_pointer)
	var tri := Look.part(_pointer, PrismMesh.new(), Look.YELLOW, Vector3(0, 0.07, -1.05), Vector3(-PI / 2, 0, 0), Vector3(0.5, 0.5, 0.07), true, false)
	tri.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


func _glow(alpha: float) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.albedo_color = Color(Look.YELLOW, alpha)
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	return m


func _process(delta: float) -> void:
	if game.player == null or game.phase != "day" or game.fired:
		visible = false
		return
	visible = true
	_t += delta
	var bob := sin(_t * 3.0) * 0.12
	var kind: String = game.current_entry(game.my_sched)["kind"]
	var at_place: bool = game.me["at_place"]
	var room: String = game.target_room(kind)
	var seat_pos: Vector3 = _seat.position
	var to_desk := kind == "desk" and not at_place
	var to_room := room != "" and kind != "home" and not at_place

	# Dein Platz: immer markiert, gross, wenn du jetzt dorthin solltest
	_seat_cone.position.y = (2.5 if to_desk else 2.2) + bob
	_seat_cone.scale = Vector3.ONE * (1.9 if to_desk else 1.0)
	_seat_label.text = "HIERHIN: DEIN PLATZ" if to_desk else "DEIN PLATZ"
	_seat_label.position.y = 3.3 if to_desk else 2.75
	_seat_label.visible = to_desk or game.player.global_position.distance_to(seat_pos) > 2.5

	# Zielraum: Pfeil über dem Raum, Boden leuchtet
	_goal.visible = to_room
	_zone.visible = to_room
	var target := seat_pos
	if to_room:
		var rect: Rect2 = office.ROOMS[room]
		target = Vector3(rect.position.x + rect.size.x * 0.5, 0, rect.position.y + rect.size.y * 0.5)
		_goal.position = target + Vector3(0, 3.1 + bob, 0)
		_zone.position = target + Vector3(0, 0.03, 0)
		_zone.scale = Vector3(rect.size.x - 0.5, 0.01, rect.size.y - 0.5)
		_zone_mat.albedo_color.a = 0.2 + 0.1 * sin(_t * 4.0)

	# Kleiner Pfeil am Boden: zeigt den Weg (durch die Türen)
	_pointer.visible = to_desk or to_room
	if _pointer.visible:
		var me: Vector3 = game.player.global_position
		_path_t -= delta
		if _path_t <= 0.0:
			_path_t = 0.2
			_way = target
			if me.distance_to(target) > 3.5:
				var path: PackedVector3Array = office.path_to(me, target)
				for i in range(1, path.size()):
					if Vector2(path[i].x - me.x, path[i].z - me.z).length() > 1.3:
						_way = path[i]
						break
		var d := _way - me
		_pointer.position = Vector3(me.x, maxf(me.y, 0.0), me.z)
		if Vector2(d.x, d.z).length() > 0.3:
			_pointer.rotation.y = lerp_angle(_pointer.rotation.y, atan2(-d.x, -d.z), 1.0 - exp(-10.0 * delta))
