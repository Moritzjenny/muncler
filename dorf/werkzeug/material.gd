extends SceneTree
## Legt die Materialien in dorf/material an (einmalig, danach im Editor anpassbar)

const LAUB := """shader_type spatial;
render_mode cull_disabled, diffuse_lambert_wrap, specular_disabled;
uniform sampler2D tex : filter_linear_mipmap_anisotropic;
void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float s = sin(TIME * 1.3 + w.x * 0.5 + w.z * 0.4) * 0.05 + sin(TIME * 3.1 + w.x * 2.0 + w.y * 1.7) * 0.022;
	VERTEX.x += s * smoothstep(0.5, 4.0, VERTEX.y);
	VERTEX.z += s * 0.6 * smoothstep(0.5, 4.0, VERTEX.y);
	COLOR.rgb = pow(COLOR.rgb, vec3(2.2));
}
void fragment() {
	vec4 c = texture(tex, UV);
	ALBEDO = c.rgb * c.rgb * COLOR.rgb * 1.9;
	ALPHA = c.a;
	ALPHA_SCISSOR_THRESHOLD = 0.45;
	NORMAL = FRONT_FACING ? NORMAL : -NORMAL;
	BACKLIGHT = COLOR.rgb * 0.6;
	ROUGHNESS = 1.0;
}"""
const GLAS := """shader_type spatial;
uniform float nacht = 0.0;
void fragment() {
	vec2 q = vec2(UV.x + UV.y, UV.x - UV.y) / 0.17;
	vec2 f = fract(q);
	vec2 id = floor(q);
	float e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
	float r = fract(sin(dot(id, vec2(12.98, 78.23))) * 43758.5);
	float l = smoothstep(0.05, 0.1, e);
	vec3 c = mix(vec3(0.95, 0.62, 0.22), vec3(1.0, 0.78, 0.4), r);
	ALBEDO = mix(vec3(0.05, 0.035, 0.025), c * 0.45, l);
	EMISSION = c * l * (0.28 + 0.15 * r + nacht);
	ROUGHNESS = mix(0.8, 0.15, l);
	NORMAL = normalize(NORMAL + (r - 0.5) * 0.12);
}"""


func _init() -> void:
	DirAccess.make_dir_recursive_absolute("res://dorf/material")
	for n in Bau.TILE:
		var m := StandardMaterial3D.new()
		m.albedo_texture = load("res://dorf/texturen/%s.png" % n)
		m.normal_enabled = true
		m.normal_texture = load("res://dorf/texturen/%s_n.png" % n)
		m.normal_scale = 0.9
		m.vertex_color_use_as_albedo = true
		m.vertex_color_is_srgb = true
		m.roughness = 0.72 if n == "dach" else 0.92
		m.metallic_specular = 0.25
		m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
		ResourceSaver.save(m, "res://dorf/material/%s.tres" % n)
	for n in ["matt", "metall", "leuchten", "figur"]:
		var m := StandardMaterial3D.new()
		m.vertex_color_use_as_albedo = true
		m.vertex_color_is_srgb = true
		m.roughness = 0.85
		m.metallic_specular = 0.25
		if n == "metall":
			m.metallic = 0.75
			m.roughness = 0.32
			m.metallic_specular = 0.5
		elif n == "leuchten":
			m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		elif n == "figur":
			m.roughness = 0.8
			m.rim_enabled = true
			m.rim = 0.3
			m.rim_tint = 0.7
		ResourceSaver.save(m, "res://dorf/material/%s.tres" % n)
	for n in [["laub", LAUB], ["glas", GLAS]]:
		var sh := Shader.new()
		sh.code = n[1]
		ResourceSaver.save(sh, "res://dorf/material/%s.gdshader" % n[0])
		var m := ShaderMaterial.new()
		m.shader = load("res://dorf/material/%s.gdshader" % n[0])
		if n[0] == "laub":
			m.set_shader_parameter("tex", load("res://dorf/texturen/laub.png"))
		ResourceSaver.save(m, "res://dorf/material/%s.tres" % n[0])
	print("Materialien fertig")
	quit()
