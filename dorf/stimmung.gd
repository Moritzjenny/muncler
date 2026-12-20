class_name Stimmung
extends Node3D
## Atmosphäre: Lichtstrahlen unter den Bäumen, Nebel am Bach und im Wald, schwebender Blütenstaub,
## flackerndes Feuer. Alles sind einfache Flächen mit eigenem Shader; echter Volumennebel läuft im Browser nicht.
## Wie stark das alles wirkt, steht hier oben.

const STRAHLEN := 0.46              # Helligkeit der Lichtstrahlen
const NEBEL := 0.30                 # Deckkraft der Nebelschwaden
const STAUB := 0.75                 # Helligkeit des Blütenstaubs

const STRAHL := """shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled, skip_vertex_transform;
uniform vec3 sonne = vec3(0.0, 1.0, 0.0);
uniform vec3 farbe : source_color = vec3(1.0, 0.86, 0.58);
uniform float staerke = 0.3;
varying float hell;
void vertex() {
	vec3 fuss = MODEL_MATRIX[3].xyz;
	float breit = length(MODEL_MATRIX[0].xyz);
	float lang = length(MODEL_MATRIX[1].xyz);
	vec3 mitte = fuss + sonne * lang * 0.4;
	vec3 zu = CAMERA_POSITION_WORLD - mitte;
	float ab = length(zu);
	zu /= max(ab, 0.01);
	vec3 q = cross(sonne, zu);
	float schraeg = length(q);
	// Streifen liegt immer entlang der Sonne und dreht sich um diese Achse zur Kamera
	vec3 w = fuss + sonne * (UV.y * lang) + q / max(schraeg, 0.05) * (UV.x - 0.5) * breit;
	VERTEX = (VIEW_MATRIX * vec4(w, 1.0)).xyz;
	NORMAL = vec3(0.0, 0.0, 1.0);
	float gegen = max(dot(-zu, sonne), 0.0);
	float atmen = 0.72 + 0.28 * sin(TIME * 0.35 + fuss.x * 1.7 + fuss.z * 2.3);
	hell = staerke * atmen * (0.75 + 1.0 * gegen * gegen) * smoothstep(0.12, 0.5, schraeg)
		* smoothstep(2.0, 7.0, ab) * (1.0 - smoothstep(38.0, 62.0, ab));
}
void fragment() {
	float x = sin(UV.x * PI);
	float faden = 0.75 + 0.25 * sin(UV.x * 19.0 + TIME * 0.2);
	float y = smoothstep(0.0, 0.32, UV.y) * (1.0 - smoothstep(0.55, 1.0, UV.y));
	ALBEDO = farbe * (x * x * y * faden * hell);
	ALPHA = 1.0;
}"""

const SCHWADEN := """shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled, skip_vertex_transform;
uniform sampler2D rausch : repeat_enable, filter_linear_mipmap;
uniform vec3 farbe : source_color = vec3(0.93, 0.95, 0.94);
uniform vec3 sonnig : source_color = vec3(1.0, 0.90, 0.72);
uniform vec3 sonne = vec3(0.0, 1.0, 0.0);
uniform float staerke = 0.3;
varying float dicht;
varying float warm;
varying vec2 ort;
void vertex() {
	vec3 m = MODEL_MATRIX[3].xyz;
	float breit = length(MODEL_MATRIX[0].xyz);
	float hoch = length(MODEL_MATRIX[1].xyz);
	m.x += sin(TIME * 0.05 + m.z) * 1.6;
	vec3 zu = CAMERA_POSITION_WORLD - m;
	float ab = length(zu.xz);
	vec3 rechts = vec3(zu.z, 0.0, -zu.x) / max(ab, 0.01);
	vec3 w = m + rechts * (UV.x - 0.5) * breit + vec3(0.0, (1.0 - UV.y) * hoch, 0.0);
	VERTEX = (VIEW_MATRIX * vec4(w, 1.0)).xyz;
	NORMAL = vec3(0.0, 0.0, 1.0);
	// nah verschwindet der Nebel, sonst sähe man die Flächen
	dicht = staerke * smoothstep(5.0, 16.0, ab) * (1.0 - smoothstep(75.0, 120.0, ab));
	warm = pow(max(dot(normalize(-zu), normalize(vec3(sonne.x, 0.15, sonne.z))), 0.0), 2.0);
	ort = m.xz * 0.07;
}
void fragment() {
	vec2 u = vec2(UV.x * 0.8, UV.y * 0.35) + ort;
	float a = texture(rausch, u + vec2(TIME * 0.008, 0.0)).r * 0.6 + texture(rausch, u * 2.1 - vec2(TIME * 0.013, 0.0)).r * 0.4;
	float rand = sin(UV.x * PI) * smoothstep(0.0, 0.55, UV.y) * (1.0 - smoothstep(0.78, 1.0, UV.y));
	ALBEDO = mix(farbe, sonnig, warm);
	ALPHA = clamp(smoothstep(0.25, 0.75, a) * rand * dicht, 0.0, 1.0);
}"""

const FLOCKEN := """shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled, skip_vertex_transform;
uniform float staerke = 0.7;
const vec3 KASTEN = vec3(26.0, 9.0, 26.0);
varying vec3 licht;
void vertex() {
	vec3 b = MODEL_MATRIX[3].xyz;
	float gr = length(MODEL_MATRIX[0].xyz);
	vec3 zug = vec3(0.22, 0.05, 0.12) * TIME + vec3(sin(TIME * 0.6 + b.z * 3.0), sin(TIME * 0.45 + b.x * 2.0) * 0.8, cos(TIME * 0.5 + b.y * 3.0)) * 0.45;
	// Der Kasten wandert mit der Kamera mit; wer hinten hinausfliegt, kommt vorne wieder herein
	vec3 rel = mod(b + zug - CAMERA_POSITION_WORLD, KASTEN) - KASTEN * 0.5;
	vec3 w = CAMERA_POSITION_WORLD + rel;
	float wald = smoothstep(-33.0, -44.0, w.z);
	vec4 v = VIEW_MATRIX * vec4(w, 1.0);
	v.xy += (UV - 0.5) * gr * mix(1.0, 1.9, wald);
	VERTEX = v.xyz;
	NORMAL = vec3(0.0, 0.0, 1.0);
	float ab = length(rel);
	float funkeln = 0.55 + 0.45 * sin(TIME * (0.8 + fract(b.x * 7.3) * 1.4) + b.z * 9.0);
	licht = mix(vec3(1.0, 0.86, 0.56), vec3(0.82, 1.0, 0.52), wald * step(0.45, fract(b.y * 5.7)))
		* staerke * funkeln * smoothstep(0.8, 2.5, ab) * (1.0 - smoothstep(8.0, 13.0, ab)) * mix(0.55, 1.25, wald);
}
void fragment() {
	float r = length(UV - 0.5) * 2.0;
	float k = max(1.0 - r, 0.0);
	ALBEDO = licht * (k * k * 0.6 + smoothstep(0.35, 0.1, r) * 0.7);
	ALPHA = 1.0;
}"""

var _feuer: Array = []
var _t := 0.0


## Weiches, kachelbares Rauschen für Nebel und Wolkenschatten
static func rauschbild() -> ImageTexture:
	var n := FastNoiseLite.new()
	n.seed = 4
	n.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	n.frequency = 0.022
	n.fractal_octaves = 3
	var im := n.get_seamless_image(128, 128)
	im.generate_mipmaps()
	return ImageTexture.create_from_image(im)


func aufbauen(land: Landschaft, sonne: Vector3, rausch: Texture2D, handy := false) -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 21
	land.sonne(sonne)
	_strahlen(land, sonne, r, handy)
	_schwaden(sonne, rausch, r, handy)
	_staub(r, 110 if handy else 260)
	for n in land.dinge:
		var k: Node3D = land.dinge[n]
		if k.get_meta("art") == "esse" or str(k.get_meta("name", "")) == "Lagerfeuer":
			_flamme(k.position + Vector3(0, 1.0, 0))


func _viele(shader: String, lagen: Array, werte: Dictionary, name_: String) -> void:
	var sh := Shader.new()
	sh.code = shader
	var m := ShaderMaterial.new()
	m.shader = sh
	for w in werte:
		m.set_shader_parameter(w, werte[w])
	var q := QuadMesh.new()
	q.size = Vector2.ONE
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = q
	mm.instance_count = lagen.size()
	for i in lagen.size():
		mm.set_instance_transform(i, lagen[i])
	var mi := MultiMeshInstance3D.new()
	mi.name = name_
	mi.multimesh = mm
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.custom_aabb = AABB(Vector3(-300, -30, -300), Vector3(600, 120, 600))
	add_child(mi)


func _lage(p: Vector3, breit: float, hoch: float) -> Transform3D:
	return Transform3D(Basis.IDENTITY.scaled(Vector3(breit, hoch, 1.0)), p)


func _strahlen(land: Landschaft, sonne: Vector3, r: RandomNumberGenerator, handy: bool) -> void:
	var l: Array = []
	for n in land.dinge:
		var k: Node3D = land.dinge[n]
		if not k.get_meta("art") in ["baum", "eiche"] or handy and r.randf() > 0.45:
			continue
		# Das Licht fällt neben dem Stamm durch die Krone: auf der Schattenseite, ein paar Streifen nebeneinander
		for i in r.randi_range(1, 3):
			var p := k.position - Vector3(sonne.x, 0, sonne.z) * r.randf_range(1.0, 5.0) + Vector3(r.randf_range(-2.6, 2.6), 0, r.randf_range(-2.6, 2.6))
			p.y = Welt.boden(p.x, p.z) - 0.2
			l.append(_lage(p, r.randf_range(0.5, 1.7), r.randf_range(8.5, 12.5)))
	_viele(STRAHL, l, {"sonne": sonne, "staerke": STRAHLEN * (0.8 if handy else 1.0)}, "Strahlen")


func _schwaden(sonne: Vector3, rausch: Texture2D, r: RandomNumberGenerator, handy: bool) -> void:
	var l: Array = []
	var x := -95.0
	while x < 95.0:
		# am Bach entlang
		l.append(_lage(Vector3(x, Welt.WASSER - 0.1, Welt.fluss_z(x) + r.randf_range(-4.5, 4.5)), r.randf_range(11, 18), r.randf_range(1.5, 2.8)))
		x += 11.0 if handy else 5.5
	for i in (16 if handy else 42):
		# im Wald zwischen den Stämmen
		var p := Vector3(r.randf_range(-62, 62), 0, r.randf_range(-74, -46))
		p.y = Welt.boden(p.x, p.z) - 0.3
		l.append(_lage(p, r.randf_range(12, 20), r.randf_range(2.2, 4.2)))
	for i in (8 if handy else 20):
		# in der Ferne vor den Hügeln
		var a := r.randf() * TAU
		var p := Vector3(cos(a), 0, sin(a)) * r.randf_range(72, 95)
		p.y = Welt.boden(p.x, p.z) - 0.8
		l.append(_lage(p, r.randf_range(26, 44), r.randf_range(5, 9)))
	_viele(SCHWADEN, l, {"sonne": sonne, "rausch": rausch, "staerke": NEBEL}, "Schwaden")


func _staub(r: RandomNumberGenerator, n: int) -> void:
	var l: Array = []
	for i in n:
		var g := r.randf_range(0.022, 0.06)
		l.append(_lage(Vector3(r.randf_range(0, 26), r.randf_range(0, 9), r.randf_range(0, 26)), g, g))
	_viele(FLOCKEN, l, {"staerke": STAUB}, "Staub")


func _flamme(p: Vector3) -> void:
	var o := OmniLight3D.new()
	o.position = p
	o.light_color = Color("ff9a3c")
	o.omni_range = 6.5
	o.omni_attenuation = 1.3
	o.light_energy = 1.0
	o.shadow_enabled = false
	add_child(o)
	_feuer.append(o)


func _process(delta: float) -> void:
	_t += delta
	for i in _feuer.size():
		_feuer[i].light_energy = 1.0 + 0.22 * sin(_t * 9.0 + i) + 0.14 * sin(_t * 23.0 + i * 2.0)
