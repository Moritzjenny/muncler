extends Node3D
## Das Büro der Muncler AG, gebaut aus einfachen Formen.
##
## Grundriss (von oben, Norden = -z):
##   Norden:  Meetingraum A | Meetingraum B | Chefbüro (Glas) | Küche
##   Mitte:   Grossraumbüro mit 24 Arbeitsplätzen
##   Süden:   Garderobe | Empfang mit Lift | WC | Kopierraum
##
## Dazu ein Wegnetz (AStar3D), auf dem die NPCs laufen, und "Spots":
## Orte, an denen jemand etwas tut (Stuhl, Kaffeemaschine, Kühlschrank, WC …).

const H := 2.0
const ROOMS := {
	"Grossraumbüro": Rect2(-20, -5, 40, 13),
	"Meetingraum A": Rect2(-20, -14, 9, 9),
	"Meetingraum B": Rect2(-11, -14, 9, 9),
	"Chefbüro": Rect2(-2, -14, 9, 9),
	"Küche": Rect2(7, -14, 13, 9),
	"Garderobe": Rect2(-20, 8, 12, 6),
	"Empfang": Rect2(-8, 8, 12, 6),
	"WC": Rect2(4, 8, 8, 6),
	"Kopierraum": Rect2(12, 8, 8, 6),
}
const ROOM_COLORS := {
	"Grossraumbüro": Color("a7b4c2"), "Meetingraum A": Color("c3d3e0"), "Meetingraum B": Color("c3d3e0"),
	"Chefbüro": Color("b98b67"), "Küche": Color("d9c9a8"), "Garderobe": Color("cdbfae"),
	"Empfang": Color("c9c9c9"), "WC": Color("d3eef0"), "Kopierraum": Color("d9d4c7"),
}
const COLS := [-15.0, -9.0, -3.0, 3.0, 9.0, 15.0]
const ROWS := [-1.0, 3.4]
const LINE_X := [-18.5, -15.0, -12.0, -9.0, -6.0, -3.0, 0.0, 3.0, 6.0, 9.0, 12.0, 15.0, 18.5]
const VERT_X := [-18.5, -12.0, -6.0, 0.0, 6.0, 12.0, 18.5]
const NORTH_DOORS := {"Meetingraum A": -15.5, "Meetingraum B": -6.5, "Chefbüro": 2.5, "Küche": 13.5}
const SOUTH_DOORS := {"Garderobe": -14.0, "Empfang": -2.0, "WC": 8.0, "Kopierraum": 16.0}

const WALL := Color("d6cfbf")
const LOCKER_POS := Vector3(-18.7, 0, 11.0)
const COFFEE_POS := Vector3(10.0, 0, -13.0)
const FRIDGE_POS := Vector3(18.9, 0, -11.0)
const BOSS_DESK := Vector3(2.5, 0, -11.5)

var astar := AStar3D.new()
var spots: Array = []         # {id, kind, pos, yaw, room, seat, desk, occupant}
var by_kind := {}             # kind -> [spot-ids]
var desks: Array = []         # {id, pos, seat, stapler, stapler_node, stapler_pos, postit_node, owner}
var patrol_points: Array = [] # Punkte im Grossraum für Chef-Runden
var cushions := {}            # spot-id -> Knoten (Furzkissen-Anzeige)
var boss_poop: Node3D
var _line_ids := {}
var _next_pt := 0


func _ready() -> void:
	_build_floors_and_walls()
	_build_graph()
	_build_open_office()
	_build_meeting("Meetingraum A", -15.5)
	_build_meeting("Meetingraum B", -6.5)
	_build_boss_office()
	_build_kitchen()
	_build_south()
	_build_signs()
	_matte(self)


## Möbel und Wände ohne Glanzlicht, sonst wirken flache Flächen weiss
func _matte(n: Node) -> void:
	for c in n.get_children():
		if c is MeshInstance3D and c.material_override is StandardMaterial3D:
			c.material_override = Look.matte(c.material_override)
		_matte(c)


# ======================================================================
# Bauhilfen
# ======================================================================

func box(pos: Vector3, size: Vector3, color: Color, collide := true, outline := true, layer := 1) -> Node3D:
	var mi := MeshInstance3D.new()
	mi.mesh = Look.box(size)
	mi.material_override = Look.mat(color, outline)
	if not collide:
		mi.position = pos
		add_child(mi)
		return mi
	var sb := StaticBody3D.new()
	sb.position = pos
	sb.collision_layer = layer
	var cs := CollisionShape3D.new()
	var sh := BoxShape3D.new()
	sh.size = size
	cs.shape = sh
	sb.add_child(cs)
	sb.add_child(mi)
	add_child(sb)
	return sb


func furn(x: float, z: float, size: Vector3, color: Color, y := 0.0, collide := true) -> Node3D:
	return box(Vector3(x, y + size.y * 0.5, z), size, color, collide)


func mesh_at(mesh: Mesh, color: Color, pos: Vector3, rot := Vector3.ZERO, scl := Vector3.ONE, outline := true) -> MeshInstance3D:
	return Look.part(self, mesh, color, pos, rot, scl, outline)


func sign3d(pos: Vector3, text: String, color: Color, size := 48, rot_y := 0.0) -> Label3D:
	var l := Label3D.new()
	l.text = text
	l.font_size = size
	l.outline_size = 12
	l.modulate = color
	l.outline_modulate = Look.INK
	l.pixel_size = 0.005
	l.position = pos
	l.rotation.y = rot_y
	add_child(l)
	return l


func wall_x(z: float, x0: float, x1: float, color := WALL, layer := 1, alpha := 1.0) -> void:
	_wall(Vector3((x0 + x1) * 0.5, H * 0.5, z), Vector3(x1 - x0 + 0.2, H, 0.2), color, layer, alpha)


func wall_z(x: float, z0: float, z1: float, color := WALL, layer := 1, alpha := 1.0) -> void:
	_wall(Vector3(x, H * 0.5, (z0 + z1) * 0.5), Vector3(0.2, H, z1 - z0 + 0.2), color, layer, alpha)


func _wall(pos: Vector3, size: Vector3, color: Color, layer: int, alpha: float) -> void:
	var n := box(pos, size, color, true, alpha >= 1.0, layer)
	if alpha < 1.0:
		var mi: MeshInstance3D = n.get_child(1)
		mi.material_override = Look.mat(color, false, alpha)


## Wand entlang x mit Türen (Liste von Tür-Mitten, Türbreite 2 m)
func wall_x_doors(z: float, x0: float, x1: float, doors: Array, color := WALL, layer := 1, alpha := 1.0) -> void:
	var cur := x0
	var ds := doors.duplicate()
	ds.sort()
	for d in ds:
		if d - 1.0 > cur:
			wall_x(z, cur, d - 1.0, color, layer, alpha)
		cur = d + 1.0
	if cur < x1:
		wall_x(z, cur, x1, color, layer, alpha)


# ======================================================================
# Wegnetz
# ======================================================================

func _pt(p: Vector3) -> int:
	_next_pt += 1
	astar.add_point(_next_pt, Vector3(p.x, 0, p.z))
	return _next_pt


func _link(a: int, b: int) -> void:
	astar.connect_points(a, b)


func line_pt(x: float, z: float) -> int:
	return _line_ids[Vector2(x, z)]


func _build_graph() -> void:
	var lines := {-3.7: [], 1.2: [], 6.6: []}
	for z in lines:
		var xs: Array = LINE_X.duplicate()
		if z == -3.7:
			xs.append_array(NORTH_DOORS.values())
		elif z == 6.6:
			xs.append_array(SOUTH_DOORS.values())
		xs.sort()
		var prev := -1
		for x in xs:
			if _line_ids.has(Vector2(x, z)):
				continue
			var id := _pt(Vector3(x, 0, z))
			_line_ids[Vector2(x, z)] = id
			if prev != -1:
				_link(prev, id)
			prev = id
			if z != 6.6:
				patrol_points.append(id)
	for x in VERT_X:
		_link(line_pt(x, -3.7), line_pt(x, 1.2))
		_link(line_pt(x, 1.2), line_pt(x, 6.6))


func _door_north(room: String) -> int:
	var x: float = NORTH_DOORS[room]
	var door := _pt(Vector3(x, 0, -5.0))
	_link(door, line_pt(x, -3.7))
	var inner := _pt(Vector3(x, 0, -6.8))
	_link(inner, door)
	return inner


func _door_south(room: String) -> int:
	var x: float = SOUTH_DOORS[room]
	var door := _pt(Vector3(x, 0, 8.0))
	_link(door, line_pt(x, 6.6))
	var inner := _pt(Vector3(x, 0, 9.6))
	_link(inner, door)
	return inner


func add_spot(kind: String, pos: Vector3, yaw: float, link_to: int, room: String, seat := false) -> int:
	var id := spots.size()
	var p := _pt(pos)
	_link(p, link_to)
	spots.append({"id": id, "kind": kind, "pos": Vector3(pos.x, 0, pos.z), "yaw": yaw, "room": room,
		"seat": seat, "desk": -1, "occupant": null, "point": p})
	if not by_kind.has(kind):
		by_kind[kind] = []
	by_kind[kind].append(id)
	return id


func path_to(from: Vector3, to: Vector3) -> PackedVector3Array:
	var a := astar.get_closest_point(Vector3(from.x, 0, from.z))
	var b := astar.get_closest_point(Vector3(to.x, 0, to.z))
	return astar.get_point_path(a, b)


func room_at(p: Vector3) -> String:
	for r in ROOMS:
		if r == "Grossraumbüro":
			continue
		if (ROOMS[r] as Rect2).has_point(Vector2(p.x, p.z)):
			return r
	if (ROOMS["Grossraumbüro"] as Rect2).has_point(Vector2(p.x, p.z)):
		return "Grossraumbüro"
	return ""


## Stuhl als Mesh (Sitz + Lehne), Blick in Richtung yaw
func chair(pos: Vector3, yaw: float, color := Color("3d5a80")) -> void:
	var n := Node3D.new()
	n.position = pos
	n.rotation.y = yaw
	add_child(n)
	Look.part(n, Look.box(Vector3(0.6, 0.08, 0.55)), color, Vector3(0, 0.36, 0))
	Look.part(n, Look.box(Vector3(0.6, 0.65, 0.08)), color, Vector3(0, 0.7, 0.3))
	Look.part(n, Look.cyl(0.04, 0.04, 0.32), Color("555"), Vector3(0, 0.16, 0), Vector3.ZERO, Vector3.ONE, false)
	Look.part(n, Look.cyl(0.25, 0.25, 0.04), Color("555"), Vector3(0, 0.02, 0), Vector3.ZERO, Vector3.ONE, false)


func _cushion_for(spot_id: int) -> void:
	var s: Dictionary = spots[spot_id]
	var c := Look.part(self, Look.sphere(0.22), Color("ff7eb9"), s["pos"] + Vector3(0, 0.45, 0), Vector3.ZERO, Vector3(1.0, 0.25, 0.9))
	c.visible = false
	cushions[spot_id] = c


# ======================================================================
# Räume
# ======================================================================

func _build_floors_and_walls() -> void:
	box(Vector3(0, -0.1, 0), Vector3(41, 0.2, 29), Color("8d99a6"), true, false)
	for r in ROOMS:
		var rect: Rect2 = ROOMS[r]
		box(Vector3(rect.position.x + rect.size.x * 0.5, 0.004, rect.position.y + rect.size.y * 0.5),
			Vector3(rect.size.x - 0.05, 0.008, rect.size.y - 0.05), ROOM_COLORS[r], false, false)
	# Teppich-Streifen im Grossraum
	for z in [-3.7, 1.2]:
		box(Vector3(0, 0.01, z), Vector3(39.5, 0.005, 1.2), Color("97a5b4"), false, false)
	# Aussenwände
	wall_x(-14.0, -20, 20)
	wall_x_doors(14.0, -20, 20, [-2.0], WALL)
	box(Vector3(-2.0, 1.2, 14.0), Vector3(2.0, 2.4, 0.1), Color("bde0fe"), true, false)  # Glas-Eingang
	wall_z(-20.0, -14, 14)
	wall_z(20.0, -14, 14)
	# Nordräume
	wall_x_doors(-5.0, -20, -2, [NORTH_DOORS["Meetingraum A"], NORTH_DOORS["Meetingraum B"]])
	wall_x_doors(-5.0, -2, 7, [NORTH_DOORS["Chefbüro"]], Color("a8dadc"), 16, 0.35)
	wall_x_doors(-5.0, 7, 20, [NORTH_DOORS["Küche"]])
	wall_z(-11.0, -14, -5)
	wall_z(-2.0, -14, -5, Color("a8dadc"), 16, 0.35)
	wall_z(7.0, -14, -5, Color("a8dadc"), 16, 0.35)
	# Südräume
	wall_x_doors(8.0, -20, 20, SOUTH_DOORS.values())
	wall_z(-8.0, 8, 14)
	wall_z(4.0, 8, 14)
	wall_z(12.0, 8, 14)


func _build_open_office() -> void:
	var monitor_col := Color("22223b")
	var did := 0
	for c in COLS:
		for r in ROWS:
			# Trennwand zwischen den gegenüberliegenden Tischen
			furn(c, r, Vector3(1.8, 1.3, 0.08), Color("7d8fa3"))
			for side in [-1.0, 1.0]:
				var dz: float = r + side * 0.45
				furn(c, dz, Vector3(1.6, 0.74, 0.8), Color("f1ede4"))
				var seat_z: float = r + side * 1.3
				var yaw := PI if side < 0.0 else 0.0   # Blick zum Tisch
				var aisle_z := -3.7 if seat_z < -1.0 else (1.2 if seat_z < 3.4 else 6.6)
				var sid := add_spot("desk", Vector3(c, 0, seat_z), yaw, line_pt(c, aisle_z), "Grossraumbüro", true)
				chair(Vector3(c, 0, seat_z + side * 0.05), yaw)
				_cushion_for(sid)
				# Monitor, Tastatur, Tacker
				var mz: float = r + side * 0.2
				box(Vector3(c, 1.0, mz), Vector3(0.7, 0.42, 0.05), monitor_col, false)
				box(Vector3(c, 0.78, mz), Vector3(0.08, 0.1, 0.08), monitor_col, false, false)
				box(Vector3(c, 0.755, r + side * 0.62), Vector3(0.5, 0.02, 0.16), Color("dee2e6"), false, false)
				var postit := Node3D.new()
				postit.position = Vector3(c, 1.0, mz + side * 0.03)
				add_child(postit)
				for i in 9:
					Look.part(postit, Look.box(Vector3(0.12, 0.12, 0.01)), Color("ffe066") if i % 3 else Color("ff8fab"),
						Vector3(-0.3 + (i % 5) * 0.15, -0.12 + int(i / 5) * 0.2 + randf_range(-0.04, 0.04), 0), Vector3(0, 0, randf_range(-0.4, 0.4)), Vector3.ONE, false)
				postit.visible = false
				var stapler_pos := Vector3(c + 0.62, 0.78, dz)
				var stapler := Look.part(self, Look.box(Vector3(0.22, 0.07, 0.07)), Color("e63946"), stapler_pos)
				spots[sid]["desk"] = did
				desks.append({"id": did, "pos": Vector3(c, 0, dz), "seat": sid, "stapler": true, "stapler_node": stapler,
					"stapler_pos": Vector3(c + 1.05, 0, seat_z), "postit_node": postit, "owner": null})
				did += 1
	# Pflanzen und Wasserspender
	for p in [Vector3(-19.2, 0, -4.2), Vector3(19.2, 0, -4.2), Vector3(-19.2, 0, 7.2), Vector3(-6, 0, 1.2), Vector3(6, 0, 1.2)]:
		mesh_at(Look.cyl(0.22, 0.17, 0.45), Color("bc6c25"), p + Vector3(0, 0.22, 0))
		mesh_at(Look.sphere(0.45), Color("52b788"), p + Vector3(0, 0.85, 0))
	furn(19.4, 3.1, Vector3(0.4, 1.0, 0.4), Color("e9ecef"))
	mesh_at(Look.cyl(0.17, 0.17, 0.45), Color("a2d2ff"), Vector3(19.4, 1.25, 3.1))
	add_spot("chat", Vector3(18.4, 0, 2.6), -PI / 2, line_pt(18.5, 1.2), "Grossraumbüro")
	add_spot("chat", Vector3(18.4, 0, 3.8), -PI / 2, line_pt(18.5, 1.2), "Grossraumbüro")


func _build_meeting(room: String, cx: float) -> void:
	var inner := _door_north(room)
	var nl := _pt(Vector3(cx - 3.3, 0, -7.4))
	var fl := _pt(Vector3(cx - 3.3, 0, -12.5))
	var nr := _pt(Vector3(cx + 3.3, 0, -7.4))
	var fr := _pt(Vector3(cx + 3.3, 0, -12.5))
	_link(inner, nl)
	_link(nl, fl)
	_link(inner, nr)
	_link(nr, fr)
	furn(cx, -10.0, Vector3(5.0, 0.75, 2.0), Color("e9e4d8"))
	var kind := "meetA" if room.ends_with("A") else "meetB"
	for dx in [-1.8, 0.0, 1.8]:
		var near := add_spot(kind, Vector3(cx + dx, 0, -8.5), 0.0, inner, room, true)
		chair(Vector3(cx + dx, 0, -8.5), 0.0, Color("4a6fa5"))
		_cushion_for(near)
		var far := add_spot(kind, Vector3(cx + dx, 0, -11.5), PI, fl if dx <= 0.0 else fr, room, true)
		chair(Vector3(cx + dx, 0, -11.5), PI, Color("4a6fa5"))
		_cushion_for(far)
	# Whiteboard und Beamer-Leinwand
	box(Vector3(cx - 4.35, 1.6, -10.0), Vector3(0.05, 1.1, 2.4), Color.WHITE, false)
	sign3d(Vector3(cx - 4.3, 1.75, -10.0), "SYNERGIEN\nNUTZEN!", Color("e63946"), 36, PI / 2)
	box(Vector3(cx + 4.35, 1.6, -10.0), Vector3(0.05, 1.3, 2.2), Color("f8f9fa"), false)


func _build_boss_office() -> void:
	var inner := _door_north("Chefbüro")
	var side_n := _pt(Vector3(0.0, 0, -8.0))
	var side_s := _pt(Vector3(0.0, 0, -12.8))
	_link(inner, side_n)
	_link(side_n, side_s)
	furn(BOSS_DESK.x, BOSS_DESK.z, Vector3(2.6, 0.78, 1.1), Color("7f5539"))
	var bc := add_spot("boss_chair", Vector3(2.5, 0, -12.8), PI, side_s, "Chefbüro", true)
	chair(Vector3(2.5, 0, -12.85), PI, Color("1d3557"))
	_cushion_for(bc)
	for dx in [-0.8, 0.8]:
		var v := add_spot("visitor", Vector3(2.5 + dx, 0, -9.6), 0.0, inner, "Chefbüro", true)
		chair(Vector3(2.5 + dx, 0, -9.6), 0.0, Color("6c757d"))
		_cushion_for(v)
	box(Vector3(2.5, 1.0, -11.6), Vector3(0.8, 0.45, 0.05), Color("22223b"), false)
	mesh_at(Look.cyl(0.09, 0.09, 0.12), Color("ffd23f"), Vector3(3.5, 0.84, -11.3))  # "Bester Chef"-Tasse
	sign3d(Vector3(2.5, 1.55, -13.88), "BESTER CHEF\nDER WELT", Color("ffd23f"), 50)
	furn(6.2, -13.4, Vector3(1.2, 1.8, 0.6), Color("6f4518"))
	# Überraschung (unsichtbar bis zum Streich)
	boss_poop = Node3D.new()
	boss_poop.position = BOSS_DESK + Vector3(-0.5, 0.78, 0.1)
	add_child(boss_poop)
	for i in 3:
		Look.part(boss_poop, Look.sphere(0.15 - i * 0.04), Color("6f4518"), Vector3(0, 0.06 + i * 0.1, 0), Vector3.ZERO, Vector3(1, 0.7, 1))
	boss_poop.visible = false


func _build_kitchen() -> void:
	var inner := _door_north("Küche")
	furn(13.5, -13.5, Vector3(11.0, 0.9, 0.8), Color("90a4ae"))
	box(Vector3(13.5, 0.91, -13.5), Vector3(11.1, 0.03, 0.85), Color("f5f5f5"), false)
	# Kaffeemaschine
	box(COFFEE_POS + Vector3(0, 1.25, -0.5), Vector3(0.55, 0.7, 0.45), Color("2b2d42"), false)
	mesh_at(Look.cyl(0.06, 0.05, 0.1), Color.WHITE, COFFEE_POS + Vector3(0, 0.98, -0.3))
	sign3d(COFFEE_POS + Vector3(0, 1.85, -0.5), "KAFFEE", Color("ffd6a5"), 40)
	add_spot("coffee", COFFEE_POS + Vector3(0, 0, 0.5), 0.0, inner, "Küche")
	add_spot("coffee", COFFEE_POS + Vector3(0.9, 0, 1.4), 0.6, inner, "Küche")
	add_spot("coffee", COFFEE_POS + Vector3(1.6, 0, 2.3), 0.6, inner, "Küche")
	# Kühlschrank
	furn(FRIDGE_POS.x, FRIDGE_POS.z, Vector3(0.9, 2.0, 1.0), Color("f8f9fa"))
	sign3d(FRIDGE_POS + Vector3(-0.47, 1.4, 0), "PUDDING\nNICHT ESSEN!\n– Reto", Color("ff8fab"), 26, -PI / 2)
	add_spot("snack", FRIDGE_POS + Vector3(-1.1, 0, 0), -PI / 2, inner, "Küche")
	add_spot("snack", FRIDGE_POS + Vector3(-1.2, 0, 1.2), -PI / 2 - 0.4, inner, "Küche")
	# Stehtisch
	furn(14.0, -9.5, Vector3(2.0, 1.05, 1.2), Color("e9c46a"))
	var a := add_spot("chat", Vector3(12.5, 0, -9.5), -PI / 2, inner, "Küche")
	add_spot("chat", Vector3(15.5, 0, -9.5), PI / 2, inner, "Küche")
	add_spot("chat", Vector3(14.0, 0, -8.3), 0.0, inner, "Küche")
	add_spot("chat", Vector3(14.0, 0, -10.7), PI, spots[a]["point"], "Küche")
	# Mikrowelle, Wasserkocher
	box(Vector3(16.5, 1.1, -13.5), Vector3(0.6, 0.35, 0.45), Color("495057"), false)
	box(Vector3(8.6, 1.05, -13.5), Vector3(0.25, 0.3, 0.25), Color("e63946"), false)


func _build_south() -> void:
	# Garderobe
	var g := _door_south("Garderobe")
	for i in 5:
		furn(-19.6, 9.0 + i * 1.0, Vector3(0.6, 2.0, 0.9), Color("8ecae6") if i != 2 else Color("ffb703"))
	sign3d(LOCKER_POS + Vector3(-0.58, 1.75, 0), "DEIN SPIND", Color("ffb703"), 34, PI / 2)
	for x in [-15.0, -12.5, -10.0]:
		mesh_at(Look.cyl(0.04, 0.04, 1.8), Color("6c584c"), Vector3(x, 0.9, 13.4))
		mesh_at(Look.capsule(0.18, 0.7), Color.from_hsv(randf(), 0.4, 0.7), Vector3(x + 0.15, 1.3, 13.3))
	add_spot("chat", Vector3(-13.0, 0, 11.0), 0.0, g, "Garderobe")

	# Empfang mit Lift
	var e := _door_south("Empfang")
	var el := _pt(Vector3(-5.0, 0, 10.0))
	var er := _pt(Vector3(1.0, 0, 10.0))
	_link(e, el)
	_link(e, er)
	furn(-2.0, 11.0, Vector3(3.0, 1.1, 0.8), Color("ffffff"))
	box(Vector3(-2.0, 1.12, 11.0), Vector3(3.1, 0.04, 0.9), Color("adb5bd"), false)
	var rs := _pt(Vector3(1.0, 0, 12.3))
	_link(er, rs)
	add_spot("reception", Vector3(-2.0, 0, 12.3), 0.0, rs, "Empfang", true)
	chair(Vector3(-2.0, 0, 12.35), 0.0)
	for lx in [-6.0, 2.5]:
		box(Vector3(lx, 1.2, 13.88), Vector3(1.6, 2.4, 0.08), Color("adb5bd"), false)
		box(Vector3(lx, 1.2, 13.84), Vector3(0.03, 2.4, 0.02), Color("495057"), false, false)
		sign3d(Vector3(lx, 2.6, 13.85), "LIFT", Color("caf0f8"), 34, PI)
	add_spot("lift", Vector3(-6.0, 0, 13.0), 0.0, el, "Empfang")
	add_spot("lift", Vector3(-5.2, 0, 12.6), 0.0, el, "Empfang")
	sign3d(Vector3(-2.0, 2.5, 13.85), "MUNCLER AG", Color("ffd23f"), 80)

	# WC mit Kabinen
	var w := _door_south("WC")
	for x in [5.0, 7.0, 9.0, 11.0]:
		box(Vector3(x, 1.0, 12.65), Vector3(0.08, 2.0, 2.7), Color("ced4da"))
	for x in [6.0, 8.0, 10.0]:
		add_spot("wc", Vector3(x, 0, 12.9), PI, w, "WC")
		mesh_at(Look.cyl(0.22, 0.18, 0.4), Color.WHITE, Vector3(x, 0.2, 13.6))
	furn(11.6, 9.4, Vector3(0.5, 0.9, 1.6), Color("f8f9fa"))

	# Kopierraum
	var k := _door_south("Kopierraum")
	furn(16.0, 13.4, Vector3(1.3, 1.1, 0.8), Color("dee2e6"))
	box(Vector3(16.0, 1.12, 13.4), Vector3(1.0, 0.04, 0.6), Color("495057"), false)
	add_spot("copy", Vector3(16.0, 0, 12.4), PI, k, "Kopierraum")
	add_spot("copy", Vector3(17.4, 0, 12.0), PI + 0.5, k, "Kopierraum")
	furn(19.5, 11.0, Vector3(0.5, 1.6, 2.5), Color("bfa58a"))


func _build_signs() -> void:
	for r in NORTH_DOORS:
		sign3d(Vector3(NORTH_DOORS[r], 2.6, -4.88), r.to_upper(), Color("1d3557"), 44)
	for r in SOUTH_DOORS:
		sign3d(Vector3(SOUTH_DOORS[r], 2.6, 7.88), r.to_upper(), Color("1d3557"), 44, PI)


func set_postit(desk_id: int, on: bool) -> void:
	desks[desk_id]["postit_node"].visible = on


func set_stapler(desk_id: int, on: bool) -> void:
	desks[desk_id]["stapler"] = on
	desks[desk_id]["stapler_node"].visible = on
