class_name Figur
extends Node3D
## Eine Figur mit Skelett: wird aus gebackenen Teilen zu einem Netz zusammengesetzt. Schaut nach −z.
## Haltungen (pose): idle, walk, run, chop, mine, fish, work, hammer, talk, cheer, sit, pranger, whisper, throw, carry

const SHOULDER := Vector3(0.185, 1.365, 0.0)
const ELBOW := Vector3(0.285, 1.105, 0.015)
const WRIST := Vector3(0.345, 0.855, -0.02)
const HIP := Vector3(0.095, 0.9, 0.0)
const KNEE := Vector3(0.11, 0.49, -0.012)
const ANKLE := Vector3(0.12, 0.09, 0.012)
const PELVIS := Vector3(0, 0.95, 0)
const WAIST := Vector3(0, 1.04, 0)
const NECK := Vector3(0, 1.44, 0)

const HAUT := [Color("f3c6a0"), Color("e8b088"), Color("c98c62"), Color("9a643f"), Color("6f452c")]
const HAAR := [Color("4a2f22"), Color("2a201d"), Color("a8552a"), Color("d9a752"), Color("8d8681"), Color("7a4a2b")]
const STOFF := [Color("2d6270"), Color("a8392f"), Color("d9962f"), Color("5c7a3a"), Color("6b4a7d"), Color("3b5b8f"), Color("8a5a3a"), Color("c9b48a")]
const FRISUR := ["h_dutt", "h_kurz", "h_locken", "h_zopf", "h_bob", "glatze"]
const HUT := ["", "strohhut", "kappe", "kopftuch", "kapuze"]
const LEDER := Color("6a4128")
const HELL := Color("efe0c2")
const METALL := Color("aab2bd")

static var _teile := {}
static var _netze := {}
static var _mat: Material
static var _skin: Skin

var pose := "idle"
var speed := 2.0                   # m/s beim Gehen
var blick := Vector2.ZERO
var t := 0.0
var werkzeug := ""
var skel: Skeleton3D
var nah := true                    # zu weit weg: seltener bewegen
var _rest: Array = []
var _hand: BoneAttachment3D
var _tool: MeshInstance3D
var _mix := 1.0
var _alt := {}
var _letzte := "idle"
var _warte := 0.0


static func zufall(seed_: int) -> Dictionary:
	var r := RandomNumberGenerator.new()
	r.seed = seed_
	return {"haut": r.randi() % 5, "haar": r.randi() % 6, "stoff": r.randi() % 8, "frisur": r.randi() % 5, "hut": [0, 0, 0, 1, 2, 3][r.randi() % 6],
		"bart": r.randi() % 3 == 0, "art": "kleid" if r.randi() % 5 < 2 else "tunika", "breit": r.randf_range(0.95, 1.12), "hoch": r.randf_range(0.94, 1.05)}


## Liste der Teile: [Name, Farbe]
static func teile(o: Dictionary) -> Array:
	var h: Color = o["haut"] if o["haut"] is Color else HAUT[clampi(int(o["haut"]), 0, 4)]
	var hc: Color = o["haar"] if o["haar"] is Color else HAAR[clampi(int(o["haar"]), 0, 5)]
	var c: Color = o["stoff"] if o["stoff"] is Color else STOFF[clampi(int(o["stoff"]), 0, 7)]
	var art: String = o.get("art", "tunika")
	var hut: String = o["hut"] if o["hut"] is String else HUT[clampi(int(o["hut"]), 0, 4)]
	var fr: String = o["frisur"] if o["frisur"] is String else FRISUR[clampi(int(o["frisur"]), 0, 5)]
	var akz: Color = o.get("akzent", Color("e0a13a") if c.h > 0.2 and c.h < 0.8 else Color("f0dcae"))
	var l := [["haut", h], ["augen", Color("fffaf0")], ["pupillen", Color("2a1c14")], ["brauen", hc.darkened(0.25)], ["mund", Color("7a2f28")], ["zaehne", Color("fffaf0")]]
	if hut == "helm":
		l.append(["helm", METALL])
	else:
		if fr != "glatze" and hut != "kapuze" and hut != "kopftuch":
			l.append([fr, hc] if hut == "" or fr == "h_zopf" or fr == "h_bob" else ["h_kranz", hc])
		elif fr == "glatze" and hut == "":
			l.append(["h_kranz", hc])
		if hut != "":
			l.append([hut, {"strohhut": Color("e6c068"), "kappe": Color("3f6f86")}.get(hut, o.get("hutfarbe", akz))])
			if hut == "strohhut":
				l.append(["hutband", Color("a8392f")])
	if o.get("bart", false):
		l.append(["bart", hc])
	if o.get("schnauz", false):
		l.append(["schnauz", hc])
	if o.get("elf", false):
		l.append(["ohr_spitz", h])
	if o.get("troll", false):
		l.append_array([["nase_gross", h.darkened(0.08)], ["ohr_spitz", h]])
	match art:
		"kleid":
			l.append_array([["kleid", c], ["aermel", HELL], ["stiefel", LEDER], ["guertel", LEDER]])
			if o.get("schuerze", true):
				l.append(["schuerze", o.get("schuerzenfarbe", HELL)])
		"ritter":
			l.append_array([["tunika", c], ["saum", akz], ["platten", METALL], ["plattenbein", METALL.darkened(0.06)], ["hose", Color("54483f")], ["guertel", LEDER], ["schnalle", Color("e3b04b")], ["wappen", Color("e8ae36")], ["schwert_s", METALL], ["griff_s", LEDER]])
		"schmied":
			l.append_array([["aermel", HELL], ["weste", HELL.darkened(0.05)], ["schuerze_lang", o.get("schuerzenfarbe", Color("7c3a2c"))], ["hose", Color("4f4038")], ["stiefel", LEDER], ["stulpen", LEDER.lightened(0.16)], ["guertel", LEDER.darkened(0.2)], ["schnalle", Color("cfa14a")]])
		_:
			l.append_array([["tunika", c], ["kragen", c.darkened(0.12)], ["saum", c.darkened(0.22)], ["aermel", HELL], ["armband", LEDER], ["hose", Color("57463c")], ["stiefel", LEDER], ["stulpen", LEDER.lightened(0.16)],
				["guertel", LEDER.darkened(0.15)], ["schnalle", Color("e3b04b")], ["schaerpe", akz]])
	if o.get("umhang", false):
		l.append(["umhang", o.get("umhangfarbe", c.darkened(0.15))])
	if o.get("rucksack", false):
		l.append_array([["rucksack", Color("7d4a2c")], ["rolle", Color("dcc193")], ["riemen", LEDER.darkened(0.15)]])
	return l


static func _netz(l: Array, fern: bool) -> ArrayMesh:
	var key := str(l) + str(fern)
	if _netze.has(key):
		return _netze[key]
	var vs := PackedVector3Array()
	var ns := PackedVector3Array()
	var cs := PackedColorArray()
	var bs := PackedInt32Array()
	var ws := PackedFloat32Array()
	var idx := PackedInt32Array()
	for e in l:
		var n: String = e[0] + ("_f" if fern else "")
		if not _teile.has(n):
			var m: ArrayMesh = load("res://dorf/modelle/figur/%s.res" % n)
			_teile[n] = m.surface_get_arrays(0) if m and m.get_surface_count() else []
		var a: Array = _teile[n]
		if a.is_empty():
			continue
		var base := vs.size()
		var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
		vs.append_array(v)
		ns.append_array(a[Mesh.ARRAY_NORMAL])
		bs.append_array(a[Mesh.ARRAY_BONES])
		ws.append_array(a[Mesh.ARRAY_WEIGHTS])
		var c := PackedColorArray()
		c.resize(v.size())
		c.fill(e[1])
		var nn: PackedVector3Array = a[Mesh.ARRAY_NORMAL]
		for i in v.size():
			# gemalte Schatten: Unterseiten dunkler und kühler
			var k := clampf(0.5 - nn[i].y * 0.5, 0.0, 1.0)
			c[i] = (e[1] as Color).lerp((e[1] as Color).darkened(0.35), k * 0.55)
			# Metall: Glanz über die Transparenz an den Shader geben
			c[i].a = 0.0 if e[0] in ["helm", "platten", "plattenbein", "schnalle", "schwert_s", "wappen"] else 1.0
		cs.append_array(c)
		var ii: PackedInt32Array = a[Mesh.ARRAY_INDEX]
		var off := PackedInt32Array()
		off.resize(ii.size())
		for i in ii.size():
			off[i] = ii[i] + base
		idx.append_array(off)
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = vs
	arr[Mesh.ARRAY_NORMAL] = ns
	arr[Mesh.ARRAY_COLOR] = cs
	arr[Mesh.ARRAY_BONES] = bs
	arr[Mesh.ARRAY_WEIGHTS] = ws
	arr[Mesh.ARRAY_INDEX] = idx
	var out := ArrayMesh.new()
	out.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	if _mat == null:
		var sh := Shader.new()
		sh.code = """shader_type spatial;
render_mode diffuse_lambert_wrap;
void vertex() { COLOR.rgb = pow(COLOR.rgb, vec3(1.6)); }
void fragment() {
	ALBEDO = COLOR.rgb;
	float me = 1.0 - COLOR.a;
	METALLIC = me * 0.7;
	ROUGHNESS = mix(0.82, 0.33, me);
	SPECULAR = 0.3;
	RIM = 0.35 * COLOR.a;
	RIM_TINT = 0.6;
}"""
		_mat = ShaderMaterial.new()
		(_mat as ShaderMaterial).shader = sh
	out.surface_set_material(0, _mat)
	_netze[key] = out
	return out


static func _m(v: Vector3, s: float) -> Vector3:
	return Vector3(v.x * s, v.y, v.z)


func bauen(o: Dictionary, einfach := false) -> void:
	t = randf() * 10.0
	if skel:
		skel.queue_free()
	skel = Skeleton3D.new()
	add_child(skel)
	_rest = [PELVIS, WAIST, NECK]
	for s in [-1.0, 1.0]:
		_rest.append_array([_m(SHOULDER, s), _m(ELBOW, s)])
	for s in [-1.0, 1.0]:
		_rest.append_array([_m(HIP, s), _m(KNEE, s)])
	for s in [-1.0, 1.0]:
		_rest.append(_m(ANKLE, s))
	for i in _rest.size():
		skel.add_bone("b%d" % i)
		skel.set_bone_rest(i, Transform3D(Basis.IDENTITY, _rest[i]))
	skel.reset_bone_poses()
	if _skin == null:
		_skin = skel.create_skin_from_rest_transforms()
	var l := teile(o)
	for fern in [false, true]:
		if einfach and not fern:
			continue
		var mi := MeshInstance3D.new()
		mi.mesh = _netz(l, fern)
		skel.add_child(mi)
		mi.skin = _skin
		mi.skeleton = NodePath("..")
		if not einfach:
			if fern:
				mi.visibility_range_begin = 7.5
				# in der Nähe wirft nur das einfache Netz den Schatten
				var sch := MeshInstance3D.new()
				sch.mesh = mi.mesh
				skel.add_child(sch)
				sch.skin = _skin
				sch.skeleton = NodePath("..")
				sch.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
				sch.visibility_range_end = 7.5
			else:
				mi.visibility_range_end = 7.5
				mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_hand = BoneAttachment3D.new()
	_hand.name = "hand"
	skel.add_child(_hand)
	_hand.bone_idx = 6
	_tool = MeshInstance3D.new()
	_hand.add_child(_tool)
	scale = Vector3(o.get("breit", 1.0), o.get("hoch", 1.0), o.get("breit", 1.0))
	var w := werkzeug
	werkzeug = ""
	halten(w)
	_alt = {}
	_bewegen()


## Gegenstand in der rechten Hand ("" = nichts), Modelle heissen i_<name>
func halten(n: String) -> void:
	if n == werkzeug or _tool == null:
		return
	werkzeug = n
	var p := "res://dorf/modelle/i_%s.res" % n
	_tool.mesh = load(p) if n != "" and ResourceLoader.exists(p) else null
	var d := (WRIST - ELBOW).normalized()
	_tool.position = WRIST + d * 0.085 - ELBOW
	_tool.rotation = Vector3(-PI * 0.5, 0, 0)


func setze(p: String) -> void:
	if p == pose:
		return
	_alt = {}
	if skel and nah:
		for i in _rest.size():
			_alt[i] = [skel.get_bone_pose_position(i), skel.get_bone_pose_rotation(i)]
	_mix = 0.0
	var laufwechsel := p in ["walk", "run"] and pose in ["walk", "run"]
	pose = p
	if not laufwechsel:
		t = 0.0 if p in ["chop", "mine", "hammer", "throw", "cheer"] else t


func _process(delta: float) -> void:
	if skel == null or not is_visible_in_tree():
		return
	t += delta
	_mix = minf(1.0, _mix + delta * 6.0)
	if not nah:
		_warte -= delta
		if _warte > 0.0:
			return
		_warte = 0.09
	_bewegen()


static func _turn(from: Vector3, to: Vector3) -> Basis:
	return Basis(Quaternion(from.normalized(), to.normalized()))


func _knochen(i: int, pos: Vector3, b: Basis) -> void:
	var q := b.get_rotation_quaternion()
	if _mix < 1.0 and _alt.has(i):
		var k := smoothstep(0.0, 1.0, _mix)
		pos = (_alt[i][0] as Vector3).lerp(pos, k)
		q = (_alt[i][1] as Quaternion).slerp(q, k)
	skel.set_bone_pose_position(i, pos)
	skel.set_bone_pose_rotation(i, q)


func _ik(i: int, root: Vector3, target: Vector3, pole: Vector3, r0: Vector3, r1: Vector3, r2: Vector3) -> Vector3:
	var l1 := r0.distance_to(r1)
	var l2 := r1.distance_to(r2)
	var d := target - root
	var l := clampf(d.length(), 0.08, (l1 + l2) * 0.998)
	d = d.normalized()
	var a := (l1 * l1 - l2 * l2 + l * l) / (2.0 * l)
	var hh := sqrt(maxf(l1 * l1 - a * a, 0.0))
	var pp := (pole - d * pole.dot(d)).normalized()
	var mid := root + d * a + pp * hh
	var end := root + d * l
	_knochen(i, root, _turn(r1 - r0, mid - root))
	_knochen(i + 1, mid, _turn(r2 - r1, end - mid))
	return end


## Schwung für Axt, Hacke, Hammer: 0 = ausgeholt, 1 = getroffen
func _schlag(dauer: float) -> float:
	var c := fposmod(t, dauer) / dauer
	if c < 0.5:
		return 1.0 - smoothstep(0.0, 1.0, c / 0.5)
	if c < 0.64:
		return pow((c - 0.5) / 0.14, 2.0)
	return 1.0


func _bewegen() -> void:
	var geht := pose == "walk" or pose == "run"
	var renn := pose == "run"
	var schritt := 1.25 if not renn else 2.1
	var ph := t * speed / schritt * TAU
	var br := sin(t * 1.8)
	var pel := PELVIS + Vector3(0, -0.015, 0)
	var pb := Basis.IDENTITY
	var cb := Basis.from_euler(Vector3(0.01 * br, 0, 0))
	var kopf := Vector3(blick.y + 0.02 * br, blick.x + 0.1 * sin(t * 0.6), 0.03 * sin(t * 0.43))
	var sw := 0.0
	if geht:
		var a := 1.6 if renn else 1.0
		pel += Vector3(sin(ph) * 0.016, absf(cos(ph)) * 0.03 * a - 0.03 * a, 0)
		pb = Basis.from_euler(Vector3(-0.04 * a, cos(ph) * 0.15 * a, sin(ph) * 0.035))
		cb = Basis.from_euler(Vector3(-0.06 * a * a, -cos(ph) * 0.14 * a, -sin(ph) * 0.025))
		kopf = Vector3(0.05 * a, 0, 0)
	else:
		pel += Vector3(0.02 * sin(t * 0.35 + 1.0), 0, 0)
		pb = Basis.from_euler(Vector3(0, 0, 0.03 * sin(t * 0.35 + 1.0)))
	match pose:
		"chop", "mine", "hammer":
			sw = _schlag(1.1 if pose != "hammer" else 0.8)
			var weit := 0.5 if pose != "hammer" else 0.25
			cb = Basis.from_euler(Vector3(lerpf(0.12, -weit, sw), lerpf(-0.45, 0.25, sw) if pose == "chop" else 0.0, 0))
			pel.y -= 0.05 * sw
			kopf = Vector3(-0.25, 0, 0)
		"work":
			cb = Basis.from_euler(Vector3(-0.32 + 0.03 * sin(t * 5.0), 0.05 * sin(t * 2.5), 0))
			kopf = Vector3(-0.3, 0, 0)
		"whisper":
			cb = Basis.from_euler(Vector3(-0.22, 0, -0.1))
		"sit":
			pel = Vector3(0, 0.56, 0.02)
		"pranger":
			pel.y -= 0.03
			cb = Basis.from_euler(Vector3(-0.35, 0, 0))
			kopf = Vector3(0.25 + 0.05 * sin(t * 2.0), 0.35 * sin(t * 1.1), 0)
		"cheer":
			pel.y += maxf(0.0, sin(t * 9.0)) * 0.1
			kopf = Vector3(0.2, 0, 0)
		"throw":
			sw = clampf(t / 0.25, 0.0, 1.0)
			cb = Basis.from_euler(Vector3(lerpf(0.1, -0.3, sw), lerpf(-0.5, 0.4, sw), 0))
	_knochen(0, pel, pb)
	var waist := pel + pb * (WAIST - PELVIS)
	_knochen(1, waist, cb)
	var neck := waist + cb * (NECK - WAIST)
	_knochen(2, neck, Basis.from_euler(kopf))
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		var foot := _m(ANKLE, s)
		var fr := 0.0
		var pole_k := Vector3(0.12 * s, 0, -1)
		if geht:
			foot.x = 0.085 * s
			var c := fposmod(ph / TAU + (0.5 if i == 1 else 0.0), 1.0)
			var w := schritt * (0.29 if not renn else 0.22)
			var st := 0.56 if not renn else 0.42
			if c < st:
				foot.z += lerpf(-w, w, c / st)
				fr = lerpf(0.3, -0.35, c / st)
			else:
				var u := (c - st) / (1.0 - st)
				foot.z += lerpf(w, -w, smoothstep(0.0, 1.0, u))
				foot.y += sin(u * PI) * (0.12 if not renn else 0.3)
				fr = lerpf(-0.9, 0.35, u)
		elif pose == "sit":
			foot = Vector3(0.13 * s, 0.09, -0.42)
		elif pose in ["chop", "mine", "hammer", "work"]:
			foot += Vector3(0.05 * s, 0, 0.1 * s)
		elif i == 1:
			foot += Vector3(0.025, 0, -0.05)
		var root := pel + pb * (_m(HIP, s) - PELVIS)
		var e := _ik(7 + i * 2, root, foot, pole_k, _m(HIP, s), _m(KNEE, s), _m(ANKLE, s))
		_knochen(11 + i, e, Basis.from_euler(Vector3(fr, -0.16 * s, 0)))
		var sr := waist + cb * (_m(SHOULDER, s) - WAIST)
		var hand := sr + Vector3(0.12 * s, -0.5, -0.05 + 0.012 * br)
		var pole := Vector3(0.35 * s, 0, 1)
		if geht:
			var q := cos(ph + (PI if i == 1 else 0.0))
			if renn:
				hand = sr + Vector3(0.06 * s, -0.27 + 0.1 * -q, -0.16 - q * -0.2)
			else:
				hand = sr + Vector3(0.11 * s, -0.48 + 0.04 * absf(q), -0.06 + q * 0.19)
		match pose:
			"chop":
				hand = waist + cb * lerp(Vector3(0.36 + 0.05 * s, 0.42, 0.02), Vector3(-0.02 + 0.04 * s, 0.12, -0.5), sw)
				pole = Vector3(s, -0.6, 0.2)
			"mine", "hammer":
				if pose == "hammer" and i == 0:
					hand = waist + Vector3(-0.16, 0.0, -0.36)
				else:
					hand = waist + cb * lerp(Vector3(0.1 + 0.05 * s, 0.68, -0.05), Vector3(0.05 * s, 0.1, -0.5), sw)
				pole = Vector3(s, -0.4, 0.2)
			"fish":
				hand = waist + Vector3(0.07 + 0.09 * s, 0.14 + 0.1 * s + 0.015 * sin(t * 2.0), -0.34)
				pole = Vector3(s, -0.8, 0.2)
			"work":
				hand = waist + Vector3(0.14 * s + 0.07 * sin(t * 5.0 + i * 2.0), 0.03, -0.42 + 0.06 * cos(t * 5.0 + i * 2.0))
				pole = Vector3(s, -0.5, 0.3)
			"talk":
				if i == int(t * 0.4) % 2:
					hand = sr + Vector3(0.16 * s + 0.05 * sin(t * 3.1), -0.16 + 0.07 * sin(t * 4.3), -0.32)
					pole = Vector3(s, -0.8, 0.1)
			"whisper":
				if i == 1:
					hand = neck + Vector3(0.12, 0.1, -0.2)
					pole = Vector3(1, -0.7, 0)
			"cheer":
				hand = sr + Vector3(0.2 * s, 0.44 + 0.05 * sin(t * 9.0), -0.05)
				pole = Vector3(s, 0, -0.2)
			"sit":
				hand = Vector3(0.14 * s, 0.68, -0.28)
				if i == 1:
					hand = sr + Vector3(0.04, -0.18 + 0.13 * maxf(0.0, sin(t * 0.7)), -0.32 + 0.1 * maxf(0.0, sin(t * 0.7)))
			"pranger":
				hand = Vector3(0.45 * s, 1.52, -0.42)
				pole = Vector3(s, -0.6, 0)
			"throw":
				if i == 1:
					hand = sr + Vector3(0.2, 0.3, 0.15).lerp(Vector3(-0.05, 0.05, -0.48), sw)
					pole = Vector3(1, -0.2, 0.3)
			"carry":
				hand = waist + Vector3(0.16 * s, 0.1, -0.36)
				pole = Vector3(s, -0.5, 0.4)
			"stemm":
				hand = waist + Vector3(0.2 * s, -0.03, -0.08)
				pole = Vector3(s, 0, 0.5)
		_ik(3 + i * 2, sr, hand, pole, _m(SHOULDER, s), _m(ELBOW, s), _m(WRIST, s))
