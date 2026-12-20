class_name Licht
extends RefCounted
## Himmel, Sonne und Stimmung: goldener Spätnachmittag mit leichtem Dunst.
## Was schwebt und leuchtet (Strahlen, Nebel, Blütenstaub), macht stimmung.gd.

const HIMMEL := """shader_type sky;
uniform vec3 oben : source_color = vec3(0.27, 0.53, 0.82);
uniform vec3 unten : source_color = vec3(0.78, 0.86, 0.88);
uniform vec3 gold : source_color = vec3(1.0, 0.83, 0.56);
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
float fb(vec2 p) { return n(p) * 0.5 + n(p * 2.03) * 0.27 + n(p * 4.1) * 0.14 + n(p * 8.3) * 0.09; }
void sky() {
	float y = max(EYEDIR.y, 0.0);
	vec3 c = mix(unten, oben, pow(y, 0.55));
	// Dunst am Horizont, zur Sonne hin golden
	float zur = 0.0;
	if (LIGHT0_ENABLED) {
		zur = max(dot(normalize(EYEDIR.xz + 0.0001), normalize(LIGHT0_DIRECTION.xz + 0.0001)), 0.0);
	}
	float tief = exp(-y * 5.0);
	c = mix(c, gold, tief * zur * zur * 0.62);
	if (EYEDIR.y > 0.02) {
		vec2 p = EYEDIR.xz / (EYEDIR.y + 0.12) * 1.1 + vec2(TIME * 0.004, 0.0);
		float d = smoothstep(0.50, 0.68, fb(p));
		float s = smoothstep(0.45, 0.8, fb(p + vec2(0.12, 0.1)));
		c = mix(c, mix(mix(vec3(1.0, 0.98, 0.94), vec3(1.0, 0.90, 0.72), zur * 0.7), vec3(0.70, 0.74, 0.84), s * 0.7), d * smoothstep(0.02, 0.2, EYEDIR.y) * 0.92);
	}
	if (LIGHT0_ENABLED) {
		float a = max(dot(EYEDIR, LIGHT0_DIRECTION), 0.0);
		c += vec3(1.0, 0.8, 0.5) * (pow(a, 300.0) * 0.9 + pow(a, 40.0) * 0.16 + pow(a, 6.0) * 0.16);
	}
	COLOR = c;
}"""


static func aufbauen(p: Node3D, handy := false) -> DirectionalLight3D:
	var sh := Shader.new()
	sh.code = HIMMEL
	var sm := ShaderMaterial.new()
	sm.shader = sh
	var sky := Sky.new()
	sky.sky_material = sm
	sky.process_mode = Sky.PROCESS_MODE_QUALITY
	sky.radiance_size = Sky.RADIANCE_SIZE_64
	var e := Environment.new()
	e.background_mode = Environment.BG_SKY
	e.sky = sky
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color("b3c0e2")
	e.ambient_light_energy = 0.6
	e.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	e.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	e.tonemap_exposure = 1.0
	e.fog_enabled = true
	e.fog_mode = Environment.FOG_MODE_DEPTH
	e.fog_light_color = Color("bccfd0")
	e.fog_depth_begin = 14.0
	e.fog_depth_end = 230.0
	e.fog_depth_curve = 0.85
	e.fog_density = 0.78
	e.fog_sun_scatter = 0.22
	e.fog_sky_affect = 0.0
	if not handy:
		e.glow_enabled = true
		e.glow_intensity = 0.55
		e.glow_bloom = 0.07
		e.glow_hdr_threshold = 0.9
	e.adjustment_enabled = true
	e.adjustment_saturation = 1.06
	e.adjustment_color_correction = _farbton()
	var we := WorldEnvironment.new()
	we.environment = e
	p.add_child(we)
	var s := DirectionalLight3D.new()
	s.light_color = Color("ffd293")
	s.light_energy = 1.0
	s.rotation_degrees = Vector3(-34, 50, 0)
	s.shadow_enabled = true
	s.shadow_blur = 2.0
	s.shadow_bias = 0.04
	s.shadow_normal_bias = 1.4
	s.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL if handy else DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	s.directional_shadow_max_distance = 38.0 if handy else 65.0
	p.add_child(s)
	return s


## Farbabstimmung wie im Film: Schatten leicht bläulich, Lichter leicht golden
static func _farbton() -> GradientTexture1D:
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.25, 0.6, 1.0])
	g.colors = PackedColorArray([Color(0.012, 0.016, 0.045), Color(0.242, 0.245, 0.272), Color(0.622, 0.604, 0.585), Color(1.0, 0.985, 0.94)])
	var t := GradientTexture1D.new()
	t.gradient = g
	t.width = 256
	return t


## Richtung zur Sonne
static func sonne(l: DirectionalLight3D) -> Vector3:
	return l.global_basis.z.normalized()
