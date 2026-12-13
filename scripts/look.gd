class_name Look
extends RefCounted
## Der Look aus einem Guss: runde Spielzeug-Formen, Bonbonfarben, dunkle Umrisse,
## eine runde Schrift. Alles, was im Spiel zu sehen ist, holt Farben und Formen von hier.

const INK := Color("2a1f3d")          # Umrisse und Schrift (dunkles Violett statt Schwarz)
const WHITE := Color("f7f4fa")
const PINK := Color("f092b4")
const BLUE := Color("86c5ea")
const YELLOW := Color("f5d06f")
const GREEN := Color("93d3ae")
const PURPLE := Color("b5a5e3")
const ORANGE := Color("f2b07c")
const RED := Color("ec8585")
const TEAL := Color("86cfc4")
const CANDY := [PINK, BLUE, YELLOW, GREEN, PURPLE, ORANGE, RED, TEAL]
## Körperfarben der Figuren
const BODY_COLORS := [
	Color("ec8585"), Color("86c5ea"), Color("f5d06f"), Color("93d3ae"), Color("b5a5e3"), Color("f2b07c"),
	Color("f092b4"), Color("86cfc4"), Color("e6b58f"), Color("a9c98f"), Color("dba3a8"), Color("a9bfe8"),
]

static var _cache := {}
static var _mesh_cache := {}
static var _outline: ShaderMaterial
static var _font: Font
static var _font_bold: Font


## Umriss-Material: zeichnet die Rückseite etwas aufgeblasen in dunkler Farbe.
static func outline() -> ShaderMaterial:
	if _outline == null:
		var sh := Shader.new()
		sh.code = """shader_type spatial;
render_mode unshaded, cull_front;
uniform float grow = 0.022;
void vertex() { VERTEX += NORMAL * grow; }
void fragment() { ALBEDO = vec3(0.165, 0.12, 0.24); }
"""
		_outline = ShaderMaterial.new()
		_outline.shader = sh
	return _outline


## Glänzendes Material (Figuren, kleine Dinge)
static func mat(color: Color, with_outline := true, alpha := 1.0, glow := 0.0) -> StandardMaterial3D:
	return _mat(color, with_outline, alpha, glow, true)


## Mattes Material (Möbel, Wände, Böden): ohne Glanzlicht, sonst werden grosse Flächen weiss
static func flat(color: Color, with_outline := true, alpha := 1.0, glow := 0.0) -> StandardMaterial3D:
	return _mat(color, with_outline, alpha, glow, false)


static func _mat(color: Color, with_outline: bool, alpha: float, glow: float, shiny: bool) -> StandardMaterial3D:
	var key := "%s|%s|%.2f|%.2f|%s" % [color.to_html(false), with_outline, alpha, glow, shiny]
	if _cache.has(key):
		return _cache[key]
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(color.r, color.g, color.b, alpha)
	m.roughness = 0.55
	m.diffuse_mode = BaseMaterial3D.DIFFUSE_TOON
	m.specular_mode = BaseMaterial3D.SPECULAR_TOON if shiny else BaseMaterial3D.SPECULAR_DISABLED
	if alpha < 1.0:
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	if glow > 0.0:
		m.emission_enabled = true
		m.emission = color
		m.emission_energy_multiplier = glow
	if with_outline and alpha >= 1.0:
		m.next_pass = outline()
	_cache[key] = m
	return m


## Schachbrett-Boden in zwei Farbtönen (Kachelgrösse in Metern)
static func checker(a: Color, b: Color, tile := 1.0) -> StandardMaterial3D:
	var key := "chk|%s|%s|%.2f" % [a.to_html(false), b.to_html(false), tile]
	if _cache.has(key):
		return _cache[key]
	var img := Image.create(2, 2, false, Image.FORMAT_RGB8)
	img.set_pixel(0, 0, a)
	img.set_pixel(1, 1, a)
	img.set_pixel(1, 0, b)
	img.set_pixel(0, 1, b)
	var m := StandardMaterial3D.new()
	m.albedo_texture = ImageTexture.create_from_image(img)
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	m.uv1_triplanar = true
	m.uv1_world_triplanar = true
	m.uv1_scale = Vector3.ONE * (0.5 / tile)
	m.diffuse_mode = BaseMaterial3D.DIFFUSE_TOON
	m.specular_mode = BaseMaterial3D.SPECULAR_DISABLED
	_cache[key] = m
	return m


## Die runde Schrift (Fredoka). bold = fett für Titel und Schilder.
static func font(bold := true) -> Font:
	if Net.dedicated:
		return null   # der Server ohne Grafik braucht keine Schrift
	if _font == null and ResourceLoader.exists("res://fonts/Fredoka.ttf"):
		var base: Font = load("res://fonts/Fredoka.ttf")
		var ts := TextServerManager.get_primary_interface()
		var f := FontVariation.new()
		f.base_font = base
		f.variation_opentype = {ts.name_to_tag("wght"): 500}
		_font = f
		var fb := FontVariation.new()
		fb.base_font = base
		fb.variation_opentype = {ts.name_to_tag("wght"): 700}
		_font_bold = fb
	return _font_bold if bold else _font


## Hilfsfunktion: ein Mesh mit Material an einen Knoten hängen.
static func part(parent: Node3D, mesh: Mesh, color: Color, pos := Vector3.ZERO, rot := Vector3.ZERO,
		scl := Vector3.ONE, with_outline := true, shiny := true) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = _mat(color, with_outline, 1.0, 0.0, shiny)
	mi.position = pos
	mi.rotation = rot
	mi.scale = scl
	parent.add_child(mi)
	return mi


static func sphere(r: float) -> SphereMesh:
	var key := "sph|%.3f" % r
	if not _mesh_cache.has(key):
		var s := SphereMesh.new()
		s.radius = r
		s.height = r * 2.0
		s.radial_segments = 24
		s.rings = 12
		_mesh_cache[key] = s
	return _mesh_cache[key]


static func cyl(top: float, bottom: float, h: float) -> CylinderMesh:
	var key := "cyl|%.3f|%.3f|%.3f" % [top, bottom, h]
	if not _mesh_cache.has(key):
		var c := CylinderMesh.new()
		c.top_radius = top
		c.bottom_radius = bottom
		c.height = h
		c.radial_segments = 24
		_mesh_cache[key] = c
	return _mesh_cache[key]


static func box(size: Vector3) -> BoxMesh:
	var b := BoxMesh.new()
	b.size = size
	return b


static func capsule(r: float, h: float) -> CapsuleMesh:
	var key := "cap|%.3f|%.3f" % [r, h]
	if not _mesh_cache.has(key):
		var c := CapsuleMesh.new()
		c.radius = r
		c.height = maxf(h, r * 2.0)
		_mesh_cache[key] = c
	return _mesh_cache[key]


## Quader mit runden Kanten und Ecken: die Grundform für Wände und Möbel.
static func rbox(size: Vector3, r := 0.08) -> ArrayMesh:
	var h := size * 0.5
	r = clampf(r, 0.005, minf(h.x, minf(h.y, h.z)) - 0.001)
	var key := "rbox|%.3f|%.3f|%.3f|%.3f" % [size.x, size.y, size.z, r]
	if _mesh_cache.has(key):
		return _mesh_cache[key]
	var inner := h - Vector3(r, r, r)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for axis in 3:
		var u := (axis + 1) % 3
		var v := (axis + 2) % 3
		var cu := _rbox_coords(h[u], r)
		var cv := _rbox_coords(h[v], r)
		for sgn in [-1.0, 1.0]:
			for i in cu.size() - 1:
				for j in cv.size() - 1:
					var quad: Array = []
					for c in [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]:
						var p := Vector3.ZERO
						p[axis] = sgn * h[axis]
						p[u] = cu[c[0]]
						p[v] = cv[c[1]]
						var q := p.clamp(-inner, inner)
						var n := (p - q).normalized()
						quad.append([q + n * r, n])
					_rbox_tri(st, quad[0], quad[1], quad[2])
					_rbox_tri(st, quad[0], quad[2], quad[3])
	var mesh := st.commit()
	_mesh_cache[key] = mesh
	return mesh


static func _rbox_coords(hh: float, r: float) -> Array:
	var out: Array = [-hh, -hh + r * 0.3, -hh + r * 0.65, -hh + r]
	if hh - r > -hh + r + 0.0005:
		out.append(hh - r)
	out.append_array([hh - r * 0.65, hh - r * 0.3, hh])
	return out


static func _rbox_tri(st: SurfaceTool, a: Array, b: Array, c: Array) -> void:
	var pa: Vector3 = a[0]
	var pb: Vector3 = b[0]
	var pc: Vector3 = c[0]
	var cross := (pb - pa).cross(pc - pa)
	if cross.length_squared() < 1e-12:
		return
	# Godot: Vorderseite = im Uhrzeigersinn, von aussen gesehen
	var order: Array = [a, b, c]
	var nsum: Vector3 = a[1] + b[1] + c[1]
	if cross.dot(nsum) > 0.0:
		order = [a, c, b]
	for vert in order:
		st.set_normal(vert[1])
		st.add_vertex(vert[0])


## Beschriftung im Raum (Schild). billboard = dreht sich immer zur Kamera.
static func label3d(text: String, size := 48, color := Color.WHITE, billboard := true) -> Label3D:
	var l := Label3D.new()
	l.text = text
	l.font = font()
	l.font_size = size
	l.outline_size = int(size * 0.28)
	l.modulate = color
	l.outline_modulate = INK
	l.pixel_size = 0.005
	if billboard:
		l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	return l


## Schwebender Comic-Text (z.B. "PFFRRZ!"), steigt auf und verblasst.
static func popup(parent: Node3D, pos: Vector3, text: String, color: Color, size := 72) -> void:
	if Net.dedicated:
		return
	var l := label3d(text, size, color)
	l.no_depth_test = true
	l.render_priority = 10
	l.outline_render_priority = 9
	parent.add_child(l)
	l.global_position = pos + Vector3(randf_range(-0.3, 0.3), randf_range(-0.1, 0.2), randf_range(-0.3, 0.3))
	l.scale = Vector3.ONE * 0.3
	var tw := l.create_tween()
	tw.set_parallel(true)
	tw.tween_property(l, "scale", Vector3.ONE, 0.18).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(l, "global_position:y", l.global_position.y + 0.9, 1.3)
	tw.tween_property(l, "modulate:a", 0.0, 0.9).set_delay(0.4)
	tw.tween_property(l, "outline_modulate:a", 0.0, 0.9).set_delay(0.4)
	tw.chain().tween_callback(l.queue_free)
