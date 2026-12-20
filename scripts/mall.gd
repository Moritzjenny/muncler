extends Node3D
## Das Einkaufszentrum «Muncler Center»: Läden mit hohen Regalen, eine Halle mit Brunnen,
## Eingang mit Diebstahlsicherung, WC, Café und draussen der Parkplatz. Alles kantig (Lowpoly)
## und in gedämpften Farben. Wände und Decke sind voll hoch: Die Kamera hängt hinter der Figur,
## zwischen den Regalen kann man sich verstecken.
##
## Grundriss (von oben, Norden = -z, Süden = +z):
##   Norden:  Elektronik | Mode (mit Umkleiden) | Drogerie | Supermarkt
##   Mitte:   Halle mit Brunnen, Bänken und Säulen
##   Süden:   Spielwaren | Eingang (Türen, Diebstahlsicherung, Security) | WC | Café
##   draussen: Parkplatz (wer mit Ware hier ankommt, hat sie «rausgebracht»)
##
## Laufen: ein feines Raster aus Wegpunkten (AStar3D), ausgerechnet aus den Grundflächen aller
## Hindernisse. «Spots» sind Orte, an denen jemand etwas tut (Regal, Kasse, Bank, Kabine …).
## Grafik: Alle festen Teile werden zu wenigen grossen Meshes zusammengefasst (schnell, auch auf dem Handy).
## Regel: Alles, woran man anstösst, ist auch sichtbar (keine unsichtbaren Hindernisse).

const WALL_H := 3.4
const CEIL_Y := 3.45
const WALL_T := 0.3
const GRID := 0.5                  # Abstand der Wegpunkte
const GRID_X0 := -20.75
const GRID_Z0 := -13.75
const GRID_NX := 84
const GRID_NZ := 73
const CLEAR := 0.42                # so viel Platz braucht eine Figur
const DOOR_Z := 14.0               # Aussenwand mit dem Eingang
const DOOR_X0 := -6.6              # Türöffnung von … bis
const DOOR_X1 := -2.4
const GATE_Z := 13.35              # Diebstahlsicherung (Säulen links und rechts der Durchgänge)
const OUTSIDE_Z := 14.45           # ab hier ist man draussen
const FOUNTAIN := Vector3(0, 0, 0.5)
const ENTRY_IN := Vector3(-4.5, 0, 11.6)
const ENTRY_OUT := Vector3(-4.5, 0, 16.0)

const ROOMS := {
	"Halle": Rect2(-20, -5, 40, 11),
	"Elektronik": Rect2(-20, -14, 12, 9),
	"Mode": Rect2(-8, -14, 11, 9),
	"Drogerie": Rect2(3, -14, 8, 9),
	"Supermarkt": Rect2(11, -14, 9, 9),
	"Spielwaren": Rect2(-20, 6, 11, 8),
	"Eingang": Rect2(-9, 6, 9, 8),
	"WC": Rect2(0, 6, 6, 8),
	"Café": Rect2(6, 6, 14, 8),
	"Parkplatz": Rect2(-21, 14, 42, 8.6),
}
## Pro Raum: zwei Bodenfarben (Schachbrett) und eine Akzentfarbe (Schilder, Karte)
const ROOM_LOOK := {
	"Halle": [Color("e6e1d8"), Color("dcd6cb"), Color("b3aacb")],
	"Elektronik": [Color("dde3e8"), Color("d2d9e0"), Color("9bbcd3")],
	"Mode": [Color("ebe0e3"), Color("e2d4d8"), Color("d9a3b3")],
	"Drogerie": [Color("e3e8e4"), Color("d7dfd9"), Color("a2c4ad")],
	"Supermarkt": [Color("ebe5d6"), Color("e2dac6"), Color("e3c98e")],
	"Spielwaren": [Color("e9e1d6"), Color("e0d5c6"), Color("dcb08f")],
	"Eingang": [Color("e4e1e9"), Color("d9d5e0"), Color("b3aacb")],
	"WC": [Color("dfe7e5"), Color("d2dddb"), Color("98c2ba")],
	"Café": [Color("e8ddd2"), Color("dccfc1"), Color("c9a07a")],
	"Parkplatz": [Color("8d8a92"), Color("878490"), Color("8f9bb0")],
}
## Ware: Preis in Franken, gesichert (Etikett: piepst am Ausgang, wenn nicht bezahlt), Platz in der Tasche (1–4).
## Was 4 Platz braucht (Fernseher), passt nicht heimlich in die Tasche: nur über den Wagen und die Kasse.
const ITEMS := {
	"kaugummi": {"name": "Kaugummi", "value": 3, "tag": false, "color": Color("d9a3b3"), "vol": 1},
	"schoggi": {"name": "Schoggi", "value": 4, "tag": false, "color": Color("8a6550"), "vol": 1},
	"kaese": {"name": "Käse", "value": 12, "tag": false, "color": Color("e3c98e"), "vol": 1},
	"wein": {"name": "Wein", "value": 25, "tag": true, "color": Color("8e4c5c"), "vol": 2},
	"klopapier": {"name": "Klopapier", "value": 9, "tag": false, "color": Color("f2efe9"), "vol": 3},
	"batterien": {"name": "Batterien", "value": 8, "tag": false, "color": Color("98c2ba"), "vol": 1},
	"kopfhoerer": {"name": "Kopfhörer", "value": 110, "tag": true, "color": Color("5f6b80"), "vol": 1},
	"handy": {"name": "Handy", "value": 320, "tag": true, "color": Color("3e4452"), "vol": 1},
	"konsole": {"name": "Spielkonsole", "value": 280, "tag": true, "color": Color("e9e6f0"), "vol": 3},
	"fernseher": {"name": "Fernseher", "value": 480, "tag": true, "color": Color("3a3946"), "vol": 4},
	"muetze": {"name": "Mütze", "value": 25, "tag": false, "color": Color("d48e8a"), "vol": 1},
	"sonnenbrille": {"name": "Sonnenbrille", "value": 45, "tag": false, "color": Color("4a4a58"), "vol": 1},
	"jacke": {"name": "Jacke", "value": 95, "tag": true, "color": Color("9bbcd3"), "vol": 2},
	"turnschuhe": {"name": "Turnschuhe", "value": 90, "tag": true, "color": Color("e9e6f0"), "vol": 2},
	"kissen": {"name": "Riesenkissen", "value": 19, "tag": false, "color": Color("b3aacb"), "vol": 3},
	"lippenstift": {"name": "Lippenstift", "value": 22, "tag": false, "color": Color("c26a7a"), "vol": 1},
	"parfum": {"name": "Parfum", "value": 75, "tag": true, "color": Color("b3aacb"), "vol": 1},
	"shampoo": {"name": "Shampoo", "value": 6, "tag": false, "color": Color("a2c4ad"), "vol": 1},
	"teddy": {"name": "Teddy", "value": 30, "tag": false, "color": Color("c9a07a"), "vol": 2},
	"lego": {"name": "Bausteine", "value": 60, "tag": true, "color": Color("dcb08f"), "vol": 2},
	"ball": {"name": "Ball", "value": 20, "tag": false, "color": Color("d48e8a"), "vol": 2},
}
## Kameras an der Decke: [Ort, Blickziel]. Sehen alles in ihrem Kegel, was nicht verdeckt ist.
const CAMERAS := [
	[Vector3(-19.5, 3.1, -5.5), Vector3(-13.0, 0.0, -11.0)],
	[Vector3(2.5, 3.1, -5.5), Vector3(-3.5, 0.0, -10.5)],
	[Vector3(3.5, 3.1, -13.5), Vector3(8.5, 0.0, -8.0)],
	[Vector3(19.5, 3.1, -13.5), Vector3(14.0, 0.0, -8.0)],
	[Vector3(-19.5, 3.1, 13.5), Vector3(-14.0, 0.0, 9.0)],
	[Vector3(-8.6, 3.1, 13.6), Vector3(-4.0, 0.0, 9.0)],
	[Vector3(19.5, 3.1, -4.5), Vector3(10.0, 0.0, 1.0)],
]
const CAM_RANGE := 12.0
const CAM_HALF := 0.72          # halber Öffnungswinkel (Bogenmass)

const WALL := Color("ece8e1")
const FACADE := Color("d9d3c9")
const TRIM := Color("b3aacb")
const DARK := Color("5d5868")
const SHELF := Color("d8d2c8")
const WOOD := Color("c9ab8c")
const GLASS := Color("a9c4d6")

var astar := AStar3D.new()
var spots: Array = []          # {id, kind, pos, yaw, room, seat, occupant, point, item}
var by_kind := {}              # kind -> [spot-ids]
var hall_points: Array = []    # freie Orte in der Halle (zum Herumschlendern)
var gate_lights: Array = []    # leuchten beim Alarm
var _alarm_t := 0.0
var doors_closed := false      # Alarm: Die Schiebetüren gehen zu
var _door_t := 0.0
var _door_f := 0.0             # 0 offen … 1 zu
var _door_body: StaticBody3D
var _door_l: Node3D
var _door_r: Node3D

var _blocks: Array = []        # Grundflächen aller Hindernisse (Rect2 in x/z)
var _bucket := {}              # Vector2i -> [Index in _blocks]
var _grid := {}                # Vector2i -> Wegpunkt
var _next_pt := 0
# Zusammengefasste Grafik
var _bv := PackedVector3Array()
var _bn := PackedVector3Array()
var _bc := PackedColorArray()
var _lv := PackedVector3Array()
var _ln := PackedVector3Array()
var _lc := PackedColorArray()
var _lamp := false


func _ready() -> void:
	_build_island()
	_build_shell()
	_build_hall()
	_build_electronics()
	_build_fashion()
	_build_drugstore()
	_build_market()
	_build_toys()
	_build_entrance()
	_build_wc()
	_build_cafe()
	_build_parking()
	_build_cameras()
	_build_grid()
	_link_spots()
	_flush()


func room_color(room: String) -> Color:
	return ROOM_LOOK.get(room, ROOM_LOOK["Halle"])[2]


func room_at(p: Vector3) -> String:
	for r in ROOMS:
		if r == "Halle":
			continue
		if (ROOMS[r] as Rect2).has_point(Vector2(p.x, p.z)):
			return r
	if (ROOMS["Halle"] as Rect2).has_point(Vector2(p.x, p.z)):
		return "Halle"
	return ""


func is_outside(p: Vector3) -> bool:
	return p.z > OUTSIDE_Z


## Liegt p im Durchgang beim Eingang (zwischen den Säulen der Diebstahlsicherung)?
func in_gate(p: Vector3) -> bool:
	return p.x > DOOR_X0 and p.x < DOOR_X1 and p.z > GATE_Z - 0.6 and p.z < DOOR_Z + 0.4


# ======================================================================
# Bauhilfen: Kollision, Hindernis fürs Laufen, Grafik (zusammengefasst)
# ======================================================================

## Fester Quader: Kollision (Ebene 1 blockiert Figuren und Blicke, 16 nur Figuren) und Grafik
func solid(c: Vector3, size: Vector3, color: Color, layer := 1, yaw := 0.0) -> void:
	var sb := StaticBody3D.new()
	sb.position = c
	sb.rotation.y = yaw
	sb.collision_layer = layer
	sb.collision_mask = 0
	var cs := CollisionShape3D.new()
	var sh := BoxShape3D.new()
	sh.size = size
	cs.shape = sh
	sb.add_child(cs)
	add_child(sb)
	var b := Basis(Vector3.UP, yaw)
	var ext := (b * Vector3(size.x, 0, size.z)).abs()
	if yaw != 0.0:
		ext = Vector3(absf(b.x.x) * size.x + absf(b.z.x) * size.z, 0, absf(b.x.z) * size.x + absf(b.z.z) * size.z)
	block(Rect2(c.x - ext.x * 0.5, c.z - ext.z * 0.5, ext.x, ext.z))
	if color.a > 0.0:
		box(c, size, color, b)


## Steht auf dem Boden (x, z = Mitte der Grundfläche)
func furn(x: float, z: float, size: Vector3, color: Color, layer := 1) -> void:
	solid(Vector3(x, size.y * 0.5, z), size, color, layer)


## Grundfläche als Hindernis fürs Laufen merken (ohne Kollision, z. B. für Rundes)
func block(r: Rect2) -> void:
	var i := _blocks.size()
	_blocks.append(r)
	for cx in range(floori(r.position.x / 4.0), floori(r.end.x / 4.0) + 1):
		for cz in range(floori(r.position.y / 4.0), floori(r.end.y / 4.0) + 1):
			var k := Vector2i(cx, cz)
			if not _bucket.has(k):
				_bucket[k] = []
			_bucket[k].append(i)


func round_solid(x: float, z: float, r: float, h: float, color: Color, segs := 8) -> void:
	var sb := StaticBody3D.new()
	sb.position = Vector3(x, h * 0.5, z)
	sb.collision_layer = 1
	sb.collision_mask = 0
	var cs := CollisionShape3D.new()
	var sh := CylinderShape3D.new()
	sh.radius = r
	sh.height = h
	cs.shape = sh
	sb.add_child(cs)
	add_child(sb)
	block(Rect2(x - r * 0.85, z - r * 0.85, r * 1.7, r * 1.7))
	cyl(Vector3(x, 0, z), r, r, h, color, segs)


func _tri(a: Vector3, b: Vector3, c: Vector3, n: Vector3, col: Color) -> void:
	# Godot: Vorderseite im Uhrzeigersinn (von aussen gesehen)
	if (b - a).cross(c - a).dot(n) > 0.0:
		var t := b
		b = c
		c = t
	if _lamp:
		_lv.append_array(PackedVector3Array([a, b, c]))
		_ln.append_array(PackedVector3Array([n, n, n]))
		_lc.append_array(PackedColorArray([col, col, col]))
	else:
		_bv.append_array(PackedVector3Array([a, b, c]))
		_bn.append_array(PackedVector3Array([n, n, n]))
		_bc.append_array(PackedColorArray([col, col, col]))


## Quader nur als Grafik (Mitte c, Grösse s, gedreht um b)
func box(c: Vector3, s: Vector3, col: Color, b := Basis.IDENTITY) -> void:
	if Net.dedicated:
		return
	var h := s * 0.5
	for axis in 3:
		var u := (axis + 1) % 3
		var v := (axis + 2) % 3
		for sgn in [-1.0, 1.0]:
			var n := Vector3.ZERO
			n[axis] = sgn
			var ps: Array = []
			for k in [[-1.0, -1.0], [1.0, -1.0], [1.0, 1.0], [-1.0, 1.0]]:
				var p := Vector3.ZERO
				p[axis] = sgn * h[axis]
				p[u] = k[0] * h[u]
				p[v] = k[1] * h[v]
				ps.append(c + b * p)
			var nn := (b * n).normalized()
			_tri(ps[0], ps[1], ps[2], nn, col)
			_tri(ps[0], ps[2], ps[3], nn, col)


## Zylinder/Kegel nur als Grafik (c = Mitte unten), kantig mit segs Seiten
func cyl(c: Vector3, rt: float, rb: float, h: float, col: Color, segs := 8) -> void:
	if Net.dedicated:
		return
	var top := c + Vector3(0, h, 0)
	for i in segs:
		var a0 := TAU * i / segs
		var a1 := TAU * (i + 1) / segs
		var d0 := Vector3(cos(a0), 0, sin(a0))
		var d1 := Vector3(cos(a1), 0, sin(a1))
		var b0 := c + d0 * rb
		var b1 := c + d1 * rb
		var t0 := top + d0 * rt
		var t1 := top + d1 * rt
		var mid := (d0 + d1).normalized()
		var n := (t1 - b0).cross(b1 - b0).normalized()
		if n.dot(mid) < 0.0:
			n = -n
		if rb > 0.001:
			_tri(b0, b1, t1, n, col)
			_tri(c, b1, b0, Vector3.DOWN, col)
		if rt > 0.001:
			_tri(b0, t1, t0, n, col)
			_tri(top, t0, t1, Vector3.UP, col)
		elif rb > 0.001:
			pass


## Kugel (kantig) nur als Grafik
func ball(c: Vector3, r: float, col: Color, scl := Vector3.ONE) -> void:
	if Net.dedicated:
		return
	var m: ArrayMesh = Look.sphere(r)
	var arr: Array = m.surface_get_arrays(0)
	var v: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
	var n: PackedVector3Array = arr[Mesh.ARRAY_NORMAL]
	for i in range(0, v.size() - 2, 3):
		var fn := Vector3(n[i].x / scl.x, n[i].y / scl.y, n[i].z / scl.z).normalized()
		_tri(c + v[i] * scl, c + v[i + 1] * scl, c + v[i + 2] * scl, fn, col)


## Aus allem Gesammelten die Meshes bauen
func _flush() -> void:
	if Net.dedicated:
		return
	for k in 2:
		var v: PackedVector3Array = _bv if k == 0 else _lv
		if v.is_empty():
			continue
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = v
		arr[Mesh.ARRAY_NORMAL] = _bn if k == 0 else _ln
		arr[Mesh.ARRAY_COLOR] = _bc if k == 0 else _lc
		var m := ArrayMesh.new()
		m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		var mi := MeshInstance3D.new()
		mi.mesh = m
		mi.material_override = Look.vcol(0.0 if k == 0 else 0.9)
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mi)
	_bv = PackedVector3Array()
	_bn = PackedVector3Array()
	_bc = PackedColorArray()
	_lv = PackedVector3Array()
	_ln = PackedVector3Array()
	_lc = PackedColorArray()


func sign_text(pos: Vector3, text: String, color: Color, size := 44, rot_y := 0.0, billboard := false) -> Label3D:
	if Net.dedicated:
		return null
	var l := Look.label3d(text, size, color, billboard)
	l.position = pos
	l.rotation.y = rot_y
	add_child(l)
	return l


func plant(x: float, z: float, big := false) -> void:
	var k := 1.35 if big else 1.0
	round_solid(x, z, 0.32 * k, 0.55 * k, Color("c9a07a"), 7)
	# Blätter: nur für die Kamera fest (Ebene 64), damit sie nicht hineinfährt
	var sb := StaticBody3D.new()
	sb.position = Vector3(x, 1.1 * k, z)
	sb.collision_layer = 64
	sb.collision_mask = 0
	var cs := CollisionShape3D.new()
	var sh := SphereShape3D.new()
	sh.radius = 0.55 * k
	cs.shape = sh
	sb.add_child(cs)
	add_child(sb)
	ball(Vector3(x, 0.95 * k, z), 0.42 * k, Color("8fb59a"))
	ball(Vector3(x + 0.2 * k, 1.3 * k, z + 0.05), 0.3 * k, Color("a2c4ad"))
	ball(Vector3(x - 0.22 * k, 1.22 * k, z - 0.1), 0.26 * k, Color("86a991"))


## Wand von (x0, z0) nach (x1, z1), achsenparallel, voll hoch
func wall(x0: float, z0: float, x1: float, z1: float, color := WALL) -> void:
	if x0 == x1:
		solid(Vector3(x0, WALL_H * 0.5, (z0 + z1) * 0.5), Vector3(WALL_T, WALL_H, absf(z1 - z0) + WALL_T), color)
	else:
		solid(Vector3((x0 + x1) * 0.5, WALL_H * 0.5, z0), Vector3(absf(x1 - x0) + WALL_T, WALL_H, WALL_T), color)


## Schaufenster entlang x bei z: Glas mit Sockel, darüber die Blende. doors = [[Mitte, halbe Breite], …]
func storefront(z: float, x0: float, x1: float, doors: Array, color: Color) -> void:
	var cur := x0
	var ds := doors.duplicate()
	ds.sort_custom(func(a, b): return a[0] < b[0])
	ds.append([x1 + 100.0, 0.0])
	for d in ds:
		var a := cur
		var b: float = minf(d[0] - d[1], x1)
		if b - a > 0.05:
			var mx := (a + b) * 0.5
			var w := b - a
			# Glas: blockiert Figuren, aber keine Blicke (Ebene 16)
			solid(Vector3(mx, 1.3, z), Vector3(w, 2.6, 0.16), Color(0, 0, 0, 0), 16)
			box(Vector3(mx, 0.22, z), Vector3(w, 0.44, 0.26), color.darkened(0.15))
			box(Vector3(mx, 2.62, z), Vector3(w, 0.12, 0.22), color.darkened(0.15))
			if not Net.dedicated:
				var pane := MeshInstance3D.new()
				pane.mesh = Look.box(Vector3(w, 2.1, 0.06))
				pane.material_override = Look.flat(GLASS, false, 0.28)
				pane.position = Vector3(mx, 1.55, z)
				pane.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				add_child(pane)
			# senkrechte Sprossen
			var n := maxi(1, int(w / 2.4))
			for i in range(1, n):
				box(Vector3(a + w * i / n, 1.5, z), Vector3(0.08, 2.2, 0.12), color.darkened(0.15))
		if d[0] < x1 + 50.0:
			# Türpfosten in der Ladenfarbe
			for s in [-1.0, 1.0]:
				furn(d[0] + s * (d[1] + 0.1), z, Vector3(0.24, 2.7, 0.34), color)
		cur = d[0] + d[1]
	# Blende über Glas und Türen (nur Grafik: liegt über den Köpfen)
	box(Vector3((x0 + x1) * 0.5, 3.05, z), Vector3(x1 - x0, 0.8, WALL_T), WALL)
	box(Vector3((x0 + x1) * 0.5, 2.7, z + 0.0), Vector3(x1 - x0, 0.1, WALL_T + 0.08), color)


# ======================================================================
# Wegnetz
# ======================================================================

func _pt(p: Vector3) -> int:
	_next_pt += 1
	astar.add_point(_next_pt, Vector3(p.x, 0, p.z))
	return _next_pt


func _near_blocks(a: Vector2, b: Vector2) -> Dictionary:
	var out := {}
	for cx in range(floori((minf(a.x, b.x) - 1.0) / 4.0), floori((maxf(a.x, b.x) + 1.0) / 4.0) + 1):
		for cz in range(floori((minf(a.y, b.y) - 1.0) / 4.0), floori((maxf(a.y, b.y) + 1.0) / 4.0) + 1):
			for i in _bucket.get(Vector2i(cx, cz), []):
				out[i] = true
	return out


## Ist hier genug Platz für eine Figur?
func clear_at(p: Vector3, r := CLEAR) -> bool:
	var q := Vector2(p.x, p.z)
	for i in _near_blocks(q, q):
		var b: Rect2 = _blocks[i]
		var dx := maxf(maxf(b.position.x - q.x, 0.0), q.x - b.end.x)
		var dz := maxf(maxf(b.position.y - q.y, 0.0), q.y - b.end.y)
		if dx * dx + dz * dz < r * r:
			return false
	return true


## Ist der gerade Weg von a nach b frei (mit r Abstand zu allen Hindernissen)?
func segment_free(a: Vector3, b: Vector3, r := 0.36) -> bool:
	var p := Vector2(a.x, a.z)
	var d := Vector2(b.x - a.x, b.z - a.z)
	for i in _near_blocks(p, p + d):
		var e: Rect2 = (_blocks[i] as Rect2).grow(r)
		# Strecke gegen Rechteck (Slab-Verfahren)
		var t0 := 0.0
		var t1 := 1.0
		var hit := true
		for ax in 2:
			var o: float = p[ax]
			var dd: float = d[ax]
			var lo: float = e.position[ax]
			var hi: float = e.end[ax]
			if absf(dd) < 1e-6:
				if o < lo or o > hi:
					hit = false
					break
			else:
				var ta := (lo - o) / dd
				var tb := (hi - o) / dd
				if ta > tb:
					var t := ta
					ta = tb
					tb = t
				t0 = maxf(t0, ta)
				t1 = minf(t1, tb)
				if t0 > t1:
					hit = false
					break
		if hit:
			return false
	return true


func _build_grid() -> void:
	for i in GRID_NX:
		for j in GRID_NZ:
			var p := Vector3(GRID_X0 + i * GRID, 0, GRID_Z0 + j * GRID)
			if absf(p.x) > 20.9 or p.z > 22.2:
				continue
			if clear_at(p):
				_grid[Vector2i(i, j)] = _pt(p)
	for k in _grid:
		var id: int = _grid[k]
		for o in [Vector2i(1, 0), Vector2i(0, 1), Vector2i(1, 1), Vector2i(-1, 1)]:
			var nk: Vector2i = k + o
			if not _grid.has(nk):
				continue
			if o.x != 0 and o.y != 0 and not (_grid.has(Vector2i(k.x + o.x, k.y)) and _grid.has(Vector2i(k.x, k.y + o.y))):
				continue
			astar.connect_points(id, _grid[nk])
		var p: Vector3 = astar.get_point_position(id)
		if room_at(p) == "Halle" and k.x % 3 == 0 and k.y % 3 == 0 and clear_at(p, 0.8):
			hall_points.append(p)


## Der nächste Wegpunkt des Rasters (sucht in Ringen um p)
func nearest(p: Vector3) -> int:
	var gi := roundi((p.x - GRID_X0) / GRID)
	var gj := roundi((p.z - GRID_Z0) / GRID)
	for ring in 7:
		var best := -1
		var bd := INF
		for i in range(gi - ring, gi + ring + 1):
			for j in range(gj - ring, gj + ring + 1):
				if maxi(absi(i - gi), absi(j - gj)) != ring:
					continue
				var id: int = _grid.get(Vector2i(i, j), -1)
				if id < 0:
					continue
				var d := astar.get_point_position(id).distance_squared_to(Vector3(p.x, 0, p.z))
				if d < bd:
					bd = d
					best = id
		if best >= 0:
			return best
	return astar.get_closest_point(Vector3(p.x, 0, p.z))


func path_to(from: Vector3, to: Vector3) -> PackedVector3Array:
	return astar.get_point_path(nearest(from), nearest(to))


func add_spot(kind: String, pos: Vector3, yaw: float, seat := false, item := "") -> int:
	var id := spots.size()
	spots.append({"id": id, "kind": kind, "pos": Vector3(pos.x, 0, pos.z), "yaw": yaw, "room": room_at(pos),
		"seat": seat, "occupant": null, "point": -1, "item": item})
	if not by_kind.has(kind):
		by_kind[kind] = []
	by_kind[kind].append(id)
	return id


func _link_spots() -> void:
	for s in spots:
		s["point"] = nearest(s["pos"])


## Blickrichtung zu einem Punkt (die Figuren schauen bei yaw 0 nach -z)
static func yaw_to(from: Vector3, to: Vector3) -> float:
	return atan2(-(to.x - from.x), -(to.z - from.z))


## Ein zufälliger freier Ort in der Halle
func hall_point() -> Vector3:
	return hall_points.pick_random() if not hall_points.is_empty() else FOUNTAIN + Vector3(3, 0, 0)


# ======================================================================
# Regale
# ======================================================================

## Regal entlang x (Mitte cx, cz, Länge len). faces: +1 = Vorderseite nach +z, -1 = nach -z, 0 = beidseitig.
## Ware wird reihum auf die Abschnitte verteilt, vor jedem Abschnitt gibt es einen Spot.
func shelf(cx: float, cz: float, length: float, faces: int, items: Array, h := 2.1, rack := false) -> void:
	var depth := 0.5 if faces != 0 else 1.0
	furn(cx, cz, Vector3(length, h, depth), SHELF if not rack else Color("d6cfc6"))
	var sides: Array = [faces] if faces != 0 else [1, -1]
	var n := maxi(1, int(round(length / 1.7)))
	var seg := length / n
	var k := randi() % items.size()
	for f in sides:
		var fz: float = cz + f * depth * 0.5
		if not rack:
			# Rückwand ist der Körper selbst; Bretter und Ware auf der Vorderseite
			for lvl in [0.4, 0.98, 1.56]:
				box(Vector3(cx, lvl - 0.03, fz + f * 0.06), Vector3(length, 0.05, 0.14), Color("cfc8bc"))
		for i in n:
			var item: String = items[k % items.size()]
			k += 1
			var x0 := cx - length * 0.5 + seg * i
			var info: Dictionary = ITEMS[item]
			_wares(x0 + 0.12, x0 + seg - 0.12, fz, f, info, rack)
			var sp := Vector3(x0 + seg * 0.5, 0, fz + f * 0.72)
			add_spot("shelf", sp, yaw_to(sp, Vector3(sp.x, 0, cz)), false, item)
		# Preisschild-Leiste
		box(Vector3(cx, h - 0.08, fz + f * 0.02), Vector3(length, 0.16, 0.04), TRIM)


func _wares(x0: float, x1: float, fz: float, f: int, info: Dictionary, rack: bool) -> void:
	if Net.dedicated:
		return
	var col: Color = info["color"]
	var size: int = clampi(int(info["vol"]) - 1, 0, 3)
	if rack:
		# Kleiderstange: hängende Kleider
		box(Vector3((x0 + x1) * 0.5, 1.85, fz + f * 0.15), Vector3(x1 - x0, 0.04, 0.04), DARK)
		var x := x0
		while x < x1:
			var c2 := col.lerp(Color.WHITE, randf_range(0.0, 0.2))
			box(Vector3(x + 0.08, 1.4, fz + f * 0.15), Vector3(0.1, 0.8 + randf_range(-0.1, 0.1), 0.42), c2)
			x += 0.17
		return
	var w: float = [0.13, 0.22, 0.34, 0.9][size]
	var hh: float = [0.16, 0.26, 0.36, 0.52][size]
	for lvl in ([0.4, 0.98, 1.56] if size < 3 else [0.4, 1.12]):
		var x := x0 + w * 0.5
		while x < x1 - w * 0.5:
			var c2 := col.lerp(Color.WHITE, randf_range(0.0, 0.12)).darkened(randf_range(0.0, 0.08))
			var hv: float = hh * randf_range(0.85, 1.1)
			box(Vector3(x, lvl + hv * 0.5, fz + f * 0.03), Vector3(w * 0.85, hv, 0.2), c2)
			if info["tag"] and randf() < 0.5:
				box(Vector3(x, lvl + hv * 0.6, fz + f * 0.135), Vector3(0.05, 0.07, 0.01), Color("e9e6f0"))
			x += w + 0.03


## Theke (Café): dahinter die Bedienung (Spot «staff»), davor wird bestellt (Spot «order»)
func counter(c: Vector3, size: Vector3, staff_side: Vector3, color: Color) -> void:
	furn(c.x, c.z, size, color.lerp(WOOD, 0.5))
	box(Vector3(c.x, size.y + 0.03, c.z), Vector3(size.x + 0.08, 0.06, size.z + 0.08), WALL)
	box(c + Vector3(0, size.y + 0.2, 0) + staff_side * 0.15, Vector3(0.36, 0.3, 0.3), DARK)
	var staff := c + staff_side * (absf(staff_side.x) * size.x * 0.5 + absf(staff_side.z) * size.z * 0.5 + 0.42)
	var pay := c - staff_side * (absf(staff_side.x) * size.x * 0.5 + absf(staff_side.z) * size.z * 0.5 + 0.62)
	add_spot("staff", staff, yaw_to(staff, c))
	add_spot("order", pay, yaw_to(pay, c))


## Kabine (Umkleide oder WC): zwei Trennwände, Spot drin. back = Richtung der Rückwand (±1 in z)
func cabin(x: float, z_back: float, back: float, width := 1.6, depth := 1.5, curtain := Color(0, 0, 0, 0)) -> void:
	for s in [-1.0, 1.0]:
		var wx: float = x + s * width * 0.5
		solid(Vector3(wx, 1.1, z_back - back * depth * 0.5), Vector3(0.1, 2.2, depth), Color("e1dbd3"))
	if curtain.a > 0.0:
		# Vorhang halb offen (Stange und Stoff auf einer Seite)
		box(Vector3(x, 2.15, z_back - back * depth), Vector3(width, 0.04, 0.04), DARK)
		box(Vector3(x - width * 0.3, 1.25, z_back - back * depth), Vector3(width * 0.38, 1.75, 0.05), curtain)
	var sp := Vector3(x, 0, z_back - back * 0.6)
	add_spot("cabin", sp, 0.0 if back < 0.0 else PI)


# ======================================================================
# Insel, Hülle, Decke
# ======================================================================

func _build_island() -> void:
	# Das Center steht auf einer schwebenden Insel im Himmel
	var sb := StaticBody3D.new()
	sb.position = Vector3(0, -0.7, 4.0)
	sb.collision_layer = 1
	var cs := CollisionShape3D.new()
	var sh := BoxShape3D.new()
	sh.size = Vector3(43.0, 1.4, 39.0)
	cs.shape = sh
	sb.add_child(cs)
	add_child(sb)
	box(Vector3(0, -0.7, 4.0), Vector3(43.0, 1.4, 39.0), Color("cbc4b8"))
	box(Vector3(0, -1.95, 4.0), Vector3(41.0, 1.2, 37.0), Color("b9b0c9"))
	box(Vector3(0, -3.05, 4.0), Vector3(38.0, 1.1, 34.0), Color("c9a8b2"))
	box(Vector3(0, -4.0, 4.0), Vector3(33.0, 0.9, 29.0), Color("d6c89e"))
	# Böden: Schachbrett in der Raumfarbe
	if Net.dedicated:
		return
	for r in ROOMS:
		var rect: Rect2 = ROOMS[r]
		var look: Array = ROOM_LOOK[r]
		var mi := MeshInstance3D.new()
		mi.mesh = Look.box(Vector3(rect.size.x, 0.02, rect.size.y))
		mi.material_override = Look.checker(look[0], look[1], 1.0 if r != "Parkplatz" else 2.5)
		mi.position = Vector3(rect.position.x + rect.size.x * 0.5, 0.011, rect.position.y + rect.size.y * 0.5)
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mi)


func _build_shell() -> void:
	# Aussenwände (Süden mit der Türöffnung)
	wall(-20, -14, 20, -14, FACADE)
	wall(-20, -14, -20, 14, FACADE)
	wall(20, -14, 20, 14, FACADE)
	wall(-20, 14, DOOR_X0, 14, FACADE)
	wall(DOOR_X1, 14, 20, 14, FACADE)
	box(Vector3((DOOR_X0 + DOOR_X1) * 0.5, 3.0, 14.0), Vector3(DOOR_X1 - DOOR_X0, 0.9, WALL_T), FACADE)
	# Läden im Norden: Schaufenster zur Halle, Wände dazwischen
	storefront(-5.0, -20, -8, [[-14.0, 1.4]], room_color("Elektronik"))
	storefront(-5.0, -8, 3, [[-2.5, 1.4]], room_color("Mode"))
	storefront(-5.0, 3, 11, [[7.0, 1.4]], room_color("Drogerie"))
	storefront(-5.0, 11, 20, [[15.5, 1.4]], room_color("Supermarkt"))
	for x in [-8.0, 3.0, 11.0]:
		wall(x, -14, x, -5)
	# Süden: Spielwaren und Café mit Schaufenster, Eingang offen, WC mit Wand
	storefront(6.0, -20, -9, [[-14.5, 1.4]], room_color("Spielwaren"))
	storefront(6.0, 6, 20, [[13.0, 1.6]], room_color("Café"))
	wall(-9, 6, -8.2, 6)
	wall(-0.8, 6, 0, 6)
	box(Vector3(-4.5, 3.05, 6.0), Vector3(7.4, 0.8, WALL_T), WALL)
	wall(0, 6, 2.3, 6)
	wall(3.7, 6, 6, 6)
	box(Vector3(3.0, 3.0, 6.0), Vector3(1.4, 0.9, WALL_T), WALL)
	for x in [-9.0, 0.0, 6.0]:
		wall(x, 6, x, 14)
	# Ladenschilder über den Türen (zur Halle)
	for r in ["Elektronik", "Mode", "Drogerie", "Supermarkt"]:
		var rect: Rect2 = ROOMS[r]
		sign_text(Vector3(rect.position.x + rect.size.x * 0.5, 3.05, -4.82), r.to_upper(), room_color(r).darkened(0.25), 64)
	for r in ["Spielwaren", "Eingang", "WC", "Café"]:
		var rect2: Rect2 = ROOMS[r]
		var t: String = {"Eingang": "AUSGANG", "WC": "WC"}.get(r, r.to_upper())
		sign_text(Vector3(rect2.position.x + rect2.size.x * 0.5, 3.05, 5.82), t, room_color(r).darkened(0.25), 64, PI)
	# Decke (von innen hell, mit Leuchten) und Dach
	var ceil := StaticBody3D.new()
	ceil.position = Vector3(0, CEIL_Y + 0.15, 0)
	ceil.collision_layer = 1
	var cs := CollisionShape3D.new()
	var sh := BoxShape3D.new()
	sh.size = Vector3(40.4, 0.3, 28.4)
	cs.shape = sh
	ceil.add_child(cs)
	add_child(ceil)
	_lamp = true
	box(Vector3(0, CEIL_Y + 0.15, 0), Vector3(40.6, 0.3, 28.6), Color("d9d4cb"))
	_lamp = false
	box(Vector3(0, CEIL_Y + 0.55, -14.0), Vector3(41.0, 0.5, 0.4), FACADE)
	box(Vector3(0, CEIL_Y + 0.55, 14.0), Vector3(41.0, 0.5, 0.4), FACADE)
	box(Vector3(-20.0, CEIL_Y + 0.55, 0), Vector3(0.4, 0.5, 28.4), FACADE)
	box(Vector3(20.0, CEIL_Y + 0.55, 0), Vector3(0.4, 0.5, 28.4), FACADE)
	_lamp = true
	for x in range(-17, 19, 5):
		for z in range(-12, 14, 4):
			box(Vector3(x + 0.5, CEIL_Y - 0.02, z + 0.5), Vector3(1.4, 0.04, 0.5), Color("fff8e6"))
	_lamp = false
	# grosser Schriftzug über dem Eingang (aussen)
	sign_text(Vector3(-4.5, 4.4, 14.25), "MUNCLER CENTER", Color("e3c98e"), 150)


# ======================================================================
# Räume
# ======================================================================

func _build_hall() -> void:
	# Brunnen in der Mitte
	round_solid(FOUNTAIN.x, FOUNTAIN.z, 1.7, 0.55, Color("c9c2d6"), 10)
	cyl(FOUNTAIN + Vector3(0, 0.55, 0), 1.45, 1.45, 0.02, Color("9bbcd3"), 10)
	cyl(FOUNTAIN + Vector3(0, 0.5, 0), 0.25, 0.32, 1.1, Color("c9c2d6"), 8)
	cyl(FOUNTAIN + Vector3(0, 1.55, 0), 0.7, 0.2, 0.25, Color("c9c2d6"), 8)
	ball(FOUNTAIN + Vector3(0, 1.95, 0), 0.18, Color("b7d3e4"))
	for i in 14:
		var a := TAU * i / 14.0
		var p := FOUNTAIN + Vector3(cos(a), 0, sin(a)) * 2.55
		add_spot("fountain", p, yaw_to(p, FOUNTAIN))
	# Bänke um den Brunnen (Sitzplätze schauen zum Brunnen)
	for b in [[-5.2, 0.5, 0.0], [5.2, 0.5, 0.0], [0.0, -3.0, 1.0], [0.0, 4.0, 1.0]]:
		var along_x: bool = b[2] > 0.5
		var size := Vector3(2.4, 0.45, 0.6) if along_x else Vector3(0.6, 0.45, 2.4)
		furn(b[0], b[1], size, WOOD)
		var away := (Vector3(b[0], 0, b[1]) - FOUNTAIN).normalized()
		box(Vector3(b[0], 0.75, b[1]) + away * 0.27, Vector3(2.4, 0.5, 0.08) if along_x else Vector3(0.08, 0.5, 2.4), WOOD.darkened(0.1))
		for o in [-0.6, 0.6]:
			var sp := Vector3(b[0], 0, b[1]) + (Vector3(o, 0, 0) if along_x else Vector3(0, 0, o)) - away * 0.38
			add_spot("bench", sp, yaw_to(sp + away, sp), true)
	# Säulen (zum Verstecken) und Pflanzen
	for p in [Vector2(-10, -1.5), Vector2(-10, 3.5), Vector2(10, -1.5), Vector2(10, 3.5), Vector2(-16, 1), Vector2(16, 1)]:
		furn(p.x, p.y, Vector3(0.7, WALL_H, 0.7), Color("ddd7cd"))
		box(Vector3(p.x, 0.2, p.y), Vector3(0.9, 0.4, 0.9), TRIM)
	for p in [Vector2(-19.2, -4.2), Vector2(19.2, -4.2), Vector2(-19.2, 5.2), Vector2(19.2, 5.2), Vector2(-7, -4.2), Vector2(7, 5.2)]:
		plant(p.x, p.y, true)
	# Vor den Schaufenstern: Orte zum Schauen
	for x in [-18.0, -11.0, -6.0, 1.0, 4.5, 9.5, 13.0, 18.5]:
		var sp := Vector3(x, 0, -4.15)
		add_spot("window", sp, 0.0)
	for x in [-18.0, -11.5, 9.0, 17.5]:
		var sp2 := Vector3(x, 0, 5.15)
		add_spot("window", sp2, PI)
	# Wegweiser an der Decke
	sign_text(Vector3(-4.5, 2.9, 4.0), "↓ AUSGANG", Look.INK, 40, PI)


func _build_electronics() -> void:
	var items := ["batterien", "kopfhoerer", "handy", "konsole"]
	shelf(-16.0, -13.6, 6.0, 1, items)
	shelf(-10.5, -13.6, 4.0, 1, ["fernseher"])
	shelf(-15.0, -10.6, 7.0, 0, ["kopfhoerer", "konsole", "handy", "batterien"])
	shelf(-15.0, -7.9, 7.0, 0, ["handy", "batterien", "kopfhoerer"])
	# grosser Bildschirm an der Wand
	box(Vector3(-19.8, 1.9, -9.5), Vector3(0.08, 1.2, 2.0), DARK)
	_lamp = true
	box(Vector3(-19.74, 1.9, -9.5), Vector3(0.02, 1.0, 1.8), Color("b7d3e4"))
	_lamp = false


func _build_fashion() -> void:
	var curtain := Color("d9a3b3")
	for x in [-6.6, -4.8, -3.0]:
		cabin(x, -14.0, -1.0, 1.7, 1.5, curtain)
	sign_text(Vector3(-4.8, 2.6, -12.4), "UMKLEIDE", room_color("Mode").darkened(0.3), 40)
	shelf(0.6, -13.6, 4.0, 1, ["muetze", "sonnenbrille", "kissen"])
	shelf(-3.0, -10.4, 6.0, 0, ["jacke", "turnschuhe"], 2.0, true)
	shelf(-3.0, -7.8, 6.0, 0, ["jacke", "muetze", "sonnenbrille", "turnschuhe"], 2.0, true)
	# Schaufensterpuppe
	cyl(Vector3(-6.8, 0, -6.0), 0.25, 0.3, 0.1, DARK)
	cyl(Vector3(-6.8, 0.1, -6.0), 0.03, 0.03, 0.9, DARK)
	ball(Vector3(-6.8, 1.3, -6.0), 0.3, curtain, Vector3(1, 1.4, 0.8))
	ball(Vector3(-6.8, 1.85, -6.0), 0.16, Color("e9e6f0"))
	block(Rect2(-7.1, -6.3, 0.6, 0.6))


func _build_drugstore() -> void:
	shelf(7.0, -13.6, 7.0, 1, ["lippenstift", "parfum", "shampoo", "klopapier"])
	shelf(6.2, -10.5, 4.4, 0, ["shampoo", "lippenstift", "parfum"])
	shelf(6.2, -7.9, 4.4, 0, ["parfum", "lippenstift", "shampoo"])


func _build_market() -> void:
	shelf(15.5, -13.6, 8.0, 1, ["schoggi", "kaese", "wein", "klopapier", "kaugummi"])
	shelf(14.5, -10.5, 5.0, 0, ["schoggi", "kaugummi", "wein"])
	shelf(14.5, -7.9, 5.0, 0, ["kaese", "klopapier", "kaugummi"])
	# Einkaufskörbe beim Eingang
	for i in 3:
		box(Vector3(12.0, 0.15 + i * 0.12, -5.9), Vector3(0.55, 0.12, 0.4), Color("d48e8a"))
	block(Rect2(11.7, -6.15, 0.6, 0.5))


func _build_toys() -> void:
	shelf(-14.5, 13.6, 9.0, -1, ["teddy", "lego", "ball"])
	shelf(-15.5, 10.8, 6.0, 0, ["lego", "teddy", "ball"])
	shelf(-15.5, 8.4, 6.0, 0, ["ball", "lego", "teddy"])
	# Riesen-Teddy als Deko
	ball(Vector3(-19.0, 0.7, 7.0), 0.6, Color("c9a07a"))
	ball(Vector3(-19.0, 1.55, 7.0), 0.42, Color("c9a07a"))
	ball(Vector3(-19.3, 1.9, 7.0), 0.14, Color("b38d6a"))
	ball(Vector3(-18.7, 1.9, 7.0), 0.14, Color("b38d6a"))
	block(Rect2(-19.6, 6.4, 1.2, 1.2))


func _build_entrance() -> void:
	# Selbstbedienungskassen: hier wird gescannt (oder gemogelt)
	for x in [-7.3, -5.5, -3.5, -1.7]:
		furn(x, 9.7, Vector3(0.75, 1.0, 0.6), Color("8f9bb0"))
		box(Vector3(x, 1.2, 9.82), Vector3(0.5, 0.4, 0.08), DARK)
		box(Vector3(x, 1.02, 9.45), Vector3(0.6, 0.04, 0.3), Color("c9c2d6"))
		if not Net.dedicated:
			var scr := MeshInstance3D.new()
			scr.mesh = Look.box(Vector3(0.42, 0.3, 0.02))
			scr.material_override = Look.flat(Color("b7d3e4"), false, 1.0, 0.7)
			scr.position = Vector3(x, 1.2, 9.77)
			add_child(scr)
		add_spot("kasse", Vector3(x, 0, 8.95), PI)
	sign_text(Vector3(-4.5, 2.5, 9.7), "KASSE", Look.INK, 46, PI)
	# Diebstahlsicherung: drei Säulen, zwei Durchgänge
	for x in [-6.25, -4.5, -2.75]:
		furn(x, GATE_Z, Vector3(0.22, 1.5, 0.6), Color("c9c2d6"))
		if not Net.dedicated:
			var l := MeshInstance3D.new()
			l.mesh = Look.box(Vector3(0.24, 0.12, 0.62))
			l.material_override = Look.flat(Look.GREEN, false, 1.0, 0.8)
			l.position = Vector3(x, 1.56, GATE_Z)
			add_child(l)
			gate_lights.append(l)
	# Schiebetüren: gehen bei Alarm zu
	_door_body = StaticBody3D.new()
	_door_body.position = Vector3((DOOR_X0 + DOOR_X1) * 0.5, 1.3, DOOR_Z + 0.25)
	_door_body.collision_layer = 0
	_door_body.collision_mask = 0
	var dcs := CollisionShape3D.new()
	var dsh := BoxShape3D.new()
	dsh.size = Vector3(DOOR_X1 - DOOR_X0, 2.6, 0.12)
	dcs.shape = dsh
	_door_body.add_child(dcs)
	add_child(_door_body)
	if not Net.dedicated:
		var half := (DOOR_X1 - DOOR_X0) * 0.5
		for side in 2:
			var d := Node3D.new()
			add_child(d)
			var pane := MeshInstance3D.new()
			pane.mesh = Look.box(Vector3(half, 2.5, 0.05))
			pane.material_override = Look.flat(GLASS.darkened(0.15), false, 0.5)
			pane.position.y = 1.3
			d.add_child(pane)
			var frame := MeshInstance3D.new()
			frame.mesh = Look.box(Vector3(half, 0.1, 0.08))
			frame.material_override = Look.flat(DARK, false)
			frame.position.y = 2.55
			d.add_child(frame)
			if side == 0:
				_door_l = d
			else:
				_door_r = d
		_place_doors()
	box(Vector3(-4.5, 0.02, 12.6), Vector3(4.0, 0.02, 1.6), Color("8f8a96"))
	# Security-Posten
	furn(-1.2, 12.6, Vector3(1.0, 1.1, 1.4), Color("8f9bb0"))
	sign_text(Vector3(-1.2, 1.4, 11.88), "SECURITY", Look.WHITE, 30, PI)
	add_spot("post", Vector3(-1.2, 0, 11.3), PI)
	add_spot("post", Vector3(-7.6, 0, 12.0), yaw_to(Vector3(-7.6, 0, 12.0), Vector3(-4.5, 0, 9.0)))
	add_spot("aufsicht", Vector3(-0.75, 0, 9.0), yaw_to(Vector3(-0.75, 0, 9.0), Vector3(-4.5, 0, 9.0)))
	# Info-Tafel und Pflanzen
	furn(-8.3, 8.2, Vector3(0.3, 2.0, 1.4), Color("c9c2d6"))
	sign_text(Vector3(-8.13, 1.5, 8.2), "INFO\nÖffnungszeiten\n9–19 Uhr", Look.INK, 22, PI / 2)
	plant(-8.3, 13.2)
	plant(-0.7, 7.0)


func _build_wc() -> void:
	for x in [1.0, 2.75, 4.5]:
		cabin(x, 14.0, 1.0, 1.65, 1.6)
		cyl(Vector3(x, 0, 13.55), 0.24, 0.2, 0.45, WALL)
		box(Vector3(x, 0.75, 13.82), Vector3(0.45, 0.6, 0.18), WALL)
	sign_text(Vector3(2.75, 2.6, 12.3), "KABINEN", room_color("WC").darkened(0.3), 34, PI)
	furn(5.55, 8.5, Vector3(0.6, 0.9, 2.2), WALL)
	box(Vector3(5.8, 1.7, 8.5), Vector3(0.05, 0.9, 2.0), Color("c3d6e0"))
	add_spot("sink", Vector3(4.75, 0, 8.0), -PI / 2)
	add_spot("sink", Vector3(4.75, 0, 9.0), -PI / 2)


func _build_cafe() -> void:
	# Theke mit Kaffeemaschine
	counter(Vector3(16.0, 0, 13.1), Vector3(4.0, 1.05, 0.8), Vector3(0, 0, 1), room_color("Café"))
	box(Vector3(17.2, 1.35, 13.35), Vector3(0.6, 0.6, 0.45), Color("8e4c5c"))
	sign_text(Vector3(16.0, 2.6, 13.8), "KAFFEE · GLACE", room_color("Café").darkened(0.3), 40, PI)
	for t in [Vector2(8.6, 8.4), Vector2(8.6, 11.6), Vector2(11.6, 10.0), Vector2(18.4, 8.4), Vector2(11.6, 12.9)]:
		round_solid(t.x, t.y, 0.45, 0.78, WOOD, 8)
		cyl(Vector3(t.x, 0.78, t.y), 0.55, 0.55, 0.05, Color("e9e5de"), 8)
		for o in [-1.0, 1.0]:
			var sp := Vector3(t.x + o * 0.95, 0, t.y)
			add_spot("cafe", sp, yaw_to(sp, Vector3(t.x, 0, t.y)), true)
			cyl(Vector3(t.x + o * 1.05, 0, t.y), 0.22, 0.22, 0.45, Color("b3aacb"), 7)
	plant(19.2, 13.2)
	plant(6.8, 13.2)


func _build_parking() -> void:
	# Trottoir und Markierungen
	box(Vector3(0, 0.03, 15.0), Vector3(42.0, 0.06, 1.9), Color("c3bfc7"))
	for x in range(-19, 20, 4):
		if x > -9 and x < 1:
			continue
		box(Vector3(x, 0.025, 19.0), Vector3(0.1, 0.02, 3.6), Color("e9e6f0"))
	# Zebrastreifen vor dem Eingang
	for i in 6:
		box(Vector3(-4.5, 0.025, 16.5 + i * 0.8), Vector3(3.0, 0.02, 0.4), Color("e9e6f0"))
	# Autos (kantig)
	var cols := [Color("9bbcd3"), Color("d48e8a"), Color("e3c98e"), Color("a2c4ad"), Color("b3aacb"), Color("dcb08f")]
	var i := 0
	for x in [-17.0, -13.0, 3.0, 7.0, 11.0, 15.0, 19.0]:
		var col: Color = cols[i % cols.size()]
		i += 1
		furn(x, 19.6, Vector3(1.7, 0.9, 3.4), col)
		box(Vector3(x, 1.25, 19.8), Vector3(1.5, 0.7, 1.9), col.lightened(0.1))
		box(Vector3(x, 1.25, 19.8), Vector3(1.52, 0.45, 1.6), Color("6c7a8c"))
		for w in [[-0.8, 18.5], [0.8, 18.5], [-0.8, 20.7], [0.8, 20.7]]:
			box(Vector3(x + w[0], 0.3, w[1]), Vector3(0.2, 0.6, 0.6), Color("3e3b45"))
	# Laternen
	for x in [-10.0, 1.0, 13.0]:
		round_solid(x, 16.2, 0.12, 3.8, DARK, 6)
		box(Vector3(x, 3.85, 16.2), Vector3(0.5, 0.15, 0.5), DARK)
		_lamp = true
		box(Vector3(x, 3.75, 16.2), Vector3(0.4, 0.06, 0.4), Color("fff8e6"))
		_lamp = false
	# Wo Kundschaft ankommt und wieder geht
	for p in [Vector2(-9.0, 17.5), Vector2(-1.0, 17.8), Vector2(-15.0, 16.8), Vector2(5.0, 17.0), Vector2(-6.0, 21.0),
			Vector2(0.0, 21.4), Vector2(9.0, 17.2), Vector2(-11.0, 21.2)]:
		add_spot("park", Vector3(p.x, 0, p.y), 0.0)


func _build_cameras() -> void:
	for c in CAMERAS:
		var p: Vector3 = c[0]
		var t: Vector3 = c[1]
		box(p + Vector3(0, 0.25, 0), Vector3(0.12, 0.3, 0.12), DARK)
		var dir := (t - p).normalized()
		var b := Basis.looking_at(dir, Vector3.UP)
		box(p, Vector3(0.26, 0.22, 0.42), Color("d8d4de"), b)
		box(p + dir * 0.22, Vector3(0.14, 0.14, 0.06), DARK, b)
		_lamp = true
		box(p + b * Vector3(0.09, 0.12, -0.1), Vector3(0.05, 0.05, 0.05), Look.RED)
		_lamp = false


## Sieht eine Kamera den Punkt p? Gibt die Nummer der Kamera zurück (−1: keine)
func camera_sees(p: Vector3) -> int:
	for i in CAMERAS.size():
		if cam_sees(i, p):
			return i
	return -1


func cam_sees(i: int, p: Vector3) -> bool:
	var c: Vector3 = CAMERAS[i][0]
	var t: Vector3 = CAMERAS[i][1]
	var to := p - c
	if to.length() > CAM_RANGE:
		return false
	var a := Vector2(to.x, to.z)
	var f := Vector2(t.x - c.x, t.z - c.z)
	if a.length() > 0.5 and absf(a.angle_to(f)) > CAM_HALF:
		return false
	if room_at(p) in ["WC"] and p.z > 12.4:
		return false   # in die Kabinen schaut keine Kamera
	var q := PhysicsRayQueryParameters3D.create(c + to.normalized() * 0.4, p, 1)
	return get_world_3d().direct_space_state.intersect_ray(q).is_empty()


func camera_name(i: int) -> String:
	return "Kamera %d · %s" % [i + 1, room_at(CAMERAS[i][1])]


# ======================================================================
# Alarm der Diebstahlsicherung (nur Anzeige)
# ======================================================================

func alarm() -> void:
	_alarm_t = 3.0


## Türen zu (secs > 0) oder sofort auf (0)
func close_doors(secs: float) -> void:
	_door_t = secs
	doors_closed = secs > 0.0
	if _door_body:
		_door_body.collision_layer = 1 if doors_closed else 0


func _place_doors() -> void:
	if _door_l == null:
		return
	var half := (DOOR_X1 - DOOR_X0) * 0.5
	var f := _door_f
	_door_l.position = Vector3(lerpf(DOOR_X0 - half * 0.5 - 0.1, DOOR_X0 + half * 0.5, f), 0, DOOR_Z + 0.25)
	_door_r.position = Vector3(lerpf(DOOR_X1 + half * 0.5 + 0.1, DOOR_X1 - half * 0.5, f), 0, DOOR_Z + 0.25)


func _process(delta: float) -> void:
	if _door_t > 0.0:
		_door_t -= delta
		if _door_t <= 0.0:
			close_doors(0.0)
	var want := 1.0 if doors_closed else 0.0
	if _door_f != want:
		_door_f = move_toward(_door_f, want, delta * 3.0)
		_place_doors()
	if gate_lights.is_empty():
		return
	if _alarm_t > 0.0:
		_alarm_t -= delta
		var on := fmod(_alarm_t, 0.4) < 0.2 and _alarm_t > 0.0
		for l in gate_lights:
			l.material_override = Look.flat(Look.RED if on else Look.WHITE, false, 1.0, 1.4 if on else 0.3)
		if _alarm_t <= 0.0:
			for l in gate_lights:
				l.material_override = Look.flat(Look.GREEN, false, 1.0, 0.8)
