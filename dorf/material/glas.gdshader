shader_type spatial;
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
}