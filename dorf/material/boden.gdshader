shader_type spatial;
uniform sampler2D pflaster : source_color, filter_linear_mipmap_anisotropic;
uniform sampler2D pflaster_n : filter_linear_mipmap_anisotropic;
uniform sampler2D erde : source_color, filter_linear_mipmap_anisotropic;
uniform sampler2D gras : source_color, filter_linear_mipmap_anisotropic;
uniform sampler2D wolken : repeat_enable, filter_linear_mipmap, hint_default_white;
varying vec3 w;
void vertex() { w = VERTEX; }
void fragment() {
	vec4 p = texture(pflaster, w.xz / 5.2);
	vec3 e = texture(erde, w.xz / 4.0).rgb;
	vec3 g = texture(gras, w.xz / 4.5).rgb;
	float gross = texture(erde, w.xz / 47.0).g;
	float gr2 = texture(gras, w.xz / 31.0).g;
	float a = smoothstep(0.35, 0.65, COLOR.r + (p.g - 0.55) * 0.5);
	float b = smoothstep(0.3, 0.7, COLOR.g + (g.g - 0.45) * 0.7);
	vec3 wiese = g * mix(vec3(0.72, 0.74, 0.62), vec3(0.98, 0.84, 0.70), gr2 * 1.3);
	float fern = smoothstep(70.0, 170.0, length(w.xz));
	wiese = mix(wiese, vec3(0.17, 0.29, 0.10) * (0.75 + gross * 0.8), fern * 0.8);
	vec3 c = mix(wiese, mix(e, vec3(dot(e, vec3(0.33))), 0.38) * vec3(1.02, 0.93, 0.82), b);
	c = mix(c, p.rgb * mix(vec3(0.80, 0.74, 0.70), vec3(0.95, 0.89, 0.85), gross), a);
	c = mix(c, c * vec3(0.55, 0.6, 0.5), COLOR.b * 0.7);
	// Schatten der ziehenden Wolken
	float wo = smoothstep(0.36, 0.56, texture(wolken, w.xz / 150.0 + TIME * vec2(0.0034, 0.0016)).r);
	ALBEDO = c * mix(vec3(0.66, 0.73, 0.86), vec3(1.0), wo);
	vec3 n = texture(pflaster_n, w.xz / 5.2).rgb * 2.0 - 1.0;
	NORMAL = normalize(NORMAL + (VIEW_MATRIX * vec4(n.x, 0.0, -n.y, 0.0)).xyz * a * 0.7);
	ROUGHNESS = mix(0.95, 0.72, a);
	SPECULAR = 0.2;
}