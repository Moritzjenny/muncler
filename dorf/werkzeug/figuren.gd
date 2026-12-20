extends SceneTree
## Backt die Einzelteile der Figuren nach dorf/modelle/figur (nah und fern).
##   godot --headless --path . --script dorf/werkzeug/figuren.gd -- haut bart …   (ohne Namen: alle)
## Figuren schauen nach −z. Knochen siehe dorf/figur.gd.

const ALLE := ["haut", "ohr_spitz", "nase_gross", "augen", "pupillen", "brauen", "mund", "zaehne", "hose", "stiefel", "stulpen", "aermel", "aermel_kurz", "tunika", "kragen", "saum", "kleid",
	"schuerze", "schuerze_lang", "guertel", "schnalle", "schaerpe", "armband", "umhang", "rucksack", "rolle", "riemen", "weste",
	"h_kurz", "h_dutt", "h_locken", "h_zopf", "h_bob", "h_kranz", "bart", "schnauz", "strohhut", "hutband", "kappe", "kopftuch", "kapuze",
	"helm", "platten", "plattenbein", "wappen", "schwert_s", "griff_s"]
const SH := Vector3(0.185, 1.365, 0.0)
const EL := Vector3(0.285, 1.105, 0.015)
const WR := Vector3(0.345, 0.855, -0.02)
const HP := Vector3(0.095, 0.9, 0.0)
const KN := Vector3(0.11, 0.49, -0.012)
const AN := Vector3(0.12, 0.09, 0.012)

var f: Form
var cell := 0.019
var lo := Vector3(-0.62, -0.03, -0.42)
var hi := Vector3(0.62, 2.0, 0.5)


func _init() -> void:
	DirAccess.make_dir_recursive_absolute("res://dorf/modelle/figur")
	var names: Array = Array(OS.get_cmdline_user_args())
	if names.is_empty():
		names = ALLE
	for n in names:
		f = Form.new()
		cell = 0.019
		lo = Vector3(-0.62, -0.03, -0.42)
		hi = Vector3(0.62, 2.0, 0.5)
		call(n)
		for far in [false, true]:
			var c := cell if not far else (cell * 1.6 if cell < 0.0105 else maxf(cell * 1.9, 0.026))
			var m := f.mesh(lo, hi, c, true)
			ResourceSaver.save(m, "res://dorf/modelle/figur/%s%s.res" % [n, "_f" if far else ""], ResourceSaver.FLAG_COMPRESS)
			print("%s%s: %d" % [n, " (fern)" if far else "", (m.surface_get_array_index_len(0) / 3) if m.get_surface_count() else 0])
	quit()


func m(v: Vector3, s: float) -> Vector3:
	return Vector3(v.x * s, v.y, v.z)


func kopf() -> void:
	lo = Vector3(-0.3, 1.2, -0.34)
	hi = Vector3(0.3, 2.0, 0.34)
	cell = 0.0135


func haut() -> void:
	cell = 0.0135
	f.ell(Vector3(0, 1.625, 0.0), Vector3(0.125, 0.142, 0.135), 2)
	f.ell(Vector3(0, 1.545, -0.035), Vector3(0.095, 0.085, 0.095), 2, 0.06)
	for s in [-1.0, 1.0]:
		f.ell(Vector3(0.062 * s, 1.56, -0.095), Vector3(0.036, 0.032, 0.03), 2, 0.035)
		f.ell(Vector3(0.127 * s, 1.6, 0.01), Vector3(0.016, 0.034, 0.024), 2, 0.01)
		f.ell(Vector3(0.05 * s, 1.652, -0.115), Vector3(0.045, 0.014, 0.02), 2, 0.03)
	f.ell(Vector3(0, 1.585, -0.142), Vector3(0.022, 0.024, 0.026), 2, 0.018)
	f.cone(Vector3(0, 1.63, -0.125), Vector3(0, 1.595, -0.14), 0.011, 0.015, 2, 0.02)
	f.ell(Vector3(0, 1.482, -0.085), Vector3(0.04, 0.026, 0.032), 2, 0.035)
	f.cone(Vector3(0, 1.36, 0.012), Vector3(0, 1.5, 0.004), 0.062, 0.056, 2, 0.04)
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		var w := m(WR, s)
		var d := (w - m(EL, s)).normalized()
		var b := 4 + i * 2
		f.cone(m(EL, s).lerp(w, 0.3), w, 0.043, 0.034, b, 0.02)
		f.ell(w + d * 0.05, Vector3(0.03, 0.052, 0.045), b, 0.02, Vector3(0, 0, 0.2 * s))
		for k in 4:
			var z := -0.032 + k * 0.021
			f.cone(w + d * 0.085 + Vector3(0, 0, z), w + d * 0.128 + Vector3(-0.012 * s, 0, z * 0.9), 0.0145, 0.012, b, 0.007)
		f.cone(w + d * 0.03 + Vector3(0, 0, -0.035), w + d * 0.08 + Vector3(-0.012 * s, 0, -0.062), 0.016, 0.0125, b, 0.012)


func nase_gross() -> void:
	kopf()
	f.ell(Vector3(0, 1.575, -0.175), Vector3(0.042, 0.04, 0.065), 2)


func ohr_spitz() -> void:
	kopf()
	for s in [-1.0, 1.0]:
		f.cone(Vector3(0.125 * s, 1.6, 0.01), Vector3(0.215 * s, 1.69, 0.05), 0.026, 0.004, 2, 0.02)


func augen() -> void:
	kopf()
	cell = 0.0085
	for s in [-1.0, 1.0]:
		f.ell(Vector3(0.05 * s, 1.622, -0.119), Vector3(0.0265, 0.0265, 0.016), 2, 0.0, Vector3(0, -0.3 * s, 0))


func pupillen() -> void:
	kopf()
	cell = 0.0058
	for s in [-1.0, 1.0]:
		f.ell(Vector3(0.047 * s, 1.621, -0.1315), Vector3(0.0155, 0.0185, 0.0075), 2, 0.0, Vector3(0, -0.3 * s, 0))


func brauen() -> void:
	kopf()
	cell = 0.0085
	for s in [-1.0, 1.0]:
		f.cone(Vector3(0.024 * s, 1.678, -0.139), Vector3(0.056 * s, 1.684, -0.13), 0.0085, 0.0095, 2)
		f.cone(Vector3(0.056 * s, 1.684, -0.13), Vector3(0.085 * s, 1.668, -0.105), 0.0095, 0.006, 2, 0.01)


func mund() -> void:
	kopf()
	cell = 0.0065
	var p := Vector3(-0.04, 1.532, -0.117)
	for i in 8:
		var a := (i + 1) / 8.0 * 2.0 - 1.0
		var q := Vector3(a * 0.04, 1.515 + a * a * 0.017, -0.1325 + a * a * 0.0155)
		f.cone(p, q, 0.006, 0.006, 2, 0.004)
		p = q


func zaehne() -> void:
	kopf()
	cell = 0.0065
	f.ell(Vector3(0, 1.5245, -0.126), Vector3(0.027, 0.0075, 0.0085), 2)


func hose() -> void:
	hi.y = 1.1
	f.ell(Vector3(0, 0.945, 0.004), Vector3(0.16, 0.11, 0.12), 0)
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		f.cone(m(HP, s), m(KN, s), 0.092, 0.078, 7 + i * 2, 0.04)
		f.cone(m(KN, s), m(KN, s) + Vector3(0, -0.09, 0.0), 0.08, 0.082, 8 + i * 2, 0.03)
		f.cone(m(KN, s), m(AN, s), 0.06, 0.05, 8 + i * 2, 0.03)


func stiefel() -> void:
	hi.y = 0.6
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		f.cone(m(KN, s) + Vector3(0, -0.12, 0), m(AN, s) + Vector3(0, 0.06, 0), 0.067, 0.058, 8 + i * 2)
		f.ell(Vector3(0.12 * s, 0.085, 0.015), Vector3(0.062, 0.08, 0.075), 11 + i, 0.035)
		f.ell(Vector3(0.125 * s, 0.05, -0.085), Vector3(0.062, 0.055, 0.105), 11 + i, 0.045)
	f.cut(Vector3(0, 0.004, 0), Vector3.DOWN, 0.01)


func stulpen() -> void:
	hi.y = 0.6
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		var c := m(KN, s) + Vector3(0, -0.11, 0.0)
		f.cone(c + Vector3(0, 0.035, 0), c - Vector3(0, 0.035, 0), 0.088, 0.078, 8 + i * 2)
		f.cut(Vector3(0, 0.435, 0), Vector3.UP, 0.012)


func aermel() -> void:
	lo.y = 0.75
	hi.y = 1.6
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		f.cone(m(SH, s), m(EL, s), 0.068, 0.064, 3 + i * 2)
		f.ell(m(EL, s).lerp(m(WR, s), 0.2), Vector3(0.072, 0.085, 0.072), 4 + i * 2, 0.03)
		f.cone(m(EL, s), m(EL, s).lerp(m(WR, s), 0.45), 0.066, 0.062, 4 + i * 2, 0.02)


func aermel_kurz() -> void:
	lo.y = 0.75
	hi.y = 1.6
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		f.cone(m(SH, s), m(SH, s).lerp(m(EL, s), 0.62), 0.082, 0.088, 3 + i * 2)


func rumpf(extra := 0.0) -> void:
	f.ell(Vector3(0, 1.275, 0.0), Vector3(0.185 + extra, 0.165, 0.128 + extra), 1)
	f.ell(Vector3(0, 1.1, -0.004), Vector3(0.158 + extra, 0.16, 0.122 + extra), 1, 0.09)


func tunika() -> void:
	lo.y = 0.5
	hi.y = 1.6
	rumpf()
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		f.cone(m(SH, s), m(SH, s).lerp(m(EL, s), 0.5), 0.073, 0.082, 3 + i * 2, 0.05)
		# Schoss, vorne geschlitzt: hängt an den Beinen
		f.cone(Vector3(0.05 * s, 0.98, 0.0), Vector3(0.092 * s, 0.66, 0.0), 0.12, 0.142, 7 + i * 2, 0.035)
	f.ell(Vector3(0, 0.97, 0), Vector3(0.172, 0.09, 0.135), 0, 0.05)
	f.cut(Vector3(0, 0.655, 0), Vector3.DOWN, 0.012)


func saum() -> void:
	lo.y = 0.5
	hi.y = 0.8
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		f.cone(Vector3(0.05 * s, 0.98, 0.0), Vector3(0.092 * s, 0.655, 0.0), 0.12, 0.149, 7 + i * 2, 0.035)
	f.cut(Vector3(0, 0.65, 0), Vector3.DOWN, 0.01)
	f.cut(Vector3(0, 0.69, 0), Vector3.UP, 0.01)


## Kapuzenkragen über den Schultern
func kragen() -> void:
	lo.y = 1.15
	hi.y = 1.65
	f.ell(Vector3(0, 1.36, 0.0), Vector3(0.235, 0.085, 0.15), 1)
	f.ell(Vector3(0, 1.43, 0.015), Vector3(0.115, 0.055, 0.105), 1, 0.05)
	f.ell(Vector3(0, 1.43, 0.13), Vector3(0.105, 0.075, 0.07), 1, 0.05)
	f.ell(Vector3(0, 1.5, -0.03), Vector3(0.075, 0.09, 0.08), 1, 0.02, Vector3.ZERO, 1)
	f.cut(Vector3(0, 1.315, 0), Vector3.DOWN, 0.012)


func weste() -> void:
	lo.y = 0.8
	hi.y = 1.6
	rumpf(0.012)
	f.cone(Vector3(0, 1.0, 0), Vector3(0, 0.9, 0), 0.15, 0.175, 0, 0.05)
	f.cut(Vector3(0, 0.9, 0), Vector3.DOWN, 0.012)
	f.ell(Vector3(0, 1.36, -0.14), Vector3(0.05, 0.16, 0.06), 1, 0.015, Vector3.ZERO, 1)


func kleid() -> void:
	lo.y = 0.1
	hi.y = 1.6
	rumpf(-0.008)
	for s in [-1.0, 1.0]:
		f.ell(Vector3(0.062 * s, 1.27, -0.085), Vector3(0.068, 0.065, 0.06), 1, 0.04)
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		f.cone(Vector3(0.03 * s, 1.0, 0), Vector3(0.075 * s, 0.52, 0), 0.115, 0.17, 7 + i * 2, 0.08)
		f.cone(Vector3(0.075 * s, 0.52, 0), Vector3(0.095 * s, 0.18, 0.0), 0.17, 0.2, 8 + i * 2, 0.08)
		for k in 5:
			var a := -0.3 + k * 0.9
			f.cone(Vector3(0.05 * s + sin(a) * 0.1 * s, 0.9, -cos(a) * 0.1), Vector3(0.09 * s + sin(a) * 0.185 * s, 0.2, -cos(a) * 0.19), 0.01, 0.03, 8 + i * 2, 0.03)
	f.cut(Vector3(0, 0.2, 0), Vector3.DOWN, 0.015)


func _vorne(b: float, z: float) -> void:
	f.cut(Vector3(0, 0, z), Vector3(0, 0, 1), 0.012)
	for s in [-1.0, 1.0]:
		f.cut(Vector3(s * b, 0, 0), Vector3(s, 0, 0), 0.02)


func schuerze() -> void:
	lo.y = 0.4
	hi.y = 1.15
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		f.cone(Vector3(0.03 * s, 1.02, -0.018), Vector3(0.085 * s, 0.5, -0.035), 0.136, 0.195, 7 + i * 2, 0.08)
	f.cut(Vector3(0, 0.47, 0), Vector3.DOWN, 0.015)
	f.cut(Vector3(0, 1.04, 0), Vector3.UP, 0.01)
	_vorne(0.15, -0.05)


func schuerze_lang() -> void:
	lo.y = 0.4
	hi.y = 1.45
	rumpf(0.022)
	f.ell(Vector3(0, 1.1, -0.05), Vector3(0.175, 0.17, 0.155), 1, 0.05)
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		f.cone(Vector3(0.04 * s, 1.02, -0.005), Vector3(0.092 * s, 0.6, -0.008), 0.145, 0.165, 7 + i * 2, 0.06)
	f.cut(Vector3(0, 0.56, 0), Vector3.DOWN, 0.015)
	f.cut(Vector3(0, 1.33, 0), Vector3.UP, 0.015)
	_vorne(0.16, -0.03)


func ring(y: float, rx: float, rz: float, dick: float, hoch: float, bone: int) -> void:
	f.ell(Vector3(0, y, 0), Vector3(rx, hoch * 3.0, rz), bone)
	f.cut(Vector3(0, y + hoch, 0), Vector3.UP, 0.008)
	f.cut(Vector3(0, y - hoch, 0), Vector3.DOWN, 0.008)


func guertel() -> void:
	lo.y = 0.85
	hi.y = 1.2
	cell = 0.0165
	ring(1.015, 0.185, 0.15, 0.02, 0.026, 0)
	f.bx(Vector3(-0.185, 0.96, -0.06), Vector3(0.03, 0.055, 0.045), 0.02, 0, 0.0)


func schnalle() -> void:
	lo = Vector3(-0.12, 0.9, -0.22)
	hi = Vector3(0.12, 1.15, -0.08)
	cell = 0.009
	f.bx(Vector3(0, 1.015, -0.15), Vector3(0.032, 0.03, 0.01), 0.008, 0)
	f.bx(Vector3(0, 1.015, -0.15), Vector3(0.017, 0.015, 0.05), 0.004, 0, 0.0, Vector3.ZERO, 1)


func schaerpe() -> void:
	lo.y = 0.55
	hi.y = 1.15
	cell = 0.0165
	ring(0.968, 0.188, 0.152, 0.02, 0.034, 0)
	f.ell(Vector3(0.1, 0.965, -0.13), Vector3(0.036, 0.034, 0.03), 0, 0.02)
	f.cone(Vector3(0.1, 0.95, -0.138), Vector3(0.12, 0.69, -0.165), 0.02, 0.038, 9, 0.02)
	f.cone(Vector3(0.1, 0.95, -0.13), Vector3(0.17, 0.75, -0.13), 0.018, 0.032, 9, 0.02)


func armband() -> void:
	lo.y = 0.75
	hi.y = 1.2
	cell = 0.0165
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		f.cone(m(EL, s).lerp(m(WR, s), 0.56), m(EL, s).lerp(m(WR, s), 0.94), 0.051, 0.044, 4 + i * 2)


func umhang() -> void:
	lo = Vector3(-0.42, 0.25, -0.3)
	hi = Vector3(0.42, 1.62, 0.5)
	f.ell(Vector3(0, 1.365, 0.0), Vector3(0.245, 0.09, 0.158), 1)
	f.cone(Vector3(0, 1.3, 0.06), Vector3(0, 0.85, 0.13), 0.17, 0.2, 1, 0.08)
	f.cone(Vector3(0, 0.85, 0.13), Vector3(0, 0.4, 0.17), 0.2, 0.24, 0, 0.08)
	for k in 5:
		var x := -0.18 + k * 0.09
		f.cone(Vector3(x * 0.8, 1.1, 0.26 - absf(x) * 0.4), Vector3(x * 1.15, 0.36, 0.4 - absf(x) * 0.5), 0.012, 0.03, 0, 0.04)
	f.ell(Vector3(0, 0.75, -0.03), Vector3(0.21, 0.75, 0.17), 1, 0.03, Vector3.ZERO, 1)
	f.ell(Vector3(0, 1.5, -0.03), Vector3(0.078, 0.1, 0.085), 1, 0.02, Vector3.ZERO, 1)
	f.cut(Vector3(0, 0.36, 0), Vector3.DOWN, 0.015)


func rucksack() -> void:
	lo = Vector3(-0.25, 0.85, 0.02)
	hi = Vector3(0.25, 1.5, 0.45)
	f.bx(Vector3(0, 1.17, 0.215), Vector3(0.135, 0.165, 0.08), 0.045, 1)
	f.bx(Vector3(0, 1.24, 0.275), Vector3(0.14, 0.085, 0.035), 0.03, 1, 0.006)
	f.bx(Vector3(0, 1.085, 0.31), Vector3(0.085, 0.055, 0.03), 0.02, 1, 0.006)


func rolle() -> void:
	lo = Vector3(-0.3, 1.25, 0.05)
	hi = Vector3(0.3, 1.55, 0.4)
	f.cone(Vector3(-0.17, 1.4, 0.22), Vector3(0.17, 1.4, 0.22), 0.07, 0.07, 1)
	for s in [-1.0, 1.0]:
		f.cut(Vector3(s * 0.185, 0, 0), Vector3(s, 0, 0), 0.01)


func riemen() -> void:
	lo = Vector3(-0.3, 0.95, -0.25)
	hi = Vector3(0.3, 1.55, 0.4)
	cell = 0.0155
	for s in [-1.0, 1.0]:
		var p := [Vector3(0.1, 1.05, 0.14), Vector3(0.135, 1.18, -0.108), Vector3(0.115, 1.31, -0.14), Vector3(0.105, 1.405, -0.085), Vector3(0.1, 1.43, 0.04), Vector3(0.1, 1.36, 0.17)]
		for i in 5:
			f.cone(m(p[i], s), m(p[i + 1], s), 0.021, 0.021, 1, 0.01)
		f.cone(Vector3(0.1 * s, 1.315, 0.315), Vector3(0.1 * s, 1.12, 0.318), 0.014, 0.014, 1)
		f.ell(Vector3(0.1 * s, 1.4, 0.22), Vector3(0.015, 0.077, 0.077), 1)


func _haar_basis(tief := 1.575) -> void:
	kopf()
	f.ell(Vector3(0, 1.645, 0.014), Vector3(0.14, 0.15, 0.148), 2)
	f.ell(Vector3(0, 1.575, -0.16), Vector3(0.115, 0.108, 0.14), 2, 0.02, Vector3.ZERO, 1)
	f.cut(Vector3(0, tief, 0.0), Vector3(0, -0.85, -0.5), 0.03)


func _pony() -> void:
	f.ell(Vector3(0.045, 1.742, -0.095), Vector3(0.095, 0.038, 0.055), 2, 0.03, Vector3(0.35, 0, -0.25))
	f.ell(Vector3(-0.07, 1.725, -0.09), Vector3(0.055, 0.036, 0.05), 2, 0.025, Vector3(0.3, 0, 0.5))


func _straehnen(n := 9, y := 1.8) -> void:
	for i in n:
		var a := TAU * i / n + 0.3
		f.cone(Vector3(sin(a) * 0.03, y - 0.01, cos(a) * 0.03), Vector3(sin(a) * 0.13, 1.69, cos(a) * 0.14 + 0.01), 0.018, 0.022, 2, 0.02)


func h_kurz() -> void:
	_haar_basis()
	_pony()
	_straehnen(8, 1.79)


func h_dutt() -> void:
	_haar_basis()
	_straehnen(9, 1.79)
	f.ell(Vector3(0, 1.815, 0.075), Vector3(0.058, 0.055, 0.058), 2, 0.012)
	f.cone(Vector3(0.1, 1.72, -0.1), Vector3(0.122, 1.64, -0.085), 0.012, 0.006, 2, 0.01)


func h_locken() -> void:
	_haar_basis(1.54)
	for i in 46:
		var y := 1.0 - 1.35 * i / 46.0
		var r := sqrt(maxf(0.0, 1.0 - y * y))
		var a := i * 2.4
		var p := Vector3(cos(a) * r, y, sin(a) * r)
		if p.z < -0.45 and p.y < 0.52:
			continue
		f.ell(Vector3(0, 1.645, 0.012) + p * Vector3(0.15, 0.158, 0.158), Vector3.ONE * 0.042, 2, 0.012)


func h_zopf() -> void:
	_haar_basis(1.54)
	_pony()
	f.ell(Vector3(0, 1.52, 0.1), Vector3(0.09, 0.1, 0.06), 2, 0.05)
	lo = Vector3(-0.3, 0.95, -0.34)
	for i in 7:
		f.ell(Vector3(0.05 + 0.045 * minf(i / 3.0, 1.0) + (0.01 if i % 2 else -0.01), 1.45 - i * 0.062, 0.12 - 0.0 * i), Vector3(0.036, 0.042, 0.034) * (1.0 - i * 0.05), 1 if i > 1 else 2, 0.012)
	for s in [-1.0, 1.0]:
		f.cone(Vector3(0.112 * s, 1.7, -0.085), Vector3(0.122 * s, 1.52, -0.07), 0.018, 0.008, 2, 0.015)


func h_bob() -> void:
	_haar_basis(1.4)
	_pony()
	f.ell(Vector3(0, 1.54, 0.05), Vector3(0.15, 0.13, 0.12), 2, 0.05)
	f.ell(Vector3(0, 1.54, -0.15), Vector3(0.108, 0.16, 0.14), 2, 0.02, Vector3.ZERO, 1)
	f.cut(Vector3(0, 1.455, 0), Vector3.DOWN, 0.03)


func h_kranz() -> void:
	kopf()
	f.ell(Vector3(0, 1.6, 0.025), Vector3(0.142, 0.075, 0.14), 2)
	f.cut(Vector3(0, 0, -0.03), Vector3(0, 0, -1), 0.02)


func bart() -> void:
	kopf()
	f.ell(Vector3(0, 1.515, -0.045), Vector3(0.115, 0.1, 0.115), 2)
	f.ell(Vector3(0, 1.455, -0.085), Vector3(0.07, 0.07, 0.06), 2, 0.05)
	f.ell(Vector3(0, 1.585, -0.13), Vector3(0.095, 0.058, 0.09), 2, 0.025, Vector3.ZERO, 1)
	f.cut(Vector3(0, 1.575, 0), Vector3.UP, 0.02)
	f.ell(Vector3(0, 1.52, -0.155), Vector3(0.036, 0.011, 0.045), 2, 0.012, Vector3.ZERO, 1)
	for s in [-1.0, 1.0]:
		f.ell(Vector3(0.025 * s, 1.5485, -0.136), Vector3(0.034, 0.0125, 0.017), 2, 0.006, Vector3(0, 0, -0.3 * s))
		f.cone(Vector3(0.118 * s, 1.63, -0.03), Vector3(0.108 * s, 1.52, -0.05), 0.016, 0.02, 2, 0.02)


func schnauz() -> void:
	kopf()
	cell = 0.0095
	for s in [-1.0, 1.0]:
		f.ell(Vector3(0.032 * s, 1.548, -0.138), Vector3(0.042, 0.0165, 0.02), 2, 0.01, Vector3(0, -0.2 * s, -0.25 * s))
		f.cone(Vector3(0.062 * s, 1.54, -0.125), Vector3(0.092 * s, 1.556, -0.11), 0.011, 0.005, 2, 0.01)


func strohhut() -> void:
	kopf()
	cell = 0.0155
	lo = Vector3(-0.4, 1.5, -0.4)
	hi = Vector3(0.4, 2.0, 0.42)
	f.ell(Vector3(0, 1.74, 0.012), Vector3(0.15, 0.135, 0.155), 2)
	f.ell(Vector3(0, 1.715, 0.01), Vector3(0.3, 0.022, 0.3), 2, 0.03)
	f.ell(Vector3(0, 1.63, 0.0), Vector3(0.138, 0.13, 0.145), 2, 0.01, Vector3.ZERO, 1)


func hutband() -> void:
	kopf()
	f.ell(Vector3(0, 1.74, 0.012), Vector3(0.156, 0.13, 0.161), 2)
	f.cut(Vector3(0, 1.775, 0), Vector3.UP, 0.005)
	f.cut(Vector3(0, 1.735, 0), Vector3.DOWN, 0.005)


func kappe() -> void:
	kopf()
	f.ell(Vector3(0.02, 1.76, 0.02), Vector3(0.165, 0.07, 0.165), 2, 0.0, Vector3(0.12, 0, -0.16))
	f.ell(Vector3(0, 1.71, 0.01), Vector3(0.148, 0.045, 0.152), 2, 0.03)


func kopftuch() -> void:
	kopf()
	f.ell(Vector3(0, 1.655, 0.02), Vector3(0.148, 0.15, 0.152), 2)
	f.ell(Vector3(0, 1.56, 0.13), Vector3(0.07, 0.085, 0.045), 2, 0.05)
	f.ell(Vector3(0, 1.56, -0.16), Vector3(0.125, 0.135, 0.155), 2, 0.02, Vector3.ZERO, 1)
	f.cut(Vector3(0, 1.6, 0.0), Vector3(0, -0.7, -0.7), 0.03)


func kapuze() -> void:
	kopf()
	f.ell(Vector3(0, 1.64, 0.03), Vector3(0.165, 0.185, 0.17), 2)
	f.ell(Vector3(0, 1.72, 0.17), Vector3(0.06, 0.08, 0.08), 2, 0.08)
	f.ell(Vector3(0, 1.45, 0.02), Vector3(0.14, 0.09, 0.13), 2, 0.06)
	f.ell(Vector3(0, 1.59, -0.14), Vector3(0.112, 0.155, 0.15), 2, 0.03, Vector3.ZERO, 1)


func helm() -> void:
	kopf()
	f.ell(Vector3(0, 1.665, 0.005), Vector3(0.155, 0.155, 0.162), 2)
	f.ell(Vector3(0, 1.57, -0.16), Vector3(0.12, 0.115, 0.13), 2, 0.015, Vector3.ZERO, 1)
	f.cone(Vector3(0, 1.7, -0.155), Vector3(0, 1.6, -0.158), 0.013, 0.012, 2, 0.01)
	f.cone(Vector3(0, 1.8, -0.09), Vector3(0, 1.79, 0.11), 0.018, 0.018, 2, 0.02)
	f.cut(Vector3(0, 1.53, 0), Vector3.DOWN, 0.015)


func platten() -> void:
	lo.y = 0.75
	hi.y = 1.6
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		f.ell(m(SH, s) + Vector3(0.028 * s, 0.015, 0), Vector3(0.1, 0.085, 0.105), 3 + i * 2, 0.0, Vector3(0, 0, -0.5 * s))
		f.cone(m(SH, s).lerp(m(EL, s), 0.35), m(SH, s).lerp(m(EL, s), 0.95), 0.066, 0.056, 3 + i * 2, 0.006)
		f.ell(m(EL, s), Vector3(0.067, 0.06, 0.067), 4 + i * 2, 0.008)
		f.cone(m(EL, s), m(WR, s), 0.054, 0.05, 4 + i * 2, 0.008)
	f.ell(Vector3(0, 1.42, 0.0), Vector3(0.125, 0.05, 0.115), 1, 0.01)


func plattenbein() -> void:
	hi.y = 0.8
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		f.cone(m(KN, s) + Vector3(0, 0.15, 0), m(KN, s), 0.09, 0.082, 7 + i * 2)
		f.ell(m(KN, s) + Vector3(0, 0, -0.02), Vector3(0.082, 0.075, 0.085), 8 + i * 2, 0.008)
		f.cone(m(KN, s), m(AN, s) + Vector3(0, 0.04, 0), 0.074, 0.064, 8 + i * 2, 0.008)
		f.ell(Vector3(0.125 * s, 0.055, -0.06), Vector3(0.067, 0.062, 0.125), 11 + i, 0.015)
	f.cut(Vector3(0, 0.004, 0), Vector3.DOWN, 0.01)


## Ente auf der Brust
func wappen() -> void:
	lo = Vector3(-0.12, 1.12, -0.2)
	hi = Vector3(0.12, 1.38, -0.06)
	cell = 0.0085
	var z := -0.128
	f.ell(Vector3(0.01, 1.205, z), Vector3(0.055, 0.034, 0.012), 1, 0.0, Vector3(0, 0, -0.12))
	f.cone(Vector3(-0.026, 1.215, z), Vector3(-0.036, 1.275, z), 0.019, 0.013, 1, 0.012)
	f.ell(Vector3(-0.04, 1.292, z), Vector3(0.021, 0.019, 0.013), 1, 0.006)
	f.ell(Vector3(-0.064, 1.288, z), Vector3(0.016, 0.006, 0.01), 1, 0.004)
	f.cone(Vector3(0.05, 1.212, z), Vector3(0.083, 1.238, z), 0.016, 0.004, 1, 0.01)
	for x in [-0.004, 0.02]:
		f.cone(Vector3(x, 1.175, z), Vector3(x, 1.15, z), 0.005, 0.005, 1, 0.003)


func schwert_s() -> void:
	lo = Vector3(-0.45, 0.2, -0.3)
	hi = Vector3(0.1, 1.2, 0.45)
	cell = 0.0125
	f.cone(Vector3(-0.215, 0.95, -0.04), Vector3(-0.25, 0.42, 0.17), 0.022, 0.015, 0)


func griff_s() -> void:
	lo = Vector3(-0.45, 0.85, -0.3)
	hi = Vector3(0.1, 1.3, 0.2)
	cell = 0.0115
	var a := Vector3(-0.213, 0.965, -0.046)
	var u := Vector3(0.035, 0.53, -0.21).normalized()
	f.cone(a, a + u * 0.13, 0.0135, 0.0135, 0)
	f.ell(a + u * 0.145, Vector3.ONE * 0.021, 0, 0.005)
	f.cone(a + Vector3(0, -0.025, -0.065), a + Vector3(0, 0.025, 0.065), 0.0125, 0.0125, 0, 0.004)


func bauch() -> void:
	lo.y = 0.85
	hi.y = 1.4
	f.ell(Vector3(0, 1.1, -0.045), Vector3(0.18, 0.16, 0.14), 1)
