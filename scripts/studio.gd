extends Node3D
## Das Fernsehstudio, gebaut aus einfachen Formen. Läuft gleich auf Server und Clients.
##
## Aufbau (von oben, Kamera und Publikum im Süden bei +z):
##   Backstage (z -10 bis -2): Vorratsregale, Abfall, Feuerlöscher
##   Set (z -2 bis 5): Kochinsel mit Herd und Servierplatte, Moderationsplatz
##   TV-Kamera (z 9.5) und Publikumstribüne (z 10.5 bis 13)

const ASPECT := 16.0 / 9.0
const CAM_POS := Vector3(0, 2.1, 9.5)
const POT := Vector3(-1.2, 0.9, 1.0)
const PLATE := Vector3(1.3, 0.9, 1.0)
const MOD_SPOT := Vector3(4.0, 0.0, 3.0)
const TRASH := Vector3(9.0, 0.0, -4.0)
const EXT_HOOKS := [Vector3(-10.2, 0.4, -3.0), Vector3(10.2, 0.4, -6.5)]
const FIRE_SPOTS := [
	Vector3(-8.5, 0, -6.0), Vector3(6.5, 0, -7.5), Vector3(0.0, 0, -8.0),
	Vector3(-4.0, 0, -1.3), Vector3(3.5, 0, -1.3),
]
const SHOTS := [
	{"name": "Herd", "look": Vector3(-0.1, 1.0, 1.0), "fov": 28.0},
	{"name": "Moderation", "look": Vector3(3.9, 1.3, 2.4), "fov": 24.0},
	{"name": "Totale", "look": Vector3(0.0, 1.3, -0.5), "fov": 48.0},
]

const WALL := Color("2e2640")
const FLOOR_HALL := Color("3b3350")
const FLOOR_SET := Color("f6d58e")
const FLOOR_BACK := Color("5d5470")

var shelves: Array = []   # [{kind, pos}]
var pot_label: Label3D
var recipe_label: Label3D
var on_air_lamp: MeshInstance3D
var tv_head: Node3D
var _frame_mesh: ImmediateMesh
var _audience: Array = []


func _ready() -> void:
	_build_hall()
	_build_set()
	_build_backstage()
	_build_camera_and_audience()
	if not Net.dedicated:
		_build_frame_marker()


# ---------- Bauhilfen ----------

func box(pos: Vector3, size: Vector3, color: Color, collide := true, outline := true) -> Node3D:
	var mi := MeshInstance3D.new()
	mi.mesh = Look.box(size)
	mi.material_override = Look.mat(color, outline)
	if not collide:
		mi.position = pos
		add_child(mi)
		return mi
	var sb := StaticBody3D.new()
	sb.position = pos
	sb.collision_layer = 1
	var cs := CollisionShape3D.new()
	var sh := BoxShape3D.new()
	sh.size = size
	cs.shape = sh
	sb.add_child(cs)
	sb.add_child(mi)
	add_child(sb)
	return sb


## Möbel: Position am Boden statt in der Mitte
func furn(x: float, z: float, size: Vector3, color: Color, y := 0.0, collide := true) -> Node3D:
	return box(Vector3(x, y + size.y * 0.5, z), size, color, collide)


func sign3d(pos: Vector3, text: String, color: Color, size := 48, billboard := false) -> Label3D:
	var l := Label3D.new()
	l.text = text
	l.font_size = size
	l.outline_size = 14
	l.modulate = color
	l.outline_modulate = Look.INK
	l.pixel_size = 0.005
	if billboard:
		l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	l.position = pos
	add_child(l)
	return l


func wall_x(z: float, x0: float, x1: float, h: float, color: Color) -> void:
	box(Vector3((x0 + x1) * 0.5, h * 0.5, z), Vector3(x1 - x0 + 0.3, h, 0.3), color)


func wall_z(x: float, z0: float, z1: float, h: float, color: Color) -> void:
	box(Vector3(x, h * 0.5, (z0 + z1) * 0.5), Vector3(0.3, h, z1 - z0 + 0.3), color)


# ---------- Halle ----------

func _build_hall() -> void:
	box(Vector3(0, -0.1, 1.5), Vector3(22.6, 0.2, 23.6), FLOOR_HALL, true, false)
	box(Vector3(0, 0.005, 1.5), Vector3(14, 0.01, 7), FLOOR_SET, false, false)
	box(Vector3(0, 0.005, -6), Vector3(22, 0.01, 8), FLOOR_BACK, false, false)
	wall_x(-10.0, -11, 11, 5.0, WALL)
	wall_x(13.0, -11, 11, 5.0, WALL)
	wall_z(-11.0, -10, 13, 5.0, WALL)
	wall_z(11.0, -10, 13, 5.0, WALL)
	# Scheinwerfer-Gerüst (nur Deko)
	for x in [-6.0, 0.0, 6.0]:
		box(Vector3(x, 4.6, 2.0), Vector3(0.15, 0.15, 12), Color("555064"), false).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	for i in 5:
		box(Vector3(-6.0 + i * 3.0, 4.4, 5.5), Vector3(0.35, 0.35, 0.45), Color("222033"), false).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


# ---------- Set ----------

func _build_set() -> void:
	# Kulisse: Rückwand mit zwei Durchgängen zum Backstage (bei x = ±6)
	var kul := Color("ff9f9f")
	wall_x(-2.0, -5.0, 5.0, 3.4, kul)
	wall_z(-7.0, -2.0, 3.5, 3.4, Color("ffc4a8"))
	wall_z(7.0, -2.0, 3.5, 3.4, Color("ffc4a8"))
	for i in 5:
		var c := Color("ffd6a5") if i % 2 == 0 else Color("fdffb6")
		box(Vector3(-4.0 + i * 2.0, 1.6, -1.83), Vector3(1.9, 3.0, 0.04), c, false, false)
	# gemaltes Fenster mit Bergen
	box(Vector3(-2.5, 2.0, -1.8), Vector3(2.2, 1.3, 0.05), Color("a0e7ff"), false)
	box(Vector3(-2.5, 1.6, -1.77), Vector3(2.1, 0.5, 0.03), Color("8ecf7a"), false, false)
	box(Vector3(-2.9, 1.95, -1.76), Vector3(0.6, 0.6, 0.03), Color("ffffff"), false, false)
	sign3d(Vector3(1.6, 2.75, -1.78), "MUNCLER KOCHT!", Color("ff5a5f"), 110)
	recipe_label = sign3d(Vector3(1.6, 2.15, -1.78), "", Color("fff3b0"), 60)
	# Gewürzregal (Deko)
	box(Vector3(3.2, 1.4, -1.7), Vector3(2.0, 0.08, 0.3), Color("a1673f"), false)
	for i in 6:
		box(Vector3(2.4 + i * 0.32, 1.53, -1.7), Vector3(0.14, 0.18, 0.14), Look.player_color(i), false)

	# Kochinsel mit Herd und Servierplatte
	furn(0.0, 1.0, Vector3(4.4, 0.9, 1.2), Color("5aa9e6"))
	box(Vector3(0.0, 0.91, 1.0), Vector3(4.5, 0.03, 1.3), Color("fff8e7"), false)
	box(Vector3(POT.x, 0.93, POT.z), Vector3(0.9, 0.02, 0.9), Color("2b2d42"), false)
	var pot := MeshInstance3D.new()
	pot.mesh = Look.cyl(0.3, 0.27, 0.34)
	pot.material_override = Look.mat(Color("8d99ae"))
	pot.position = POT + Vector3(0, 0.2, 0)
	add_child(pot)
	var plate := MeshInstance3D.new()
	plate.mesh = Look.cyl(0.36, 0.3, 0.03)
	plate.material_override = Look.mat(Color("e9ecef"))
	plate.position = PLATE + Vector3(0, 0.03, 0)
	add_child(plate)
	pot_label = sign3d(POT + Vector3(0, 1.0, 0), "", Color.WHITE, 40, true)
	sign3d(PLATE + Vector3(0, 0.6, 0), "SERVIERPLATTE", Color("caf0f8"), 34, true)

	# Moderationsplatz: Klebeband-X, Mikrofon, Sessel
	box(MOD_SPOT + Vector3(0, 0.02, 0), Vector3(1.1, 0.01, 0.16), Color("ff5a5f"), false, false).rotation.y = 0.785
	box(MOD_SPOT + Vector3(0, 0.02, 0), Vector3(1.1, 0.01, 0.16), Color("ff5a5f"), false, false).rotation.y = -0.785
	box(MOD_SPOT + Vector3(0, 0.7, 0.55), Vector3(0.04, 1.4, 0.04), Look.INK, false)
	var mic := MeshInstance3D.new()
	mic.mesh = Look.sphere(0.08)
	mic.material_override = Look.mat(Color("adb5bd"))
	mic.position = MOD_SPOT + Vector3(0, 1.45, 0.55)
	add_child(mic)
	sign3d(MOD_SPOT + Vector3(0, 0.05, -0.7), "MODERATION", Color("ffd23f"), 40).rotation.x = -PI / 2
	furn(5.4, 1.0, Vector3(1.1, 0.5, 1.0), Color("b5179e"))
	furn(5.4, 0.6, Vector3(1.1, 0.7, 0.25), Color("b5179e"), 0.5)


# ---------- Backstage ----------

func _build_backstage() -> void:
	sign3d(Vector3(0, 3.6, -9.8), "BACKSTAGE – PSST!", Color("caffbf"), 90)
	for i in Items.INGREDIENTS.size():
		var kind: String = Items.INGREDIENTS[i]
		var x := -9.0 + i * 2.2
		furn(x, -9.3, Vector3(1.8, 1.0, 0.8), Color("a1887f"))
		var spot := Vector3(x, 1.25, -9.3)
		shelves.append({"kind": kind, "pos": spot})
		sign3d(Vector3(x, 1.9, -9.85), Items.label(kind).to_upper(), Color("fff3b0"), 44)
	# Vorbereitungstische
	furn(-6.0, -5.5, Vector3(3.0, 0.9, 1.0), Color("90be6d"))
	furn(5.0, -5.5, Vector3(3.0, 0.9, 1.0), Color("f9c74f"))
	# Kühlschrank (Deko)
	furn(9.3, -9.2, Vector3(1.1, 2.1, 1.0), Color("e9f5f9"))
	# Abfalleimer (ohne Kollision, damit man Sachen reinwerfen kann)
	var bin := MeshInstance3D.new()
	bin.mesh = Look.cyl(0.45, 0.38, 0.9)
	bin.material_override = Look.mat(Color("6c757d"))
	bin.position = TRASH + Vector3(0, 0.45, 0)
	add_child(bin)
	sign3d(TRASH + Vector3(0, 1.4, 0), "ABFALL", Color("dee2e6"), 40, true)
	for h in EXT_HOOKS:
		sign3d(h + Vector3(0, 1.0, 0), "FEUERLÖSCHER", Color("ff8fa3"), 30, true)


# ---------- TV-Kamera und Publikum ----------

func _build_camera_and_audience() -> void:
	# Stativ
	for a in [0.0, 2.1, 4.2]:
		var leg := box(Vector3(CAM_POS.x + sin(a) * 0.35, 0.75, CAM_POS.z + cos(a) * 0.35), Vector3(0.06, 1.5, 0.06), Look.INK, false)
		leg.rotation = Vector3(cos(a) * 0.2, 0, -sin(a) * 0.2)
	tv_head = Node3D.new()
	tv_head.position = CAM_POS
	add_child(tv_head)
	Look.part(tv_head, Look.box(Vector3(0.5, 0.45, 0.8)), Color("343a40"), Vector3(0, 0, 0.15))
	Look.part(tv_head, Look.cyl(0.14, 0.14, 0.35), Look.INK, Vector3(0, 0, -0.4), Vector3(PI / 2, 0, 0))
	on_air_lamp = Look.part(tv_head, Look.sphere(0.07), Color("ff1f3d"), Vector3(0, 0.3, 0.0))
	on_air_lamp.material_override = Look.mat(Color("ff1f3d"), false, 1.0, 3.0)
	# Tribüne
	furn(0.0, 11.4, Vector3(16, 0.4, 1.2), Color("4a4e69"))
	furn(0.0, 12.5, Vector3(16, 0.8, 1.0), Color("4a4e69"))
	if Net.dedicated:
		return
	var n := 0
	for row in 2:
		for i in 8:
			var b := Blob.new()
			add_child(b)
			b.build(Color.from_hsv(randf(), 0.45, 0.95), randi() % Blob.HAT_COUNT)
			b.position = Vector3(-7.0 + i * 2.0 + randf_range(-0.3, 0.3), 0.4 + row * 0.4, 11.4 + row * 1.1)
			b.rotation.y = PI
			b.scale = Vector3.ONE * 0.85
			_audience.append({"blob": b, "jump": 0.0, "base": b.position})
			n += 1


## Publikum jubelt (nur Anzeige)
func cheer() -> void:
	for a in _audience:
		a["jump"] = randf_range(0.0, 0.4)


func _physics_process(delta: float) -> void:
	for a in _audience:
		var b: Blob = a["blob"]
		var v := Vector3.ZERO
		if a["jump"] > 0.0:
			a["jump"] -= delta
			if a["jump"] <= 0.0:
				b.jump()
				a["jump"] = 0.0
		b.animate(delta, v, true, 0)


# ---------- Kamera-Mathematik (Server und Clients rechnen gleich) ----------

## Liefert [Transform3D, fov] der TV-Kamera, während sie von Einstellung a nach b schwenkt.
func cam_transform(a: int, b: int, t: float) -> Array:
	var sa: Dictionary = SHOTS[a]
	var sb: Dictionary = SHOTS[b]
	var e := smoothstep(0.0, 1.0, clampf(t, 0.0, 1.0))
	var look: Vector3 = (sa["look"] as Vector3).lerp(sb["look"], e)
	var fov := lerpf(sa["fov"], sb["fov"], e)
	return [Transform3D(Basis(), CAM_POS).looking_at(look, Vector3.UP), fov]


## Ist der Punkt im Bild der TV-Kamera (und nicht hinter einer Wand)?
func in_frame(cam: Array, p: Vector3) -> bool:
	var xf: Transform3D = cam[0]
	var local := xf.affine_inverse() * p
	if local.z > -0.5:
		return false
	var tv := tan(deg_to_rad(cam[1]) * 0.5)
	var th := tv * ASPECT
	if absf(local.x / -local.z) > th or absf(local.y / -local.z) > tv:
		return false
	var q := PhysicsRayQueryParameters3D.create(xf.origin, p, 1)
	return get_world_3d().direct_space_state.intersect_ray(q).is_empty()


## Kamerakopf drehen und die rote Bildfläche auf dem Boden zeichnen (nur Clients).
func show_camera(cam: Array, live: bool) -> void:
	var xf: Transform3D = cam[0]
	tv_head.global_transform = xf
	on_air_lamp.visible = live
	if _frame_mesh == null:
		return
	var tv := tan(deg_to_rad(cam[1]) * 0.5)
	var th := tv * ASPECT
	var pts: Array = []
	for c in [Vector2(-1, -1), Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1)]:
		var dir: Vector3 = xf.basis * Vector3(c.x * th, c.y * tv, -1.0)
		var p: Vector3
		if dir.y < -0.01:
			var t := (0.03 - xf.origin.y) / dir.y
			p = xf.origin + dir * minf(t, 20.0 / dir.length())
		else:
			p = xf.origin + dir.normalized() * 20.0
		p.y = 0.03
		pts.append(p)
	_frame_mesh.clear_surfaces()
	_frame_mesh.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in [0, 1, 2, 0, 2, 3]:
		_frame_mesh.surface_add_vertex(pts[i])
	_frame_mesh.surface_end()


func _build_frame_marker() -> void:
	_frame_mesh = ImmediateMesh.new()
	var mi := MeshInstance3D.new()
	mi.mesh = _frame_mesh
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.albedo_color = Color(1.0, 0.15, 0.2, 0.16)
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.no_depth_test = false
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)


func set_recipe_text(t: String) -> void:
	recipe_label.text = t


func set_pot_text(t: String) -> void:
	pot_label.text = t


func spawn_point(i: int) -> Vector3:
	return Vector3(-3.0 + (i % 5) * 1.5, 0.1, 3.4 + int(i / 5) * 1.2)


func lobby_point() -> Vector3:
	return Vector3(randf_range(-4, 4), 0.1, randf_range(-6.5, -3.5))
