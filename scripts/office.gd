extends Node3D
## Das Büro der Muncler AG: eine schwebende Insel aus runden Spielzeug-Formen.
##
## Grundriss (von oben, Norden = -z):
##   Norden:  Meetingraum A | Meetingraum B | Chefbüro (Glas) | Küche
##   Mitte:   Grossraumbüro mit 24 Arbeitsplätzen
##   Süden:   Garderobe | Empfang mit Lift | WC | Kopierraum
##
## Dazu ein Wegnetz (AStar3D), auf dem die Kollegen laufen, und "Spots":
## Orte, an denen jemand etwas tut (Stuhl, Kaffeemaschine, Kühlschrank, WC …).
## Regel: Alles, woran man anstösst, ist auch sichtbar (keine unsichtbaren Hindernisse).

const WALL_H := 1.5
const WALL_T := 0.4
const DOOR_HALF := 1.15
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
## Pro Raum: zwei Bodenfarben (Schachbrett) und eine Akzentfarbe
const ROOM_LOOK := {
	"Grossraumbüro": [Color("f1eff5"), Color("e7e3ee"), Look.PURPLE],
	"Meetingraum A": [Color("eaf4ee"), Color("dcebe2"), Look.GREEN],
	"Meetingraum B": [Color("e9f1f7"), Color("dae6f0"), Look.BLUE],
	"Chefbüro": [Color("f8efe4"), Color("f0e2d1"), Look.ORANGE],
	"Küche": [Color("f8f3e0"), Color("f0e8c8"), Look.YELLOW],
	"Garderobe": [Color("e9f1f7"), Color("dae6f0"), Look.BLUE],
	"Empfang": [Color("f8ebf0"), Color("f0dbe4"), Look.PINK],
	"WC": [Color("e7f3f1"), Color("d8e9e6"), Look.TEAL],
	"Kopierraum": [Color("efecf6"), Color("e2ddee"), Look.PURPLE],
}
const COLS := [-15.0, -9.0, -3.0, 3.0, 9.0, 15.0]
const ROWS := [-1.0, 3.4]
const LINE_X := [-18.5, -15.0, -12.0, -9.0, -6.0, -3.0, 0.0, 3.0, 6.0, 9.0, 12.0, 15.0, 18.5]
const VERT_X := [-18.5, -12.0, -6.0, 0.0, 6.0, 12.0, 18.5]
const NORTH_DOORS := {"Meetingraum A": -15.5, "Meetingraum B": -6.5, "Chefbüro": 2.5, "Küche": 13.5}
const SOUTH_DOORS := {"Garderobe": -14.0, "Empfang": -2.0, "WC": 8.0, "Kopierraum": 16.0}

const WALL := Color("f7f4fa")
const TRIM := Color("c3b6e6")          # Firmenfarbe: Abschluss oben auf allen Wänden
const DARK := Color("6a5d8c")          # dunkle Teile (Stuhlfüsse, Bildschirmrahmen)
const SOFT := Color("e0d9ef")          # helle Möbelteile
const LOCKER_POS := Vector3(-18.7, 0, 11.0)
const COFFEE_POS := Vector3(10.0, 0, -13.0)
const FRIDGE_POS := Vector3(19.25, 0, -11.0)
const BOSS_DESK := Vector3(2.5, 0, -11.5)

var astar := AStar3D.new()
var spots: Array = []         # {id, kind, pos, yaw, room, seat, desk, occupant, point}
var by_kind := {}             # kind -> [spot-ids]
var desks: Array = []         # {id, pos, seat, stapler, stapler_node, stapler_pos, postit_node, owner}
var patrol_points: Array = [] # Punkte im Grossraum für Chef-Runden
var cushions := {}            # spot-id -> Knoten (Furzkissen-Anzeige)
var boss_poop: Node3D
var lids := {}                # Raum -> Deckel (verdeckt Räume, in die du nicht hineinsiehst)
var revealed := {}            # Raum -> sichtbar?
var poop_on := false          # liegt etwas auf dem Chefpult?
var _cushion_on := {}
var _postit_on := {}
var _line_ids := {}
var _next_pt := 0


func _ready() -> void:
	_build_island()
	_build_walls()
	_build_graph()
	_build_open_office()
	_build_meeting("Meetingraum A", -15.5)
	_build_meeting("Meetingraum B", -6.5)
	_build_boss_office()
	_build_kitchen()
	_build_south()
	_build_signs()
	_build_lids()


func room_color(room: String) -> Color:
	return ROOM_LOOK[room][2]


# ======================================================================
# Bauhilfen
# ======================================================================

func _body(pos: Vector3, shape: Shape3D, layer := 1) -> StaticBody3D:
	var sb := StaticBody3D.new()
	sb.position = pos
	sb.collision_layer = layer
	sb.collision_mask = 0
	var cs := CollisionShape3D.new()
	cs.shape = shape
	sb.add_child(cs)
	add_child(sb)
	return sb


func _mesh(parent: Node3D, mesh: Mesh, color: Color, pos := Vector3.ZERO, outline := true, glow := 0.0) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = Look.flat(color, outline, 1.0, glow)
	mi.position = pos
	parent.add_child(mi)
	return mi


## Runder Quader mit passender Kollision (pos = Mitte)
func prop(pos: Vector3, size: Vector3, color: Color, r := 0.08, layer := 1) -> StaticBody3D:
	var sh := BoxShape3D.new()
	sh.size = size
	var sb := _body(pos, sh, layer)
	_mesh(sb, Look.rbox(size, r), color)
	return sb


## Wie prop, aber steht auf dem Boden (x, z = Mitte der Grundfläche)
func furn(x: float, z: float, size: Vector3, color: Color, r := 0.1) -> StaticBody3D:
	return prop(Vector3(x, size.y * 0.5, z), size, color, r)


## Runder Quader ohne Kollision (Deko, Dinge auf Tischen)
func deco(pos: Vector3, size: Vector3, color: Color, r := 0.04, outline := true, glow := 0.0) -> MeshInstance3D:
	return _mesh(self, Look.rbox(size, r), color, pos, outline, glow)


func mesh_at(mesh: Mesh, color: Color, pos: Vector3, rot := Vector3.ZERO, scl := Vector3.ONE, outline := true) -> MeshInstance3D:
	return Look.part(self, mesh, color, pos, rot, scl, outline, false)


## Tisch: Platte auf einem Sockel, eine Kollision für das Ganze
func table(x: float, z: float, w: float, d: float, h: float, top_col: Color, base_col: Color) -> StaticBody3D:
	var sh := BoxShape3D.new()
	sh.size = Vector3(w, h, d)
	var sb := _body(Vector3(x, h * 0.5, z), sh)
	_mesh(sb, Look.rbox(Vector3(w, 0.12, d), 0.05), top_col, Vector3(0, h * 0.5 - 0.06, 0))
	_mesh(sb, Look.rbox(Vector3(w - 0.24, h - 0.1, d - 0.2), 0.08), base_col, Vector3(0, -0.05, 0))
	return sb


## Rundes Ding mit runder Kollision (pos = Mitte am Boden); gibt den Körper zurück
func round_body(pos: Vector3, radius: float, h: float) -> StaticBody3D:
	var sh := CylinderShape3D.new()
	sh.radius = radius
	sh.height = h
	return _body(pos + Vector3(0, h * 0.5, 0), sh)


func signboard(pos: Vector3, text: String, color: Color, size := 44, billboard := true, rot_y := 0.0) -> Label3D:
	if Net.dedicated:
		return null   # der Server ohne Grafik braucht keine Schilder
	var l := Look.label3d(text, size, color, billboard)
	l.position = pos
	l.rotation.y = rot_y
	add_child(l)
	return l


func plant(x: float, z: float) -> void:
	var sb := round_body(Vector3(x, 0, z), 0.3, 1.2)
	Look.part(sb, Look.cyl(0.3, 0.22, 0.5), Look.ORANGE, Vector3(0, -0.35, 0), Vector3.ZERO, Vector3.ONE, true, false)
	Look.part(sb, Look.sphere(0.36), Look.GREEN, Vector3(0, 0.2, 0), Vector3.ZERO, Vector3.ONE, true, false)
	Look.part(sb, Look.sphere(0.26), Look.GREEN.lightened(0.15), Vector3(0.18, 0.48, 0.05), Vector3.ZERO, Vector3.ONE, true, false)
	Look.part(sb, Look.sphere(0.22), Look.GREEN.darkened(0.08), Vector3(-0.2, 0.42, -0.08), Vector3.ZERO, Vector3.ONE, true, false)


## Wand entlang x (ext = am Ende in die Querwand hineinlaufen)
func wall_x(z: float, x0: float, x1: float, ext0 := true, ext1 := true) -> void:
	var a := x0 - (0.15 if ext0 else 0.0)
	var b := x1 + (0.15 if ext1 else 0.0)
	_wall(Vector3((a + b) * 0.5, 0, z), Vector3(b - a, WALL_H, WALL_T))


func wall_z(x: float, z0: float, z1: float) -> void:
	_wall(Vector3(x, 0, (z0 + z1) * 0.5), Vector3(WALL_T, WALL_H, z1 - z0 + 0.3))


func _wall(base: Vector3, size: Vector3) -> void:
	prop(base + Vector3(0, WALL_H * 0.5, 0), size, WALL, 0.12)
	deco(base + Vector3(0, WALL_H + 0.01, 0), Vector3(size.x + 0.08, 0.18, size.z + 0.08), TRIM, 0.08)


## Glaswand (Chefbüro): man sieht durch, kommt aber nicht durch. Sockel und Abschluss
## machen sie gut sichtbar. Liegt auf Ebene 16: blockiert Figuren, aber keine Blicke.
func _glass(base: Vector3, size: Vector3) -> void:
	var sh := BoxShape3D.new()
	sh.size = size
	var sb := _body(base + Vector3(0, WALL_H * 0.5, 0), sh, 16)
	_mesh(sb, Look.rbox(Vector3(size.x, 0.45, size.z), 0.1), WALL, Vector3(0, -WALL_H * 0.5 + 0.225, 0))
	var pane := MeshInstance3D.new()
	pane.mesh = Look.box(Vector3(maxf(size.x - 0.26, 0.14), WALL_H - 0.5, maxf(size.z - 0.26, 0.14)))
	pane.material_override = Look.flat(Look.BLUE, false, 0.38)
	pane.position.y = 0.2
	sb.add_child(pane)
	_mesh(sb, Look.rbox(Vector3(size.x + 0.08, 0.18, size.z + 0.08), 0.08), Look.ORANGE, Vector3(0, WALL_H * 0.5 + 0.01, 0))


func glass_x(z: float, x0: float, x1: float, ext0 := true, ext1 := true) -> void:
	var a := x0 - (0.15 if ext0 else 0.0)
	var b := x1 + (0.15 if ext1 else 0.0)
	_glass(Vector3((a + b) * 0.5, 0, z), Vector3(b - a, WALL_H, WALL_T))


func glass_z(x: float, z0: float, z1: float) -> void:
	_glass(Vector3(x, 0, (z0 + z1) * 0.5), Vector3(WALL_T, WALL_H, z1 - z0 + 0.3))


## Türpfosten in der Raumfarbe
func door_posts(x: float, z: float, color: Color) -> void:
	for s in [-1.0, 1.0]:
		prop(Vector3(x + s * (DOOR_HALF + 0.05), 0.95, z), Vector3(0.56, 1.9, 0.56), color, 0.2)


## Wand entlang x mit Türen (Liste von [Tür-Mitte, Raumname])
func wall_x_doors(z: float, x0: float, x1: float, doors: Array, glass := false) -> void:
	var cur := x0
	var first := true
	var ds := doors.duplicate()
	ds.sort_custom(func(a, b): return a[0] < b[0])
	for d in ds:
		var dx: float = d[0]
		if dx - DOOR_HALF > cur:
			if glass:
				glass_x(z, cur, dx - DOOR_HALF, first, false)
			else:
				wall_x(z, cur, dx - DOOR_HALF, first, false)
		cur = dx + DOOR_HALF
		first = false
		door_posts(dx, z, room_color(d[1]))
	if cur < x1:
		if glass:
			glass_x(z, cur, x1, first, true)
		else:
			wall_x(z, cur, x1, first, true)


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


## Stuhl: runder Sitz, runde Lehne, Fuss. Blick in Richtung yaw.
func chair(pos: Vector3, yaw: float, color: Color, big := false) -> void:
	var n := Node3D.new()
	n.position = pos
	n.rotation.y = yaw
	if big:
		n.scale = Vector3(1.2, 1.0, 1.2)
	add_child(n)
	# Für die Wegsuche der Kollegen (Ebene 32): Spieler stossen hier nicht an, sie müssen sich ja setzen können
	var sh := CylinderShape3D.new()
	sh.radius = 0.42
	sh.height = 0.8
	_body(pos + Vector3(0, 0.4, 0), sh, 32)
	Look.part(n, Look.cyl(0.07, 0.25, 0.26), DARK, Vector3(0, 0.13, 0), Vector3.ZERO, Vector3.ONE, true, false)
	Look.part(n, Look.cyl(0.31, 0.31, 0.1), color, Vector3(0, 0.31, 0), Vector3.ZERO, Vector3.ONE, true, false)
	Look.part(n, Look.rbox(Vector3(0.56, 0.75 if big else 0.55, 0.12), 0.06), color, Vector3(0, 0.82 if big else 0.72, 0.31),
		Vector3.ZERO, Vector3.ONE, true, false)


func _cushion_for(spot_id: int) -> void:
	var s: Dictionary = spots[spot_id]
	var c := Look.part(self, Look.sphere(0.22), Look.PINK, s["pos"] + Vector3(0, 0.42, 0), Vector3.ZERO, Vector3(1.0, 0.3, 0.9))
	c.visible = false
	cushions[spot_id] = c


func _monitor(x: float, z: float, facing: float, y := 0.77) -> void:
	mesh_at(Look.cyl(0.05, 0.1, 0.16), DARK, Vector3(x, y + 0.08, z))
	deco(Vector3(x, y + 0.38, z), Vector3(0.74, 0.48, 0.09), DARK, 0.04)
	var screen := MeshInstance3D.new()
	screen.mesh = Look.box(Vector3(0.62, 0.36, 0.012))
	screen.material_override = Look.flat(Color("bfe6f5"), false, 1.0, 0.55)
	screen.position = Vector3(x, y + 0.38, z + facing * 0.048)
	add_child(screen)


# ======================================================================
# Insel, Böden, Wände
# ======================================================================

func _build_island() -> void:
	# Die Büro-Insel: drei Schichten wie eine Torte, schwebt im Himmel
	var sh := BoxShape3D.new()
	sh.size = Vector3(43.0, 1.4, 31.0)
	var top := _body(Vector3(0, -0.7, 0), sh)
	_mesh(top, Look.rbox(Vector3(43.0, 1.4, 31.0), 0.5), WALL)
	deco(Vector3(0, -1.95, 0), Vector3(41.4, 1.3, 29.4), TRIM, 0.5)
	deco(Vector3(0, -3.1, 0), Vector3(38.6, 1.2, 26.6), Look.PINK, 0.5)
	deco(Vector3(0, -4.1, 0), Vector3(34.0, 1.0, 22.0), Look.YELLOW, 0.45)
	# Böden: Schachbrett in der Raumfarbe
	for r in ROOMS:
		var rect: Rect2 = ROOMS[r]
		var look: Array = ROOM_LOOK[r]
		var mi := MeshInstance3D.new()
		mi.mesh = Look.box(Vector3(rect.size.x, 0.02, rect.size.y))
		mi.material_override = Look.checker(look[0], look[1], 1.0)
		mi.position = Vector3(rect.position.x + rect.size.x * 0.5, 0.011, rect.position.y + rect.size.y * 0.5)
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mi)
	# Riesige Bleistifte als Deko an den Inselecken
	var i := 0
	for p in [Vector3(-20.9, 0, -14.9), Vector3(20.9, 0, -14.9), Vector3(-20.9, 0, 14.9), Vector3(20.9, 0, 14.9)]:
		var col: Color = [Look.YELLOW, Look.PINK, Look.BLUE, Look.GREEN][i]
		mesh_at(Look.cyl(0.28, 0.28, 2.6), col, p + Vector3(0, 1.3, 0))
		mesh_at(Look.cyl(0.02, 0.28, 0.6), Color("ffe6cc"), p + Vector3(0, 2.9, 0))
		mesh_at(Look.cyl(0.0, 0.1, 0.2), DARK, p + Vector3(0, 3.12, 0), Vector3.ZERO, Vector3.ONE, false)
		i += 1


func _build_walls() -> void:
	# Aussenwände
	wall_x(-14.0, -20, 20)
	wall_x(14.0, -20, 20)
	wall_z(-20.0, -14, 14)
	wall_z(20.0, -14, 14)
	# Nordräume
	wall_x_doors(-5.0, -20, -2, [[NORTH_DOORS["Meetingraum A"], "Meetingraum A"], [NORTH_DOORS["Meetingraum B"], "Meetingraum B"]])
	wall_x_doors(-5.0, -2, 7, [[NORTH_DOORS["Chefbüro"], "Chefbüro"]], true)
	wall_x_doors(-5.0, 7, 20, [[NORTH_DOORS["Küche"], "Küche"]])
	wall_z(-11.0, -14, -5)
	glass_z(-2.0, -14, -5)
	glass_z(7.0, -14, -5)
	# Südräume
	var south: Array = []
	for r in SOUTH_DOORS:
		south.append([SOUTH_DOORS[r], r])
	wall_x_doors(8.0, -20, 20, south)
	wall_z(-8.0, 8, 14)
	wall_z(4.0, 8, 14)
	wall_z(12.0, 8, 14)


# ======================================================================
# Räume
# ======================================================================

func _build_open_office() -> void:
	var did := 0
	var ci := 0
	for c in COLS:
		var accent: Color = Look.CANDY[ci % Look.CANDY.size()]
		ci += 1
		for r in ROWS:
			# Trennwand zwischen den gegenüberliegenden Tischen
			furn(c, r, Vector3(1.9, 1.25, 0.16), accent.lightened(0.25), 0.07)
			for side in [-1.0, 1.0]:
				var dz: float = r + side * 0.5
				table(c, dz, 1.7, 0.8, 0.77, WALL, SOFT)
				var seat_z: float = r + side * 1.3
				var yaw := PI if side < 0.0 else 0.0   # Blick zum Tisch
				var aisle_z := -3.7 if seat_z < -1.0 else (1.2 if seat_z < 3.4 else 6.6)
				var sid := add_spot("desk", Vector3(c, 0, seat_z), yaw, line_pt(c, aisle_z), "Grossraumbüro", true)
				chair(Vector3(c, 0, seat_z + side * 0.05), yaw, accent)
				_cushion_for(sid)
				# Bildschirm, Tastatur, Tasse, Tacker
				var mz: float = r + side * 0.26
				_monitor(c, mz, side)
				deco(Vector3(c, 0.8, r + side * 0.68), Vector3(0.5, 0.05, 0.17), SOFT.lightened(0.3), 0.02)
				mesh_at(Look.cyl(0.06, 0.05, 0.11), Look.CANDY[(did * 3) % Look.CANDY.size()], Vector3(c - 0.62, 0.83, dz + side * 0.1))
				var postit := Node3D.new()
				postit.position = Vector3(c, 1.15, mz + side * 0.06)
				add_child(postit)
				for i in 9:
					Look.part(postit, Look.box(Vector3(0.13, 0.13, 0.012)), Look.YELLOW if i % 3 else Look.PINK,
						Vector3(-0.3 + (i % 5) * 0.15, -0.12 + int(i / 5) * 0.2 + randf_range(-0.04, 0.04), 0),
						Vector3(0, 0, randf_range(-0.4, 0.4)), Vector3.ONE, false, false)
				postit.visible = false
				var stapler := deco(Vector3(c + 0.62, 0.83, dz), Vector3(0.26, 0.11, 0.11), Look.RED, 0.03)
				spots[sid]["desk"] = did
				desks.append({"id": did, "pos": Vector3(c, 0, dz), "seat": sid, "stapler": true, "stapler_node": stapler,
					"stapler_pos": Vector3(c + 1.05, 0, seat_z), "postit_node": postit, "owner": null})
				did += 1
	# Pflanzen und Wasserspender
	for p in [Vector2(-19.3, -1.0), Vector2(-19.3, 4.4), Vector2(19.3, -1.0), Vector2(19.3, 6.9), Vector2(-19.3, 7.3)]:
		plant(p.x, p.y)
	var wc := round_body(Vector3(19.35, 0, 3.2), 0.3, 1.5)
	Look.part(wc, Look.rbox(Vector3(0.5, 1.0, 0.5), 0.1), WALL, Vector3(0, -0.25, 0), Vector3.ZERO, Vector3.ONE, true, false)
	Look.part(wc, Look.capsule(0.2, 0.6), Look.BLUE.lightened(0.3), Vector3(0, 0.5, 0), Vector3.ZERO, Vector3.ONE, true, false)
	add_spot("chat", Vector3(18.4, 0, 2.6), -PI / 2, line_pt(18.5, 1.2), "Grossraumbüro")
	add_spot("chat", Vector3(18.4, 0, 3.8), -PI / 2, line_pt(18.5, 1.2), "Grossraumbüro")


func _build_meeting(room: String, cx: float) -> void:
	var accent := room_color(room)
	var inner := _door_north(room)
	var nl := _pt(Vector3(cx - 3.3, 0, -7.4))
	var fl := _pt(Vector3(cx - 3.3, 0, -12.5))
	var nr := _pt(Vector3(cx + 3.3, 0, -7.4))
	var fr := _pt(Vector3(cx + 3.3, 0, -12.5))
	_link(inner, nl)
	_link(nl, fl)
	_link(inner, nr)
	_link(nr, fr)
	table(cx, -10.0, 5.0, 2.0, 0.75, WALL, accent.lightened(0.35))
	var kind := "meetA" if room.ends_with("A") else "meetB"
	for dx in [-1.8, 0.0, 1.8]:
		var near := add_spot(kind, Vector3(cx + dx, 0, -8.5), 0.0, inner, room, true)
		chair(Vector3(cx + dx, 0, -8.5), 0.0, accent)
		_cushion_for(near)
		var far := add_spot(kind, Vector3(cx + dx, 0, -11.5), PI, fl if dx <= 0.0 else fr, room, true)
		chair(Vector3(cx + dx, 0, -11.5), PI, accent)
		_cushion_for(far)
	# Whiteboard auf Beinen (Westseite) und Bildschirm (Ostseite)
	var wb := prop(Vector3(cx - 4.05, 0.95, -10.0), Vector3(0.12, 1.9, 2.5), WALL, 0.05)
	_mesh(wb, Look.rbox(Vector3(0.16, 0.14, 2.6), 0.05), accent, Vector3(0, 0.9, 0))
	signboard(Vector3(cx - 3.97, 1.2, -10.0), "SYNERGIE!!" if kind == "meetA" else "Q4: MEHR\nPUDDING", Look.PINK, 34, false, PI / 2)
	var tv := prop(Vector3(cx + 4.05, 0.95, -10.0), Vector3(0.12, 1.9, 2.3), DARK, 0.05)
	var scr := MeshInstance3D.new()
	scr.mesh = Look.box(Vector3(0.012, 1.3, 2.0))
	scr.material_override = Look.flat(Color("bfe6f5"), false, 1.0, 0.5)
	scr.position = Vector3(-0.066, 0.15, 0)
	tv.add_child(scr)
	signboard(Vector3(cx + 3.97, 1.15, -10.0), "UMSATZ\n↗ ↗ ↗" if kind == "meetA" else "AGENDA\n1. Kaffee\n2. Kaffee", Look.INK, 30, false, -PI / 2)
	plant(cx + 3.9, -13.2)


func _build_boss_office() -> void:
	var inner := _door_north("Chefbüro")
	var side_n := _pt(Vector3(0.0, 0, -8.0))
	var side_s := _pt(Vector3(0.0, 0, -12.8))
	_link(inner, side_n)
	_link(side_n, side_s)
	table(BOSS_DESK.x, BOSS_DESK.z, 2.6, 1.1, 0.78, Look.YELLOW, Look.ORANGE)
	var bc := add_spot("boss_chair", Vector3(2.5, 0, -12.8), PI, side_s, "Chefbüro", true)
	chair(Vector3(2.5, 0, -12.85), PI, Look.PURPLE, true)
	_cushion_for(bc)
	for dx in [-0.8, 0.8]:
		var v := add_spot("visitor", Vector3(2.5 + dx, 0, -9.6), 0.0, inner, "Chefbüro", true)
		chair(Vector3(2.5 + dx, 0, -9.6), 0.0, Look.ORANGE.lightened(0.2))
		_cushion_for(v)
	_monitor(2.5, -11.55, -1.0, 0.78)
	mesh_at(Look.cyl(0.1, 0.09, 0.16), Look.WHITE, Vector3(3.5, 0.86, -11.3))  # "Bester Chef"-Tasse
	signboard(Vector3(2.5, 2.3, -13.3), "BESTER CHEF\nDER WELT", Look.YELLOW, 50)
	# Schrank mit Pokal
	furn(6.1, -13.3, Vector3(1.2, 1.2, 0.7), Look.ORANGE.lightened(0.25), 0.1)
	mesh_at(Look.cyl(0.12, 0.05, 0.22), Look.YELLOW, Vector3(6.1, 1.35, -13.3))
	mesh_at(Look.cyl(0.1, 0.14, 0.06), Look.YELLOW, Vector3(6.1, 1.23, -13.3))
	plant(-1.2, -13.1)
	# Überraschung (unsichtbar bis zum Streich)
	boss_poop = Node3D.new()
	boss_poop.position = BOSS_DESK + Vector3(-0.6, 0.78, 0.15)
	add_child(boss_poop)
	for i in 3:
		Look.part(boss_poop, Look.sphere(0.17 - i * 0.045), Color("8a5a2b"), Vector3(0, 0.07 + i * 0.11, 0), Vector3.ZERO, Vector3(1, 0.7, 1))
	boss_poop.visible = false


func _build_kitchen() -> void:
	var inner := _door_north("Küche")
	table(13.5, -13.4, 11.0, 0.8, 0.9, WALL, Look.YELLOW.lightened(0.35))
	# Spülbecken
	deco(Vector3(13.5, 0.91, -13.4), Vector3(0.9, 0.05, 0.5), Look.BLUE.lightened(0.5), 0.02)
	mesh_at(Look.cyl(0.03, 0.03, 0.3), DARK, Vector3(13.5, 1.05, -13.7))
	# Kaffeemaschine
	deco(COFFEE_POS + Vector3(0, 1.27, -0.45), Vector3(0.66, 0.74, 0.5), Look.RED, 0.12)
	deco(COFFEE_POS + Vector3(0, 1.2, -0.2), Vector3(0.4, 0.3, 0.05), DARK, 0.02)
	mesh_at(Look.cyl(0.07, 0.06, 0.12), Look.WHITE, COFFEE_POS + Vector3(0, 0.97, -0.12))
	signboard(COFFEE_POS + Vector3(0, 2.15, -0.45), "KAFFEE", Look.YELLOW, 40)
	add_spot("coffee", COFFEE_POS + Vector3(0, 0, 0.5), 0.0, inner, "Küche")
	add_spot("coffee", COFFEE_POS + Vector3(0.9, 0, 1.4), 0.6, inner, "Küche")
	add_spot("coffee", COFFEE_POS + Vector3(1.6, 0, 2.3), 0.6, inner, "Küche")
	# Mikrowelle, Wasserkocher
	deco(Vector3(16.5, 1.12, -13.45), Vector3(0.7, 0.42, 0.45), SOFT, 0.06)
	deco(Vector3(16.42, 1.12, -13.22), Vector3(0.4, 0.28, 0.02), DARK, 0.01, false)
	mesh_at(Look.cyl(0.1, 0.13, 0.28), Look.BLUE, Vector3(8.7, 1.05, -13.45))
	# Kühlschrank
	var fr := furn(FRIDGE_POS.x, FRIDGE_POS.z, Vector3(0.9, 1.9, 1.0), Look.GREEN.lightened(0.45), 0.16)
	_mesh(fr, Look.rbox(Vector3(0.06, 0.5, 0.08), 0.03), DARK, Vector3(-0.47, 0.25, 0.3))
	signboard(FRIDGE_POS + Vector3(-0.47, 1.05, -0.1), "PUDDING\nNICHT ESSEN!\n– Reto", Look.PINK, 22, false, -PI / 2)
	add_spot("snack", FRIDGE_POS + Vector3(-1.1, 0, 0), -PI / 2, inner, "Küche")
	add_spot("snack", FRIDGE_POS + Vector3(-1.2, 0, 1.2), -PI / 2 - 0.4, inner, "Küche")
	# Runder Stehtisch
	var st := round_body(Vector3(14.0, 0, -9.5), 0.75, 1.05)
	Look.part(st, Look.cyl(0.75, 0.75, 0.1), WALL, Vector3(0, 0.475, 0), Vector3.ZERO, Vector3.ONE, true, false)
	Look.part(st, Look.cyl(0.1, 0.1, 0.9), DARK, Vector3(0, -0.02, 0), Vector3.ZERO, Vector3.ONE, true, false)
	Look.part(st, Look.cyl(0.4, 0.46, 0.08), DARK, Vector3(0, -0.485, 0), Vector3.ZERO, Vector3.ONE, true, false)
	var a := add_spot("chat", Vector3(12.5, 0, -9.5), -PI / 2, inner, "Küche")
	add_spot("chat", Vector3(15.5, 0, -9.5), PI / 2, inner, "Küche")
	add_spot("chat", Vector3(14.0, 0, -8.3), 0.0, inner, "Küche")
	add_spot("chat", Vector3(14.0, 0, -10.7), PI, spots[a]["point"], "Küche")
	plant(7.9, -6.0)


func _build_south() -> void:
	# Garderobe
	var g := _door_south("Garderobe")
	for i in 5:
		var lk := furn(-19.45, 9.0 + i * 1.0, Vector3(0.6, 1.9, 0.9), Look.BLUE.lightened(0.35) if i != 2 else Look.YELLOW, 0.12)
		_mesh(lk, Look.rbox(Vector3(0.05, 0.3, 0.07), 0.02), DARK, Vector3(0.31, 0.2, 0.25))
	signboard(LOCKER_POS + Vector3(-0.3, 2.35, 0), "DEIN SPIND", Look.YELLOW, 36)
	var k := 0
	for x in [-15.0, -12.5, -10.0]:
		var rk := round_body(Vector3(x, 0, 13.3), 0.28, 1.9)
		Look.part(rk, Look.cyl(0.05, 0.05, 1.9), DARK, Vector3.ZERO, Vector3.ZERO, Vector3.ONE, true, false)
		Look.part(rk, Look.cyl(0.22, 0.26, 0.08), DARK, Vector3(0, -0.91, 0), Vector3.ZERO, Vector3.ONE, true, false)
		Look.part(rk, Look.capsule(0.2, 0.8), Look.CANDY[(k * 3 + 1) % Look.CANDY.size()], Vector3(0.1, 0.35, -0.08), Vector3.ZERO, Vector3.ONE, true, false)
		k += 1
	add_spot("chat", Vector3(-13.0, 0, 11.0), 0.0, g, "Garderobe")

	# Empfang mit Lift
	var e := _door_south("Empfang")
	var el := _pt(Vector3(-5.0, 0, 10.0))
	var er := _pt(Vector3(1.0, 0, 10.0))
	_link(e, el)
	_link(e, er)
	table(-2.0, 11.0, 3.0, 0.8, 1.1, WALL, Look.PINK.lightened(0.3))
	var rs := _pt(Vector3(1.0, 0, 12.3))
	_link(er, rs)
	add_spot("reception", Vector3(-2.0, 0, 12.3), 0.0, rs, "Empfang", true)
	chair(Vector3(-2.0, 0, 12.35), 0.0, Look.PINK)
	for lx in [-6.0, 2.5]:
		deco(Vector3(lx, 1.1, 13.82), Vector3(2.0, 2.2, 0.2), TRIM, 0.1)
		deco(Vector3(lx - 0.41, 1.02, 13.72), Vector3(0.78, 1.9, 0.08), SOFT, 0.03)
		deco(Vector3(lx + 0.41, 1.02, 13.72), Vector3(0.78, 1.9, 0.08), SOFT, 0.03)
		signboard(Vector3(lx, 2.6, 13.75), "LIFT", Look.WHITE, 36)
	add_spot("lift", Vector3(-6.0, 0, 13.0), 0.0, el, "Empfang")
	add_spot("lift", Vector3(-5.2, 0, 12.6), 0.0, el, "Empfang")
	signboard(Vector3(-2.0, 2.7, 14.0), "MUNCLER AG", Look.YELLOW, 64)
	# Ballone am Empfang
	var bi := 0
	for off in [Vector3(-0.25, 2.15, 0), Vector3(0.2, 2.4, 0.1), Vector3(0.0, 1.95, -0.2)]:
		var col: Color = [Look.PINK, Look.BLUE, Look.YELLOW][bi]
		bi += 1
		mesh_at(Look.sphere(0.24), col, Vector3(-0.75, 0, 11.0) + off, Vector3.ZERO, Vector3(1, 1.15, 1))
		mesh_at(Look.cyl(0.008, 0.008, off.y - 1.1), DARK, Vector3(-0.75 + off.x * 0.5, 1.1 + (off.y - 1.1) * 0.5, 11.0 + off.z * 0.5),
			Vector3(off.z * 0.4, 0, -off.x * 0.4), Vector3.ONE, false)
	plant(3.3, 13.2)
	plant(-7.3, 13.2)

	# WC mit Kabinen
	var w := _door_south("WC")
	for x in [5.0, 7.0, 9.0, 11.0]:
		prop(Vector3(x, 0.75, 12.6), Vector3(0.14, 1.5, 2.4), Look.TEAL.lightened(0.45), 0.06)
	for x in [6.0, 8.0, 10.0]:
		add_spot("wc", Vector3(x, 0, 12.6), PI, w, "WC")
		var t := round_body(Vector3(x, 0, 13.4), 0.27, 0.45)
		Look.part(t, Look.cyl(0.27, 0.2, 0.45), WALL, Vector3.ZERO, Vector3.ZERO, Vector3.ONE, true, false)
		Look.part(t, Look.rbox(Vector3(0.5, 0.45, 0.16), 0.06), WALL, Vector3(0, 0.3, 0.27), Vector3.ZERO, Vector3.ONE, true, false)
	var sink := furn(11.45, 9.5, Vector3(0.6, 0.9, 1.8), WALL, 0.1)
	_mesh(sink, Look.rbox(Vector3(0.4, 0.05, 0.6), 0.02), Look.BLUE.lightened(0.5), Vector3(0, 0.46, -0.45))
	_mesh(sink, Look.rbox(Vector3(0.4, 0.05, 0.6), 0.02), Look.BLUE.lightened(0.5), Vector3(0, 0.46, 0.45))

	# Kopierraum
	var kp := _door_south("Kopierraum")
	var cp := furn(16.0, 13.3, Vector3(1.3, 1.1, 0.8), WALL, 0.1)
	_mesh(cp, Look.rbox(Vector3(1.1, 0.08, 0.66), 0.03), DARK, Vector3(0, 0.58, 0))
	_mesh(cp, Look.rbox(Vector3(0.5, 0.06, 0.3), 0.02), WALL, Vector3(-0.2, 0.1, -0.5))
	_mesh(cp, Look.rbox(Vector3(0.25, 0.08, 0.02), 0.01), Look.GREEN, Vector3(0.4, 0.3, -0.41), false, 0.8)
	add_spot("copy", Vector3(16.0, 0, 12.3), PI, kp, "Kopierraum")
	add_spot("copy", Vector3(17.4, 0, 12.0), PI + 0.5, kp, "Kopierraum")
	var shelf := furn(19.45, 11.0, Vector3(0.6, 1.5, 2.5), SOFT, 0.08)
	for j in 6:
		_mesh(shelf, Look.rbox(Vector3(0.3, 0.42, 0.16), 0.03), Look.CANDY[j % Look.CANDY.size()], Vector3(-0.2, 0.3, -0.9 + j * 0.36))
		_mesh(shelf, Look.rbox(Vector3(0.3, 0.42, 0.16), 0.03), Look.CANDY[(j + 3) % Look.CANDY.size()], Vector3(-0.2, -0.3, -0.9 + j * 0.36))
	# Papierstapel
	deco(Vector3(13.0, 0.2, 13.2), Vector3(0.6, 0.4, 0.45), WALL, 0.03)
	deco(Vector3(13.05, 0.5, 13.22), Vector3(0.6, 0.2, 0.45), WALL, 0.03)


func _build_signs() -> void:
	for r in NORTH_DOORS:
		signboard(Vector3(NORTH_DOORS[r], 2.5, -5.0), r.to_upper(), room_color(r).lightened(0.15), 60)
	for r in SOUTH_DOORS:
		signboard(Vector3(SOUTH_DOORS[r], 2.5, 8.0), r.to_upper(), room_color(r).lightened(0.15), 60)


# ======================================================================
# Sicht: Du siehst nur in den Raum, in dem du bist (und durch Türen und Glas)
# ======================================================================

func _build_lids() -> void:
	if Net.dedicated:
		return
	# Getönte Glasdecke auf Wandhöhe: Möbel schimmern durch, Figuren und Streiche darunter sind versteckt
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.albedo_color = Color(0.36, 0.32, 0.5, 0.5)
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	for r in ROOMS:
		var rect: Rect2 = ROOMS[r]
		var lid := MeshInstance3D.new()
		lid.mesh = Look.box(Vector3(rect.size.x - 0.42, 0.04, rect.size.y - 0.42))
		lid.material_override = m
		lid.position = Vector3(rect.position.x + rect.size.x * 0.5, 1.63, rect.position.y + rect.size.y * 0.5)
		lid.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		lid.visible = false
		add_child(lid)
		lids[r] = lid
		revealed[r] = true


func _doors_of(room: String) -> Array:
	var out: Array = []
	for r in NORTH_DOORS:
		if room == r or room == "Grossraumbüro":
			out.append(Vector2(NORTH_DOORS[r], -5.0))
	for r in SOUTH_DOORS:
		if room == r or room == "Grossraumbüro":
			out.append(Vector2(SOUTH_DOORS[r], 8.0))
	return out


## Legt fest, welche Räume von pos aus sichtbar sind. everything = alles zeigen (Menü, Zuschauer).
func update_view(pos: Vector3, everything: bool) -> void:
	var p2 := Vector2(pos.x, pos.z)
	var here := room_at(pos)
	for r in ROOMS:
		var show: bool = everything or r == here
		if not show and r == "Chefbüro":
			show = (ROOMS[r] as Rect2).grow(2.2).has_point(p2)   # Glaswände: von nah sieht man hinein
		if not show:
			for d in _doors_of(r):
				if p2.distance_to(d) < 1.8:
					show = true
					break
		revealed[r] = show
		if lids.has(r):
			lids[r].visible = not show
	# Vorbereitete Streiche sieht man nur in Räumen, in die man hineinsieht
	for sid in cushions:
		cushions[sid].visible = _cushion_on.get(sid, false) and is_revealed(spots[sid]["pos"])
	for d in desks:
		d["postit_node"].visible = _postit_on.get(d["id"], false) and is_revealed(d["pos"])
	boss_poop.visible = poop_on and revealed["Chefbüro"]


func is_revealed(pos: Vector3) -> bool:
	var r := room_at(pos)
	return r == "" or revealed.get(r, true)


func set_postit(desk_id: int, on: bool) -> void:
	_postit_on[desk_id] = on
	desks[desk_id]["postit_node"].visible = on and is_revealed(desks[desk_id]["pos"])


func set_stapler(desk_id: int, on: bool) -> void:
	desks[desk_id]["stapler"] = on
	desks[desk_id]["stapler_node"].visible = on


func set_cushion(spot_id: int, on: bool) -> void:
	_cushion_on[spot_id] = on
	if cushions.has(spot_id):
		cushions[spot_id].visible = on and is_revealed(spots[spot_id]["pos"])


func set_poop(on: bool) -> void:
	poop_on = on
	boss_poop.visible = on and revealed.get("Chefbüro", true)
