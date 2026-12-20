extends SceneTree
## Stellt das Dorf auf und schreibt dorf/dorf.tscn und das Gelände (dorf/modelle/gelaende.res).
## ACHTUNG: überschreibt, was im Editor verschoben wurde!
##   godot --headless --path . --script dorf/werkzeug/aufbau.gd

const BLOCK := {"haus_a": Vector2(6.1, 5.1), "haus_b": Vector2(8.1, 5.7), "haus_c": Vector2(5.3, 6.5), "haus_d": Vector2(6.1, 4.7), "taverne": Vector2(11, 7), "mauer": Vector2(8, 1.5),
	"rundturm": 2.1, "muehle": 3.0, "brunnen": 3.4, "ziehbrunnen": 1.2, "stand_gelb": Vector2(3.1, 2.0), "stand_rot": Vector2(3.1, 2.0), "stand_blau": Vector2(3.1, 2.0), "stand_gruen": Vector2(3.1, 2.0),
	"brett": Vector2(3.4, 0.5), "pranger": 1.2, "fass": 0.42, "faesser": Vector2(1.7, 0.8), "kiste": Vector2(0.8, 0.8), "sack": 0.35, "tisch": Vector2(2.0, 2.1), "zaun": Vector2(3.2, 0.2), "heuballen": Vector2(1.2, 0.8),
	"karren": Vector2(2.3, 1.5), "amboss": 0.4, "ofen": Vector2(2.0, 1.5), "werkbank": Vector2(2.1, 0.9), "baum_a": 0.3, "baum_b": 0.3, "eiche": 0.5, "linde": 1.95, "tanne": 0.3, "zypresse": 0.3,
	"fels": 0.8, "erzfels": 0.95, "findling": 1.6, "laterne": 0.12, "holzstapel": Vector2(1.7, 1.2), "zelt": Vector2(2.6, 3.0), "lagerfeuer": 0.65, "wegweiser": 0.15, "hecke": Vector2(2.7, 0.5),
	"waescheleine": Vector2(3.9, 0.2), "stumpf": 0.35, "theke": Vector2(3.4, 0.8), "bank": Vector2(1.7, 0.42)}

var wurzel: Node3D
var ordner := {}
var r := RandomNumberGenerator.new()
var nr := {}


func stell(gruppe: String, modell: String, x: float, z: float, yaw := 0.0, s := 1.0, meta := {}) -> MeshInstance3D:
	if not ordner.has(gruppe):
		var o := Node3D.new()
		o.name = gruppe
		wurzel.add_child(o)
		o.owner = wurzel
		ordner[gruppe] = o
	var m := MeshInstance3D.new()
	nr[modell] = nr.get(modell, 0) + 1
	m.name = "%s_%d" % [modell, nr[modell]]
	m.mesh = load("res://dorf/modelle/%s.res" % modell)
	m.position = Vector3(x, meta.get("y", Welt.boden(x, z)), z)
	m.rotation_degrees.y = yaw
	m.scale = Vector3.ONE * s
	if BLOCK.has(modell) and not meta.get("luft", false):
		m.set_meta("block", BLOCK[modell])
	for k in meta:
		if k not in ["y", "luft"]:
			m.set_meta(k, meta[k])
	ordner[gruppe].add_child(m)
	m.owner = wurzel
	return m


func rund(winkel: float, radius: float) -> Array:
	var a := deg_to_rad(winkel)
	return [sin(a) * radius, cos(a) * radius, winkel + 180.0]


func _init() -> void:
	r.seed = 4
	wurzel = Node3D.new()
	wurzel.name = "Dorf"
	_gelaende()
	_dorf()
	_drumherum()
	var ps := PackedScene.new()
	ps.pack(wurzel)
	ResourceSaver.save(ps, "res://dorf/dorf.tscn")
	print("Dorf: ", wurzel.find_children("*", "MeshInstance3D").size(), " Objekte")
	wurzel.free()
	quit()


func _dorf() -> void:
	stell("Markt", "brunnen", 0, 0, 0, 1, {"art": "brunnen"})
	stell("Haeuser", "taverne", 21, -4, -90)
	stell("Haeuser", "haus_b", -17, -19, 38)
	stell("Haeuser", "haus_a", 11, -20, -12)
	stell("Haeuser", "haus_c", -24, 1.5, 90)
	stell("Haeuser", "haus_a", -18, 17, 140)
	stell("Haeuser", "haus_b", 18, 18, -142)
	stell("Haeuser", "haus_c", -7, 23, 170)
	stell("Haeuser", "haus_d", 27, 31, 160)
	stell("Haeuser", "haus_d", 46, 18, -120)
	stell("Haeuser", "haus_c", 22, -24, -20)
	stell("Haeuser", "haus_a", -29, -24, 35)
	# Schmiede: nur Wände und Pfosten sperren
	var sch := stell("Haeuser", "schmiede", -34, -12, 90, 1, {"block": Vector2(7, 0.5), "versatz": Vector2(0, -2.4)})
	sch.set_meta("block", Vector2(7, 1.9))
	sch.set_meta("versatz", Vector2(0, -1.6))
	stell("Werk", "amboss", -32.2, -13.5, 90, 1, {"art": "esse", "name": "Esse und Amboss"})
	stell("Werk", "fass", -31.6, -8.2)
	# Tor und Mauer
	var tor := stell("Mauer", "torturm", 0, -33, 0, 1, {"block": Vector2(6.6, 4.9), "versatz": Vector2(5.4, 0)})
	stell("Mauer", "mauer", -8.4, -33, 0)
	var pf := Node3D.new()
	pf.name = "Torpfeiler"
	pf.position = Vector3(-3.1, 0, -33)
	pf.set_meta("block", Vector2(2.4, 2.6))
	ordner["Mauer"].add_child(pf)
	pf.owner = wurzel
	for x in [-16.4, -24.4, -32.4]:
		stell("Mauer", "mauer", x, -33, 0, 1, {"y": 0.0})
	for x in [12.8, 20.8, 28.8]:
		stell("Mauer", "mauer", x, -33, 0, 1, {"y": 0.0})
	stell("Mauer", "rundturm", -38, -33, 0, 1, {"y": 0.0})
	stell("Mauer", "rundturm", 34.4, -33, 0, 1, {"y": 0.0})
	# Händler
	var st := [["stand_gelb", "ware_kaese", "kaethe", -45, 12.5], ["stand_rot", "ware_kraeuter", "quack", -70, 12.5], ["stand_gruen", "ware_holz", "runa", -117, 12.0]]
	for s in st:
		var p := rund(s[3], s[4])
		stell("Markt", s[0], p[0], p[1], p[2], 1, {"art": "haendler", "wer": s[2]})
		stell("Markt", s[1], p[0], p[1], p[2], 1, {"deko": true})
	stell("Markt", "stand_blau", -27.4, -15.6, 90, 1, {"art": "haendler", "wer": "hagen"})
	stell("Markt", "ware_metall", -27.4, -15.6, 90, 1, {"deko": true})
	stell("Markt", "theke", 16.6, -4, -90, 1, {"art": "haendler", "wer": "bodo"})
	# Stände zum Mieten
	var farben := ["stand_rot", "stand_blau", "stand_gelb", "stand_gruen", "stand_rot", "stand_blau"]
	var i := 0
	for a in [33, 55, 140, 160, -20, -152]:
		var p := rund(a, 13.0)
		stell("Markt", farben[i], p[0], p[1], p[2], 1, {"art": "stand", "nr": i})
		i += 1
	var b := rund(128, 8.2)
	stell("Markt", "brett", b[0], b[1], b[2], 1, {"art": "brett"})
	b = rund(62, 8.6)
	stell("Markt", "pranger", b[0], b[1], b[2], 1, {"art": "pranger"})
	stell("Markt", "linde", -13.5, -11.5)
	stell("Werk", "ofen", 15.6, 7.6, -120, 1, {"art": "koch", "name": "Backofen"})
	stell("Werk", "werkbank", -19.5, -27, 0, 1, {"art": "werkbank", "name": "Werkbank"})
	stell("Werk", "holzstapel", -23, -28.5, 5)
	stell("Werk", "holzstapel", -16, -29.5, 90)
	# Tische der Taverne
	for p in [[12.2, -8.6, 90], [12.6, 0.8, 90], [16.2, 3.6, 0]]:
		stell("Markt", "tisch", p[0], p[1], p[2], 1, {"art": "sitz"})
	for p in [[17.6, -10.2], [17.8, 2.2]]:
		stell("Markt", "faesser", p[0], p[1], 90)
	for p in [["fass", 10.2, 9.8], ["fass", -10.6, 11.2], ["sack", -11.5, 10.4], ["sack", 8.8, 12.6], ["kiste", -13.9, 2.2], ["kiste", -14.1, 6.6], ["fass", -14.8, -6.8], ["kiste", 11.4, -12.6], ["sack", 12.3, -11.9], ["fass", 5.6, -14.6],
			["kiste", -3.4, 14.8], ["sack", -9.3, -14.6], ["fass", 4.5, -30.6], ["kiste", -29.4, -8.5], ["sack", 49, -2.5], ["sack", 49.8, -2.9], ["kiste", -12.2, 39.9], ["fass", -8.4, 39.6]]:
		stell("Kram", p[0], p[1], p[2], r.randf() * 360)
	for p in [["korb_apfel", -10.4, 7.2], ["korb_birne", -11.2, 6.5], ["korb_pflaume", -12.7, 3.2], ["korb_apfel", 12.7, -7.0], ["kuerbis", -9.2, 11.4], ["kuerbis", 29, 27.4], ["kuerbis", 29.7, 27.8]]:
		stell("Kram", p[0], p[1], p[2], r.randf() * 360)
	stell("Kram", "karren", -5.2, 17.6, 25)
	stell("Kram", "karren", 33.5, 1.5, -60)
	for p in [[5.4, 9.2, 0], [-5.4, -13.4, 180], [5.2, -26, 200], [-8, 3.8, 0], [4.2, 34, 30], [-7.9, 40.2, 0], [9.2, 42.2, 180], [-28.2, -6.4, 0], [13.6, -11, 90], [30.6, 10.8, 0]]:
		stell("Kram", "laterne", p[0], p[1], p[2], 1, {"licht": true})
	# Wimpelketten über dem Platz
	for p in [[-7, 4.6, -10, 25], [6.5, 4.6, -11, -35], [8, 4.4, 9.5, 48], [-8, 4.4, 10.5, -40]]:
		stell("Kram", "wimpel", p[0], p[2], p[3], 1.15, {"y": p[1] + 0.6})
	# Bauplätze
	stell("Bau", "fundament", -35, 10, 90, 1, {"art": "bau", "nr": 0, "block": Vector2(6.2, 5)})
	stell("Bau", "fundament", -32, 21, 130, 1, {"art": "bau", "nr": 1, "block": Vector2(6.2, 5)})
	stell("Bau", "fundament", 31, -21, -60, 1, {"art": "bau", "nr": 2, "block": Vector2(6.2, 5)})
	stell("Kram", "holzstapel", -29.2, 12.8, 40)
	# Hof, Mühle, Feld
	stell("Hof", "muehle", 51, -9, -50)
	stell("Hof", "fluegel", 51, -9, -50, 0.92, {"y": 6.6 + Welt.boden(51, -9), "luft": true, "fluegel": true})
	for x in 4:
		for z in 3:
			stell("Hof", "weizen", 34.4 + x * 3.4, 4.6 + z * 3.4, 90 * (x + z), 1.25, {"art": "weizen"})
	for x in 5:
		stell("Hof", "zaun", 33.6 + x * 3.2, 1.6, 0)
		stell("Hof", "zaun", 33.6 + x * 3.2, 14.6, 0)
	for z in 4:
		stell("Hof", "zaun", 48.4, 3.2 + z * 3.2, 90)
	for p in [[33, 18], [34.2, 18.6], [35.6, 18.1], [36.8, 18.8], [33.6, 20], [35, 20.3], [36.4, 20.1]]:
		stell("Hof", "kohl", p[0], p[1], r.randf() * 360, 1.3)
	for x in 3:
		stell("Hof", "zaun", 33.2 + x * 3.2, 33.0, 0)
		if x != 0:
			stell("Hof", "zaun", 33.2 + x * 3.2, 23.4, 0)
	for z in 3:
		stell("Hof", "zaun", 41.2, 25.0 + z * 3.2, 90)
		stell("Hof", "zaun", 31.6, 25.0 + z * 3.2, 90)
	stell("Hof", "heuballen", 39.6, 31.6, 10)
	stell("Hof", "heuballen", 38.2, 31.9, -8)
	stell("Hof", "waescheleine", 25, 25.5, 60)
	for p in [[-21.6, 4.6], [-14.2, 14.6], [7.6, -17.2], [14.6, 14.4], [-4.5, 20], [24.5, 27.6], [43, 15.8], [-20, -15]]:
		stell("Kram", "stockrose", p[0], p[1], r.randf() * 360)


func _drumherum() -> void:
	stell("Fluss", "bruecke", Welt.BRUECKE.x, Welt.BRUECKE.z, 0, 1, {"y": 0.0})
	stell("Fluss", "steg", Welt.STEG.x, Welt.STEG.z, 0, 1, {"y": 0.04})
	for p in [[-10, 48.2, 0], [-16.5, 45.0, 1], [-3.8, 46.4, 0], [14, 48.4, 1], [24, 49.8, 1], [-28, 45.2, 1]]:
		var k := Node3D.new()
		k.name = "Fischplatz_%d" % int(p[0] + 50)
		k.position = Vector3(p[0], Welt.WASSER, p[1])
		k.set_meta("art", "hechtplatz" if p[2] else "fisch")
		ordner["Fluss"].add_child(k)
		k.owner = wurzel
	stell("Wald", "zelt", 13.5, -51.5, -40, 1)
	stell("Wald", "lagerfeuer", 10.6, -48.6, 20, 1, {"art": "koch", "name": "Lagerfeuer"})
	stell("Wald", "wegweiser", 2.6, -38.2, 0)
	stell("Wald", "wegweiser", 8.6, 40.6, 160)
	stell("Wald", "wegweiser", -27.5, -12.2, 180)
	# Bäume zum Fällen
	for p in [[-6, -41], [-11, -44], [-7.5, -48], [-14, -50], [8, -42], [14, -43.5], [-4, -54], [7, -56], [-17, -42.5], [19, -47], [-20, -24.5], [-25, -20], [24, -40]]:
		stell("Baeume", ["baum_a", "baum_b"][r.randi() % 2], p[0], p[1], r.randf() * 360, r.randf_range(0.95, 1.15), {"art": "baum"})
	for p in [[-12, -60], [13, -63], [-3, -66], [22, -58], [17, 68], [-4, 64], [-12, 69], [24, 62]]:
		stell("Baeume", "eiche", p[0], p[1], r.randf() * 360, r.randf_range(0.95, 1.1), {"art": "eiche"})
	# Steinbruch
	for p in [[-54, -9], [-58, -6], [-61, -1], [-57, 2], [-63, -8], [-52, 3]]:
		stell("Steinbruch", "erzfels", p[0], p[1], r.randf() * 360, r.randf_range(0.95, 1.2), {"art": "erz"})
	for p in [[-50, -11], [-55, -14], [-60, -13], [-65, 0], [-49, 6]]:
		stell("Steinbruch", "fels", p[0], p[1], r.randf() * 360, r.randf_range(1.1, 1.5), {"art": "stein"})
	for p in [[-68, -5], [-67, -12], [-62, -18], [-69, 4], [-64, 9], [-56, 11], [-53, -19], [-70, -20]]:
		stell("Steinbruch", "findling", p[0], p[1], r.randf() * 360, r.randf_range(1.0, 1.9))
	# Pilze
	for p in [[-2, 60], [12, 59], [20, 66], [-8, 72], [9, 70], [0, 69], [-9, -57], [5, -62], [16, -57]]:
		stell("Pilze", "pilz", p[0], p[1], r.randf() * 360, 1.6, {"art": "pilz"})
	# Zierde: Wald, Büsche, Steine, Farn
	_streuen(["baum_a", "baum_b", "tanne", "tanne", "eiche"], 95, func(x, z): return z < -38.5 and absf(x - 1.5) > 5.0, 3.2, 1.0, 1.35)
	_streuen(["baum_a", "baum_b", "eiche", "tanne"], 42, func(x, z): return z > 56.0 and absf(x - 6.5) > 4.0, 3.4, 1.0, 1.3)
	_streuen(["tanne", "baum_a", "baum_b", "zypresse"], 46, func(x, z): return absf(x) > 48.0 and absf(z) < 70.0, 3.6, 0.95, 1.35)
	_streuen(["baum_a", "baum_b", "busch", "busch", "zypresse"], 34, func(x, z): return absf(z) < 42.0 and Vector2(x, z).length() > 22.0, 3.0, 0.85, 1.15)
	_streuen(["busch", "farn", "farn", "farn", "fels"], 110, func(x, z): return Vector2(x, z).length() > 25.0, 1.6, 0.7, 1.3)
	for i in 34:
		var x := r.randf_range(-72, 72)
		var s: float = [-1.0, 1.0][i % 2]
		var z := Welt.fluss_z(x) + s * r.randf_range(4.6, 6.0)
		if absf(x - 6) > 4.5 and absf(x + 10) > 3.0:
			stell("Fluss", ["fels", "fels", "farn", "findling"][r.randi() % 4], x, z, r.randf() * 360, r.randf_range(0.5, 0.95), {"deko": true, "luft": true})
	for w in Welt.WEGE:
		if w[3] == 1:
			var l: float = (w[0] as Vector2).distance_to(w[1])
			for i in int(l / 2.6):
				var p: Vector2 = (w[0] as Vector2).lerp(w[1], (i + 0.5) / int(l / 2.6)) + Vector2(r.randf_range(-0.9, 0.9), r.randf_range(-0.9, 0.9))
				if not Welt.nass(p.x, p.y) and p.length() > 17.0:
					stell("Trittsteine", "trittstein", p.x, p.y, r.randf() * 360, r.randf_range(0.6, 1.1), {"deko": true})


var _belegt: Array = []


func _streuen(arten: Array, anzahl: int, wo: Callable, abstand: float, s0: float, s1: float) -> void:
	if _belegt.is_empty():
		for n in wurzel.find_children("*", "Node3D"):
			var rad := 1.5
			if n.has_meta("block"):
				var bl = n.get_meta("block")
				rad = (bl as Vector2).length() * 0.5 if bl is Vector2 else float(bl)
			if n.get_parent() != wurzel:
				_belegt.append([Vector2(n.position.x, n.position.z), rad])
		for v in Welt.VERSTECKE:
			_belegt.append([v[1], 1.5])
	var n := 0
	for versuch in anzahl * 30:
		if n >= anzahl:
			break
		var x := r.randf_range(-74, 74)
		var z := r.randf_range(-74, 74)
		if not wo.call(x, z) or Welt.fluss(x, z) < 1.6:
			continue
		var bl := Welt.belag(x, z)
		if bl.r + bl.g > 0.08:
			continue
		var ok := true
		for b in _belegt:
			if (b[0] as Vector2).distance_to(Vector2(x, z)) < b[1] + abstand * 0.62:
				ok = false
				break
		if not ok:
			continue
		stell("Zierde", arten[r.randi() % arten.size()], x, z, r.randf() * 360, r.randf_range(s0, s1), {"deko": true})
		_belegt.append([Vector2(x, z), abstand * 0.4])
		n += 1


const BODEN := """shader_type spatial;
uniform sampler2D pflaster : source_color, filter_linear_mipmap_anisotropic;
uniform sampler2D pflaster_n : filter_linear_mipmap_anisotropic;
uniform sampler2D erde : source_color, filter_linear_mipmap_anisotropic;
uniform sampler2D gras : source_color, filter_linear_mipmap_anisotropic;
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
	ALBEDO = mix(c, c * vec3(0.55, 0.6, 0.5), COLOR.b * 0.7);
	vec3 n = texture(pflaster_n, w.xz / 5.2).rgb * 2.0 - 1.0;
	NORMAL = normalize(NORMAL + (VIEW_MATRIX * vec4(n.x, 0.0, -n.y, 0.0)).xyz * a * 0.7);
	ROUGHNESS = mix(0.95, 0.72, a);
	SPECULAR = 0.2;
}"""


func _gelaende() -> void:
	var sh := Shader.new()
	sh.code = BODEN
	ResourceSaver.save(sh, "res://dorf/material/boden.gdshader")
	var m := ShaderMaterial.new()
	m.shader = load("res://dorf/material/boden.gdshader")
	for t in ["pflaster", "pflaster_n", "erde", "gras"]:
		m.set_shader_parameter(t, load("res://dorf/texturen/%s.png" % t))
	ResourceSaver.save(m, "res://dorf/material/boden.tres")
	var mat := load("res://dorf/material/boden.tres")
	var o := Node3D.new()
	o.name = "Boden"
	wurzel.add_child(o)
	o.owner = wurzel
	# innen fein (1 m), aussen grob: Abstand der Linien wächst
	var l: Array = []
	var x := 0.0
	while x < 260.0:
		l.append(x)
		x += 1.0 if x < 78.0 else (4.0 if x < 120.0 else 9.0)
	var linien: Array = []
	for i in range(l.size() - 1, 0, -1):
		linien.append(-l[i])
	linien.append_array(l)
	var n := linien.size()
	var vs := PackedVector3Array()
	var ns := PackedVector3Array()
	var cs := PackedColorArray()
	var h := PackedFloat32Array()
	for z in linien:
		for xx in linien:
			h.append(Welt.boden(xx, z))
			vs.append(Vector3(xx, h[-1], z))
			cs.append(Welt.belag(xx, z) if absf(xx) < 82.0 and absf(z) < 82.0 else Color(0, 0, 0))
	for iz in n:
		for ix in n:
			var a: Vector3 = vs[iz * n + maxi(ix - 1, 0)]
			var b: Vector3 = vs[iz * n + mini(ix + 1, n - 1)]
			var c: Vector3 = vs[maxi(iz - 1, 0) * n + ix]
			var d: Vector3 = vs[mini(iz + 1, n - 1) * n + ix]
			ns.append((d - c).cross(b - a).normalized())
	var idx := PackedInt32Array()
	for iz in n - 1:
		for ix in n - 1:
			var i := iz * n + ix
			idx.append_array([i, i + 1, i + n, i + 1, i + n + 1, i + n])
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = vs
	arr[Mesh.ARRAY_NORMAL] = ns
	arr[Mesh.ARRAY_COLOR] = cs
	arr[Mesh.ARRAY_INDEX] = idx
	var me := ArrayMesh.new()
	me.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	me.surface_set_material(0, mat)
	ResourceSaver.save(me, "res://dorf/modelle/gelaende.res", ResourceSaver.FLAG_COMPRESS)
	var mi := MeshInstance3D.new()
	mi.name = "Gelaende"
	mi.mesh = load("res://dorf/modelle/gelaende.res")
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	o.add_child(mi)
	mi.owner = wurzel
