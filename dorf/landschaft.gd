class_name Landschaft
extends Node3D
## Lädt das Dorf und macht es lebendig: Wasser, Gras, Rauch, Mühle, Brunnen, Laternen.
## Viele gleiche Dinge (Bäume, Zäune …) werden zu Gruppen zusammengefasst, damit es flüssig läuft.

const WASSER := """shader_type spatial;
render_mode cull_disabled, specular_disabled;
uniform vec3 sonne = vec3(0.6, 0.5, 0.5);
varying vec3 w;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	vec2 p = w.xz * vec2(0.5, 1.1) - vec2(TIME * 0.35, 0.0);
	float a = n(p * 1.3 + n(p * 0.7) * 1.5);
	float b = n(p * 3.1 - vec2(TIME * 0.4, 0.0));
	float ufer = UV.x;
	vec3 c = mix(vec3(0.02, 0.20, 0.25), vec3(0.06, 0.37, 0.41), a);
	c = mix(c, vec3(0.15, 0.47, 0.42), ufer * 0.7);
	float glanz = smoothstep(0.62, 0.7, a * 0.7 + b * 0.35);
	float schaum = smoothstep(0.8, 1.0, ufer + (b - 0.5) * 0.45);
	ALBEDO = mix(c + glanz * 0.07, vec3(0.86, 0.94, 0.94), schaum * 0.8);
	NORMAL = normalize(NORMAL + (VIEW_MATRIX * vec4(a - 0.5 + (b - 0.5) * 0.8, 0.0, b - 0.5, 0.0)).xyz * 0.3);
	ROUGHNESS = 0.22;
	METALLIC = 0.0;
	SPECULAR = 0.35;
	// Glitzern: Auf kleinen Wellen tanzen Sonnenlichter, am stärksten in Richtung Sonne
	float g1 = n(p * 8.0 + vec2(TIME * 0.9, 0.0));
	float g2 = n(p * 10.0 - vec2(0.0, TIME * 0.7));
	vec3 welle = normalize(vec3((g1 - 0.5) * 0.55 + (a - 0.5) * 0.3, 1.0, (g2 - 0.5) * 0.55));
	vec3 blick = normalize((INV_VIEW_MATRIX * vec4(VIEW, 0.0)).xyz);
	float sp = max(dot(reflect(-blick, welle), sonne), 0.0);
	EMISSION = vec3(1.0, 0.88, 0.62) * (smoothstep(0.955, 0.995, sp) * 0.75 + pow(sp, 10.0) * 0.07) * (1.0 - schaum);
	ALPHA = mix(0.92, 0.66, ufer);
}"""
const GRAS := """shader_type spatial;
render_mode cull_disabled, specular_disabled, diffuse_lambert_wrap;
uniform vec3 held = vec3(0.0);
uniform sampler2D wolken : repeat_enable, filter_linear_mipmap, hint_default_white;
varying float hoch;
varying float wo;
varying vec3 farbe;
void vertex() {
	hoch = UV.y;
	vec3 o = MODEL_MATRIX[3].xyz;
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float s = sin(TIME * 1.6 + o.x * 0.35 + o.z * 0.5) * 0.09 + sin(TIME * 3.7 + o.x * 1.9) * 0.03;
	vec3 d = w - held;
	float nah = 1.0 - smoothstep(0.2, 0.75, length(d.xz));
	w.xz += (vec2(s, s * 0.6) + normalize(d.xz + 0.001) * nah * 0.35) * hoch * hoch;
	w.y -= nah * hoch * 0.18;
	VERTEX = (inverse(MODEL_MATRIX) * vec4(w, 1.0)).xyz;
	NORMAL = normalize((inverse(MODEL_MATRIX) * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
	farbe = INSTANCE_CUSTOM.rgb;
	wo = smoothstep(0.36, 0.56, textureLod(wolken, o.xz / 150.0 + TIME * vec2(0.0034, 0.0016), 0.0).r);
}
void fragment() {
	ALBEDO = mix(farbe * 0.75, farbe * 1.45, hoch) * mix(vec3(0.66, 0.73, 0.86), vec3(1.0), wo);
	BACKLIGHT = farbe * hoch * 0.7;
	ROUGHNESS = 1.0;
	NORMAL = normalize((VIEW_MATRIX * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
}"""

const FERNWALD := """shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap;
uniform sampler2D rausch : repeat_enable, filter_linear_mipmap;
varying vec3 o;
varying float h;
void vertex() {
	h = VERTEX.y;
	o = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	COLOR.rgb = pow(COLOR.rgb, vec3(2.2));
}
void fragment() {
	// Büschel aus Rauschen, damit die Kugeln von weitem wie Laub aussehen
	vec2 u = o.xz * 0.13 + o.y * vec2(0.10, -0.12);
	vec3 r = vec3(texture(rausch, u).r, texture(rausch, u + 0.37).r, texture(rausch, u * 1.7 + 0.71).r) - 0.5;
	NORMAL = normalize(NORMAL + r * 1.5);
	ALBEDO = COLOR.rgb * vec3(1.9, 2.0, 1.5) * mix(0.62, 1.15, smoothstep(0.6, 4.0, h)) * (1.0 + r.x * 1.2);
	BACKLIGHT = COLOR.rgb * 0.8;
	ROUGHNESS = 1.0;
}"""

var szene: Node3D
var welt := Welt.new()
var dinge := {}                     # Name → Knoten mit "art"
var fluegel: Array = []
var handy := false
var rausch: Texture2D               # weiches Rauschen für Nebel und Wolkenschatten
var _gras_mat: ShaderMaterial
var _wasser_mat: ShaderMaterial
var _t := 0.0


func laden(auf_handy := false) -> void:
	handy = auf_handy
	szene = (load("res://dorf/dorf.tscn") as PackedScene).instantiate()
	welt.lesen(szene)
	for n in szene.find_children("*", "Node3D", true, false):
		if n.has_meta("art"):
			dinge[str(n.name)] = n
		if n.has_meta("fluegel"):
			fluegel.append(n)
	add_child(szene)
	_gruppieren()
	_wasser()
	_gras()
	_brunnen()
	rausch = Stimmung.rauschbild()
	_huegel()
	_gras_mat.set_shader_parameter("wolken", rausch)
	(load("res://dorf/material/boden.tres") as ShaderMaterial).set_shader_parameter("wolken", rausch)
	for n in szene.find_children("*", "MeshInstance3D", true, false):
		if n.get_parent().name == "Haeuser" and str(n.name).begins_with("haus") or str(n.name).begins_with("taverne"):
			_rauch(n)
		if n.has_meta("licht") and not handy and Vector2(n.position.x, n.position.z).length() < 20.0:
			pass


func _gruppieren() -> void:
	var g := {}
	for n in szene.find_children("*", "MeshInstance3D", true, false):
		if n.has_meta("art") or n.has_meta("fluegel") or n.get_parent().name in ["Boden", "Haeuser"]:
			continue
		var key := [n.mesh, Vector2i(int(floor(n.position.x / 50.0)), int(floor(n.position.z / 50.0)))]
		if not g.has(key):
			g[key] = []
		g[key].append(n)
	for k in g:
		var l: Array = g[k]
		if l.size() < 2:
			continue
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = k[0]
		mm.instance_count = l.size()
		for i in l.size():
			mm.set_instance_transform(i, l[i].transform)
			l[i].queue_free()
		var mi := MultiMeshInstance3D.new()
		mi.multimesh = mm
		var klein: bool = (k[0] as Mesh).get_aabb().size.length() < 2.6
		if klein:
			mi.visibility_range_end = 75.0
			if handy:
				mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mi)


func _wasser() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var n := 130
	for i in n + 1:
		var x := -260.0 + 520.0 * i / n
		for j in 7:
			var k := (j - 3) / 3.0
			st.set_uv(Vector2(absf(k), 0))
			st.set_normal(Vector3.UP)
			st.add_vertex(Vector3(x, Welt.WASSER, Welt.fluss_z(x) + k * (4.6 + 0.8 * sin(x * 0.19)) * 1.12))
	for i in n:
		for j in 6:
			var q := i * 7 + j
			for e in [q, q + 7, q + 1, q + 1, q + 7, q + 8]:
				st.add_index(e)
	var sh := Shader.new()
	sh.code = WASSER
	var m := ShaderMaterial.new()
	m.shader = sh
	_wasser_mat = m
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
	# Brunnenbecken
	var p := MeshInstance3D.new()
	var cy := CylinderMesh.new()
	cy.top_radius = 2.5
	cy.bottom_radius = 2.5
	cy.height = 0.02
	cy.radial_segments = 8
	p.mesh = cy
	p.material_override = m
	p.position.y = 0.72
	p.rotation.y = PI / 8
	add_child(p)


func _buschel() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var r := RandomNumberGenerator.new()
	r.seed = 3
	for i in 7:
		var a := TAU * i / 7 + r.randf()
		var o := Vector3(cos(a), 0, sin(a)) * r.randf_range(0.03, 0.14)
		var q := Vector3(-sin(a), 0, cos(a)) * 0.028
		var h := r.randf_range(0.22, 0.42)
		var aus := Vector3(cos(a), 0, sin(a)) * r.randf_range(0.05, 0.16)
		for v in [[o - q, 0.0], [o + q, 0.0], [o + aus * 0.4 - q * 0.8 + Vector3(0, h * 0.6, 0), 0.6], [o + q, 0.0], [o + aus * 0.4 + q * 0.8 + Vector3(0, h * 0.6, 0), 0.6],
				[o + aus * 0.4 - q * 0.8 + Vector3(0, h * 0.6, 0), 0.6], [o + aus * 0.4 - q * 0.8 + Vector3(0, h * 0.6, 0), 0.6], [o + aus * 0.4 + q * 0.8 + Vector3(0, h * 0.6, 0), 0.6], [o + aus + Vector3(0, h, 0), 1.0]]:
			st.set_uv(Vector2(0, v[1]))
			st.set_normal(Vector3.UP)
			st.add_vertex(v[0])
	return st.commit()


func _gras() -> void:
	var sh := Shader.new()
	sh.code = GRAS
	_gras_mat = ShaderMaterial.new()
	_gras_mat.shader = sh
	var me := _buschel()
	var r := RandomNumberGenerator.new()
	r.seed = 11
	var zellen := {}
	var viel := 9000 if handy else 30000
	for i in viel:
		var x := r.randf_range(-74, 74)
		var z := r.randf_range(-74, 74)
		var b := Welt.belag(x, z)
		var dicht := 1.0 - (b.r + b.g) * 1.15
		if Welt.fluss(x, z) < 1.16 or r.randf() > dicht:
			# zwischen den Pflastersteinen spriesst nur selten etwas
			if b.r < 0.5 or r.randf() > 0.05 or Vector2(x, z).length() < 4.0:
				continue
		if Welt.rauschen(x * 5.0, z * 5.0) < -0.12 and r.randf() < 0.7:
			continue
		var key := Vector2i(int(floor(x / 25.0)), int(floor(z / 25.0)))
		if not zellen.has(key):
			zellen[key] = []
		zellen[key].append([Vector3(x, Welt.boden(x, z) - 0.02, z), b])
	for k in zellen:
		var l: Array = zellen[k]
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_custom_data = true
		mm.mesh = me
		mm.instance_count = l.size()
		for i in l.size():
			var s := r.randf_range(0.65, 1.35) * (0.6 if l[i][1].r > 0.3 else 1.0)
			mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, r.randf() * TAU).scaled(Vector3.ONE * s), l[i][0]))
			var c := Color(0.17, 0.27, 0.06).lerp(Color(0.37, 0.39, 0.09), clampf(Welt.rauschen(l[i][0].x * 3.0, l[i][0].z * 3.0) + 0.45 + r.randf_range(-0.2, 0.2), 0, 1))
			mm.set_instance_custom_data(i, c)
		var mi := MultiMeshInstance3D.new()
		mi.multimesh = mm
		mi.material_override = _gras_mat
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.visibility_range_end = 45.0 if handy else 70.0
		add_child(mi)


## Wald auf den fernen Hügeln: einfache Kugeln, dicht gestreut
func _huegel() -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 5
	var l: Array = []
	while l.size() < 1100:
		var a := r.randf() * TAU
		var d := r.randf_range(84.0, 215.0)
		var p := Vector3(cos(a) * d, 0, sin(a) * d)
		if Welt.rauschen(p.x * 1.3 + 40.0, p.z * 1.3) < 0.02 and r.randf() > 0.12 or Welt.fluss(p.x, p.z) < 2.5:
			continue
		p.y = Welt.boden(p.x, p.z)
		l.append(p)
	var b := Bau.new()
	b.ball("matt", Vector3(0, 2.6, 0), Vector3(1.9, 2.2, 1.9), Color("ffffff"), 7 if handy else 11)
	b.ball("matt", Vector3(0.9, 1.9, 0.5), Vector3(1.4, 1.5, 1.4), Color("dddddd"), 6 if handy else 9)
	b.cyl("matt", Vector3(0, -0.3, 0), 0.25, 0.2, 1.6, Color("8a6a50"), 5)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = b.commit()
	mm.instance_count = l.size()
	for i in l.size():
		mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, r.randf() * TAU).scaled(Vector3(1, r.randf_range(0.9, 1.5), 1) * r.randf_range(0.9, 1.9)), l[i]))
		mm.set_instance_color(i, Color("2c4d22").lerp(Color("55702c"), r.randf()))
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	var sh := Shader.new()
	sh.code = FERNWALD
	var fm := ShaderMaterial.new()
	fm.shader = sh
	fm.set_shader_parameter("rausch", rausch)
	mi.material_override = fm
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)


func _teilchen(anzahl: int, leben: float, groesse: float, farbe: Color, ende: Color) -> CPUParticles3D:
	var p := CPUParticles3D.new()
	p.amount = anzahl
	p.lifetime = leben
	var q := SphereMesh.new()
	q.radius = groesse
	q.height = groesse * 2
	q.radial_segments = 8
	q.rings = 4
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	q.material = m
	p.mesh = q
	var g := Gradient.new()
	g.set_color(0, farbe)
	g.set_color(1, ende)
	p.color_ramp = g
	p.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(p)
	return p


func _rauch(n: Node3D) -> void:
	var lokal: Vector3 = {"haus_a": Vector3(1.8, 8.0, -1.1), "haus_b": Vector3(-2.4, 8.5, -1.2), "haus_c": Vector3(-1.2, 8.2, 1.4), "haus_d": Vector3(-1.6, 5.9, -0.8), "taverne": Vector3(3.8, 10.0, -1.5)}.get(str(n.name).rsplit("_", true, 1)[0], Vector3.ZERO)
	if lokal == Vector3.ZERO or (handy and not str(n.name).begins_with("taverne")):
		return
	var p := _teilchen(9, 5.0, 0.22, Color(0.97, 0.95, 0.93, 0.6), Color(1, 1, 1, 0.0))
	p.position = n.transform * lokal
	p.direction = Vector3(0.25, 1, 0.1)
	p.spread = 9.0
	p.gravity = Vector3(0.12, 0.05, 0)
	p.initial_velocity_min = 0.55
	p.initial_velocity_max = 0.8
	p.scale_amount_min = 0.8
	p.scale_amount_max = 1.4
	var c := Curve.new()
	c.add_point(Vector2(0, 0.5))
	c.add_point(Vector2(1, 1.0))
	p.scale_amount_curve = c
	p.scale_amount_max = 2.4
	p.preprocess = 5.0


func _brunnen() -> void:
	## Strahl aus dem Schnabel der goldenen Ente
	var r := Basis(Vector3.UP, PI * 0.75)
	var start := Vector3(0, 1.83, 0) + r * Vector3(1.12, 1.7, 0)
	var d := (r * Vector3.RIGHT).normalized()
	var pts: Array = []
	for i in 9:
		var t := i / 8.0 * 0.62
		pts.append(start + d * t * 1.4 + Vector3(0, 0.5 * t - 4.9 * t * t, 0))
	var b := Bau.new()
	b.tube("matt", pts, 0.045, Color("cfeef2"), 7)
	var mi := MeshInstance3D.new()
	mi.mesh = b.commit()
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(0.75, 0.93, 0.97, 0.75)
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.roughness = 0.1
	m.emission_enabled = true
	m.emission = Color(0.3, 0.45, 0.5)
	mi.material_override = m
	add_child(mi)
	var p := _teilchen(18, 0.5, 0.035, Color(0.9, 0.98, 1, 0.9), Color(0.9, 0.98, 1, 0))
	p.position = pts[-1]
	p.position.y = 0.76
	p.direction = Vector3.UP
	p.spread = 40
	p.initial_velocity_min = 0.8
	p.initial_velocity_max = 1.6


## Richtung zur Sonne, für das Glitzern auf dem Wasser
func sonne(v: Vector3) -> void:
	_wasser_mat.set_shader_parameter("sonne", v)


func held(p: Vector3) -> void:
	if _gras_mat:
		_gras_mat.set_shader_parameter("held", p)


func _process(delta: float) -> void:
	_t += delta
	for f in fluegel:
		f.rotate_object_local(Vector3.BACK, -delta * 0.55)
