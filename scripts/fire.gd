extends Node3D
## Ein flackerndes Comic-Feuer. Grösse folgt der Stärke (0 bis 1).

var intensity := 0.3
var _shown := 0.0
var _t := 0.0
var _flames: Array = []
var _light: OmniLight3D


func _ready() -> void:
	_t = randf() * 10.0
	var colors := [Color("ff4d00"), Color("ff9500"), Color("ffd60a")]
	var sizes := [0.32, 0.24, 0.14]
	for i in 3:
		var m := MeshInstance3D.new()
		m.mesh = Look.cyl(0.0, sizes[i], sizes[i] * 3.0)
		m.material_override = Look.mat(colors[i], false, 1.0, 2.5)
		m.position = Vector3(randf_range(-0.08, 0.08), 0.0, randf_range(-0.08, 0.08))
		add_child(m)
		_flames.append(m)
	_light = OmniLight3D.new()
	_light.light_color = Color("ff9a3c")
	_light.omni_range = 3.5
	_light.position.y = 0.6
	add_child(_light)


func _process(delta: float) -> void:
	_t += delta
	_shown = lerpf(_shown, intensity, 1.0 - exp(-6.0 * delta))
	for i in _flames.size():
		var f: MeshInstance3D = _flames[i]
		var s := _shown * (1.4 + 0.25 * sin(_t * (9.0 + i * 3.0) + i))
		f.scale = Vector3(s, s * (1.0 + 0.3 * sin(_t * 13.0 + i)), s)
		f.position.y = 0.45 * s * (1.0 - i * 0.15)
		f.rotation.y = _t * (1.0 + i)
	_light.light_energy = 1.5 * _shown + 0.3 * sin(_t * 20.0)
