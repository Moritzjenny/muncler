shader_type spatial;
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
	BACKLIGHT = COLOR.rgb * vec3(1.0, 1.0, 0.55) * 0.95;
	ROUGHNESS = 1.0;
}