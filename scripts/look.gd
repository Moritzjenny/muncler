class_name Look
extends RefCounted
## Farben und Materialien für den Comic-Look (weiche Toon-Schatten, dunkle Umrisse).

const PLAYER_COLORS := [
	Color("ff5a5f"), Color("3ec1ff"), Color("ffd23f"), Color("7bd36b"),
	Color("b57bff"), Color("ff9f43"), Color("ff7eb9"), Color("4ee6c4"),
]
const INK := Color("1d1626")

static var _cache := {}
static var _outline: ShaderMaterial


static func player_color(idx: int) -> Color:
	return PLAYER_COLORS[idx % PLAYER_COLORS.size()]


## Umriss-Material: zeichnet die Rückseite etwas aufgeblasen in dunkler Farbe.
static func outline() -> ShaderMaterial:
	if _outline == null:
		var sh := Shader.new()
		sh.code = """shader_type spatial;
render_mode unshaded, cull_front;
uniform float grow = 0.02;
void vertex() { VERTEX += NORMAL * grow; }
void fragment() { ALBEDO = vec3(0.11, 0.086, 0.15); }
"""
		_outline = ShaderMaterial.new()
		_outline.shader = sh
	return _outline


static func mat(color: Color, with_outline := true, alpha := 1.0, glow := 0.0) -> StandardMaterial3D:
	var key := "%s|%s|%.2f|%.2f" % [color.to_html(false), with_outline, alpha, glow]
	if _cache.has(key):
		return _cache[key]
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(color.r, color.g, color.b, alpha)
	m.roughness = 0.55
	m.diffuse_mode = BaseMaterial3D.DIFFUSE_TOON
	m.specular_mode = BaseMaterial3D.SPECULAR_TOON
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


## Matte Variante eines Materials (ohne Glanzlicht), zwischengespeichert
static var _matte_cache := {}
static func matte(m: StandardMaterial3D) -> StandardMaterial3D:
	if _matte_cache.has(m):
		return _matte_cache[m]
	var c: StandardMaterial3D = m.duplicate()
	c.specular_mode = BaseMaterial3D.SPECULAR_DISABLED
	c.next_pass = m.next_pass
	_matte_cache[m] = c
	return c


## Hilfsfunktion: ein Mesh mit Material an einen Knoten hängen.
static func part(parent: Node3D, mesh: Mesh, color: Color, pos := Vector3.ZERO, rot := Vector3.ZERO,
		scl := Vector3.ONE, with_outline := true) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = mat(color, with_outline)
	mi.position = pos
	mi.rotation = rot
	mi.scale = scl
	parent.add_child(mi)
	return mi


static func sphere(r: float) -> SphereMesh:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2.0
	s.radial_segments = 24
	s.rings = 12
	return s


static func cyl(top: float, bottom: float, h: float) -> CylinderMesh:
	var c := CylinderMesh.new()
	c.top_radius = top
	c.bottom_radius = bottom
	c.height = h
	c.radial_segments = 20
	return c


static func box(size: Vector3) -> BoxMesh:
	var b := BoxMesh.new()
	b.size = size
	return b


static func capsule(r: float, h: float) -> CapsuleMesh:
	var c := CapsuleMesh.new()
	c.radius = r
	c.height = maxf(h, r * 2.0)
	return c


## Schwebender Comic-Text (z.B. "MAMPF!"), steigt auf und verblasst.
static func popup(parent: Node3D, pos: Vector3, text: String, color: Color, size := 72) -> void:
	var l := Label3D.new()
	l.text = text
	l.font_size = size
	l.outline_size = 18
	l.modulate = color
	l.outline_modulate = INK
	l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	l.no_depth_test = true
	l.render_priority = 10
	l.outline_render_priority = 9
	l.pixel_size = 0.005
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
