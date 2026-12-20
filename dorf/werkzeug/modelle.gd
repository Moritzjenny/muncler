extends SceneTree
## Backt die Modelle nach dorf/modelle (nur beim Entwickeln):
##   godot --headless --path . --script dorf/werkzeug/modelle.gd -- haus_a taverne …   (ohne Namen: alle)
## Vorderseite zeigt nach +z, Boden ist y = 0.

const B := preload("res://dorf/bau.gd")
var b: B

const ALLE := ["haus_a", "haus_b", "haus_c", "haus_d", "taverne", "schmiede", "torturm", "mauer", "rundturm", "muehle", "fluegel", "brunnen",
	"ziehbrunnen", "stand_gelb", "stand_rot", "stand_blau", "stand_gruen", "theke", "brett", "pranger", "fass", "kiste", "faesser", "korb_apfel", "korb_birne",
	"korb_pflaume", "sack", "bank", "tisch", "laterne", "wimpel", "zaun", "heuballen", "karren", "steg", "bruecke", "amboss", "ofen", "werkbank",
	"baum_a", "baum_b", "eiche", "linde", "tanne", "zypresse", "busch", "stumpf", "fels", "erzfels", "weizen", "pilz", "truhe", "schild_dorf", "grabhaufen",
	"ware_kaese", "ware_metall", "ware_holz", "ware_kraeuter", "blumenkasten", "kuerbis", "hecke",
	"rohbau", "fundament", "zelt", "lagerfeuer", "wegweiser", "farn", "trittstein", "kohl", "stockrose", "waescheleine", "holzstapel", "findling", "ente_gold",
	"schwein", "schwein_bein", "huhn", "banner",
	"i_axt", "i_angel", "i_hacke", "i_hammer", "i_holz", "i_eiche", "i_forelle", "i_hecht", "i_bratfisch", "i_brathecht", "i_verkohlt", "i_erz", "i_stein", "i_eisen",
	"i_hufeisen", "i_schwert", "i_weizen", "i_brot", "i_pilz", "i_eintopf", "i_salat", "i_tomate", "i_bier", "i_kaese", "i_holzente", "i_brett", "i_muenze", "i_zettel", "i_beutel"]


func _init() -> void:
	DirAccess.make_dir_recursive_absolute("res://dorf/modelle")
	var names: Array = Array(OS.get_cmdline_user_args())
	if names.is_empty():
		names = ALLE
	for n in names:
		b = B.new()
		b.rng.seed = hash(n)
		call(n)
		var m := b.commit()
		ResourceSaver.save(m, "res://dorf/modelle/%s.res" % n, ResourceSaver.FLAG_COMPRESS)
		var tris := 0
		for i in m.get_surface_count():
			tris += m.surface_get_array_index_len(i) / 3
		print("%s: %d Dreiecke, %d Flächen, %s" % [n, tris, m.get_surface_count(), m.get_aabb().size])
	quit()


# ---------- Hausteile ----------

## Fachwerk-Wand: o = unten links, x = Richtung nach rechts, w/h Masse, felder = Anzahl Fächer,
## inhalt: je Fach "" (Putz), "f" Fenster, "F" Fenster mit Laden und Blumen, "t" Tür, "/" "\\" "x" Streben
func wand(o: Vector3, x: Vector3, w: float, h: float, inhalt: Array, stein_unten := false) -> void:
	var n := x.cross(Vector3.UP).normalized()
	var up := Vector3.UP
	var fw := w / inhalt.size()
	var bt := 0.17
	if not stein_unten:
		b.beam(o + up * bt * 0.5, o + x * w + up * bt * 0.5, bt, 0.16, n)
		b.beam(o + up * (h - bt * 0.5), o + x * w + up * (h - bt * 0.5), bt, 0.16, n)
		for i in inhalt.size() + 1:
			if i > 0 and i < inhalt.size() and inhalt[i - 1] == "t" and false:
				continue
			var px := clampf(i * fw, bt * 0.5, w - bt * 0.5)
			b.beam(o + x * px, o + x * px + up * h, bt, 0.17, n)
	for i in inhalt.size():
		var f: String = inhalt[i]
		var l := o + x * (i * fw + bt * 0.5)
		var r := o + x * ((i + 1) * fw - bt * 0.5)
		var mid := (l + r) * 0.5
		if stein_unten and f in ["/", "\\", "x"]:
			f = ""
		match f:
			"/":
				b.beam(l + up * bt, r + up * (h - bt), 0.13, 0.13, n)
			"\\":
				b.beam(l + up * (h - bt), r + up * bt, 0.13, 0.13, n)
			"x":
				b.beam(l + up * bt, r + up * h * 0.52, 0.12, 0.12, n)
				b.beam(l + up * h * 0.52, r + up * bt, 0.12, 0.12, n)
				b.beam(l + up * h * 0.55, r + up * h * 0.55, 0.13, 0.15, n)
			"f", "F":
				fenster(mid + up * h * 0.56, n, minf(fw - 0.35, 0.95), h * 0.44, f == "F")
				if not stein_unten:
					b.beam(l + up * h * 0.3, r + up * h * 0.3, 0.12, 0.14, n)
			"t":
				tuer(mid, n, minf(fw - 0.25, 1.15), minf(h - 0.25, 2.1))


func fenster(c: Vector3, n: Vector3, w: float, h: float, laden := true) -> void:
	var x := Vector3.UP.cross(n).normalized()
	var up := Vector3.UP
	var p := c + n * 0.05
	b.quad("glas", p - x * w * 0.5 + up * h * 0.5, p + x * w * 0.5 + up * h * 0.5, p + x * w * 0.5 - up * h * 0.5, p - x * w * 0.5 - up * h * 0.5, n, Color.WHITE)
	for s in [-1.0, 1.0]:
		b.beam(p + x * s * w * 0.5 - up * h * 0.55, p + x * s * w * 0.5 + up * h * 0.55, 0.09, 0.14, n, B.BRAUN)
		b.beam(p - x * (w * 0.5 + 0.08) + up * s * h * 0.5, p + x * (w * 0.5 + 0.08) + up * s * h * 0.5, 0.09, 0.16, n, B.BRAUN)
	b.beam(p - up * h * 0.5, p + up * h * 0.5, 0.045, 0.08, n, B.BRAUN)
	if laden:
		for s in [-1.0, 1.0]:
			var bb := Basis(x, up, n)
			var q: Vector3 = p + x * s * (w * 0.5 + 0.27) + n * 0.05
			b.box("planken", q, Vector3(0.42, h * 1.04, 0.05), B.PETROL.lightened(0.08), 0.015, bb)
			for yy in [-0.3, 0.3]:
				b.box("matt", q + up * h * yy + n * 0.035, Vector3(0.36, 0.06, 0.03), B.PETROL.darkened(0.25), 0.008, bb)
		blumen(p - up * (h * 0.5 + 0.12) + n * 0.17, n, w + 0.3)


func blumen(c: Vector3, n: Vector3, w: float) -> void:
	var x := Vector3.UP.cross(n).normalized()
	b.box("holz", c, Vector3(w, 0.18, 0.24), B.BRAUN, 0.02, Basis(x, Vector3.UP, n))
	b.leaves(c + Vector3(0, 0.15, 0), (x.abs() * w * 0.5 + n.abs() * 0.14 + Vector3(0, 0.1, 0)), int(w * 14), 0.3, Color("4f7d35"), Color("86ad4c"))
	var cols := [Color("d8483f"), Color("e8663f"), Color("f0b13f"), Color("e88aa0")]
	for i in int(w * 11):
		var q := c + x * b.rng.randf_range(-0.5, 0.5) * w + n * b.rng.randf_range(0.0, 0.17) + Vector3(0, b.rng.randf_range(0.14, 0.3), 0)
		b.ball("matt", q, Vector3.ONE * 0.045, cols[b.rng.randi() % 4], 5)


func tuer(c: Vector3, n: Vector3, w: float, h: float) -> void:
	var x := Vector3.UP.cross(n).normalized()
	var bb := Basis(x, Vector3.UP, n)
	var up := Vector3.UP
	b.box("planken", c + up * h * 0.5 + n * 0.04, Vector3(w, h, 0.08), B.BRAUN, 0.02, bb)
	for s in [-1.0, 1.0]:
		b.beam(c + x * s * (w * 0.5 + 0.04), c + x * s * (w * 0.5 + 0.04) + up * h, 0.15, 0.22, n)
	b.beam(c - x * (w * 0.5 + 0.12) + up * h, c + x * (w * 0.5 + 0.12) + up * h, 0.18, 0.24, n)
	for yy in [0.25, 0.75]:
		b.box("metall", c + up * h * yy + n * 0.09 - x * w * 0.12, Vector3(w * 0.7, 0.07, 0.02), Color("4c4f55"), 0.005, bb)
	b.ball("metall", c + up * h * 0.48 + n * 0.12 + x * w * 0.36, Vector3.ONE * 0.05, B.GOLD, 8)
	b.box("stein", c + n * 0.35 + up * 0.04, Vector3(w + 0.5, 0.18, 0.7), B.STEIN, 0.04, bb)


## Satteldach, First entlang x. Mitte c = Traufhöhe Mitte, w Länge, d Tiefe, h Höhe
func dach(c: Vector3, w: float, d: float, h: float, col: Color, ueber := 0.45, m := "dach") -> void:
	var hw := w * 0.5 + ueber
	var steps := 5
	for sg in [-1.0, 1.0]:
		var prev := Vector3.ZERO
		var v := 0.0
		for i in steps + 1:
			var k := float(i) / steps
			# leicht geschwungen: oben steil, unten flacher
			var z := (d * 0.5 + ueber) * k
			var y := h * (1.0 - k * (1.0 + ueber / (d * 0.5))) + sin(k * PI) * -0.1 * h + (0.12 * h if k > 0.95 else 0.0)
			var p := Vector3(0, y, z * sg)
			if i > 0:
				var seg := 6
				for j in seg:
					var x0 := -hw + 2.0 * hw * j / seg
					var x1 := -hw + 2.0 * hw * (j + 1) / seg
					var s0 := 0.06 * (pow(x0 / hw, 2.0) - 0.3)
					var s1 := 0.06 * (pow(x1 / hw, 2.0) - 0.3)
					var n := Vector3(0, (p.z - prev.z) * sg, (prev.y - p.y) * sg).normalized()
					var a := c + prev + Vector3(x0, s0, 0)
					var bb := c + prev + Vector3(x1, s1, 0)
					var cc := c + p + Vector3(x1, s1, 0)
					var dd := c + p + Vector3(x0, s0, 0)
					b.quad(m, a, bb, cc, dd, n, col, Vector2(x0 / B.TILE[m], v / B.TILE[m]))
					var off := n * 0.1
					b.quad("holz", a - off, bb - off, cc - off, dd - off, -n, B.DUNKEL)
					if i == steps:
						b.quad("holz", dd, cc, cc - off, dd - off, Vector3(0, -0.3, sg).normalized(), B.BRAUN)
				# Ortgang-Bretter
				for sx in [-1.0, 1.0]:
					b.beam(c + prev + Vector3(sx * hw, 0.0, 0), c + p + Vector3(sx * hw, 0.0, 0), 0.2, 0.07, Vector3(sx, 0, 0), B.DUNKEL)
				v += prev.distance_to(p)
			prev = p
	var fi: Array = []
	for j in 7:
		var x := -hw + 2.0 * hw * j / 6
		fi.append(c + Vector3(x, h + 0.05 + 0.06 * (pow(x / hw, 2.0) - 0.3), 0))
	b.tube("matt", fi, 0.11, col.darkened(0.22), 8)


func giebel(c: Vector3, sx: float, d: float, h: float, putz: Color, mit_fenster := true) -> void:
	var n := Vector3(sx, 0, 0)
	# Giebelfläche folgt der geschwungenen Dachlinie
	for s in [-1.0, 1.0]:
		var hw := d * 0.5 + 0.45
		for j in 5:
			var z0 := d * 0.5 * j / 5.0
			var z1 := d * 0.5 * (j + 1) / 5.0
			var y0 := maxf(0.0, h * (1.0 - z0 / (d * 0.5)) - sin(z0 / hw * PI) * 0.1 * h - 0.13)
			var y1 := maxf(0.0, h * (1.0 - z1 / (d * 0.5)) - sin(z1 / hw * PI) * 0.1 * h - 0.13)
			b.quad("putz", c + Vector3(0, y0, z0 * s), c + Vector3(0, y1, z1 * s), c + Vector3(0, 0, z1 * s), c + Vector3(0, 0, z0 * s), n, putz)
	b.beam(c + Vector3(0, 0, -d * 0.5), c + Vector3(0, 0, d * 0.5), 0.17, 0.16, n)
	if mit_fenster and h > 2.0:
		fenster(c + Vector3(0, h * 0.34, 0), n, 0.7, 0.75, false)
		for s in [-1.0, 1.0]:
			b.beam(c + Vector3(0, 0, s * 0.55), c + Vector3(0, h * 0.72, s * 0.55), 0.13, 0.14, n)
			b.beam(c + Vector3(0, 0, s * d * 0.36), c + Vector3(0, h * 0.3, s * 0.6), 0.12, 0.13, n)
		b.beam(c + Vector3(0, h * 0.62, -d * 0.19), c + Vector3(0, h * 0.62, d * 0.19), 0.13, 0.14, n)
	else:
		b.beam(c, c + Vector3(0, h * 0.9, 0), 0.14, 0.14, n)
		for s in [-1.0, 1.0]:
			b.beam(c + Vector3(0, 0.05, s * 0.1), c + Vector3(0, h * 0.5, s * d * 0.22), 0.12, 0.13, n)


func kamin(p: Vector3, h: float) -> void:
	b.box("stein", p + Vector3(0, h * 0.5, 0), Vector3(0.75, h, 0.75), B.STEIN, 0.04)
	b.box("stein", p + Vector3(0, h, 0), Vector3(0.95, 0.18, 0.95), B.STEIN.darkened(0.1), 0.04)
	for s in [-0.18, 0.18]:
		b.cyl("matt", p + Vector3(s, h + 0.08, 0), 0.13, 0.1, 0.32, Color("b5573f"), 10)


## Rankendes Grün an einer Wandkante
func efeu(p: Vector3, n: Vector3, h: float, w: float) -> void:
	var x := Vector3.UP.cross(n).normalized()
	for i in int(h * w * 9):
		var k := b.rng.randf()
		var q := p + x * b.rng.randf_range(-0.5, 0.5) * w * (1.1 - k * 0.6) + Vector3(0, k * h, 0) + n * 0.12
		b.leaves(q, Vector3(0.14, 0.14, 0.1), 2, 0.42, Color("4c7a35"), Color("8ab04a"))


## Haus: w (x) × d (z), unten Stein oder Fachwerk, oben auskragend
func haus(w: float, d: float, h1: float, h2: float, hd: float, farbe: Color, putz: Color, unten_stein: bool, front: Array, seite: Array, oben: Array, oben_s: Array) -> float:
	var u := 0.0
	b.box("stein", Vector3(0, 0.1, 0), Vector3(w + 0.25, 0.5, d + 0.25), B.STEIN.darkened(0.08), 0.05)
	b.box("stein" if unten_stein else "putz", Vector3(0, h1 * 0.5, 0), Vector3(w, h1, d), B.STEIN if unten_stein else putz, 0.02)
	_rundum(w, d, u, h1, front, seite, unten_stein)
	var y := h1
	var k := 0.0
	if h2 > 0.0:
		k = 0.32
		var w2 := w + k * 2.0
		var d2 := d + k * 2.0
		# Balkenköpfe unter dem Überhang
		for sg in [-1.0, 1.0]:
			var m := int(w / 0.75)
			for i in m + 1:
				b.box("holz", Vector3(-w * 0.5 + w * i / m, y - 0.1, sg * (d * 0.5 + 0.12)), Vector3(0.16, 0.18, 0.5), B.DUNKEL, 0.02)
			for sx in [-1.0, 1.0]:
				b.beam(Vector3(sx * w * 0.5, y - 0.75, sg * d * 0.5), Vector3(sx * (w * 0.5 + 0.25), y - 0.05, sg * (d * 0.5 + 0.25)), 0.15, 0.15, Vector3(0, 0, sg))
		b.box("putz", Vector3(0, y + h2 * 0.5, 0), Vector3(w2, h2, d2), putz, 0.02)
		_rundum(w2, d2, y, h2, oben, oben_s, false)
		y += h2
		w = w2
		d = d2
	for sx in [-1.0, 1.0]:
		giebel(Vector3(sx * (w * 0.5 + 0.01), y, 0), sx, d, hd, putz)
	dach(Vector3(0, y - 0.02, 0), w, d, hd, farbe)
	return y


func _rundum(w: float, d: float, y: float, h: float, front: Array, seite: Array, st: bool) -> void:
	var hinten: Array = []
	for f in front:
		hinten.append("" if f == "t" else ("f" if f == "F" else f))
	wand(Vector3(-w * 0.5, y, d * 0.5), Vector3.RIGHT, w, h, front, st)
	wand(Vector3(w * 0.5, y, -d * 0.5), Vector3.LEFT, w, h, hinten, st)
	wand(Vector3(w * 0.5, y, d * 0.5), Vector3.FORWARD, d, h, seite, st)
	wand(Vector3(-w * 0.5, y, -d * 0.5), Vector3.BACK, d, h, seite, st)


func gaube(p: Vector3, farbe: Color, putz: Color) -> void:
	var old := b.at(p)
	b.box("putz", Vector3(0, 0.5, -0.6), Vector3(1.3, 1.0, 1.6), putz)
	fenster(Vector3(0, 0.55, 0.2), Vector3.BACK, 0.7, 0.7, false)
	for s in [-1.0, 1.0]:
		b.beam(Vector3(s * 0.6, 0, 0.2), Vector3(s * 0.6, 1.0, 0.2), 0.14, 0.14, Vector3.BACK)
	b.t = b.t * Transform3D(Basis(Vector3.UP, PI / 2), Vector3(0, 1.0, -0.55))
	dach(Vector3.ZERO, 1.6, 1.3, 0.85, farbe, 0.25)
	for s in [-1.0]:
		giebel(Vector3(s * 0.8, 0, 0), s, 1.3, 0.85, putz, false)
	b.t = old


func haus_a() -> void:
	haus(6.0, 5.0, 2.5, 2.1, 2.7, B.ROT, B.CREME, true, ["F", "t", "F"], ["", "F", ""], ["/", "F", "F", "\\"], ["x", "F", "x"])
	kamin(Vector3(1.8, 5.0, -1.1), 2.6)
	efeu(Vector3(-2.7, 0, 2.55), Vector3.BACK, 2.6, 1.2)


func haus_b() -> void:
	haus(8.0, 5.6, 2.6, 2.2, 3.0, Color("b9503a"), Color("f7ead0"), false, ["F", "x", "t", "F", "x"], ["x", "f", "x"], ["x", "F", "x", "F", "x"], ["/", "F", "\\"])
	kamin(Vector3(-2.4, 5.2, -1.2), 2.9)
	gaube(Vector3(1.9, 5.35, 2.2), Color("b9503a"), Color("f7ead0"))


func haus_c() -> void:
	haus(5.2, 6.4, 2.5, 2.1, 2.9, B.PETROL, Color("f2dfba"), true, ["F", "t"], ["", "F", "", ""], ["F", "F"], ["x", "F", "/", "x"])
	kamin(Vector3(-1.2, 5.0, 1.4), 2.8)
	efeu(Vector3(2.64, 0, 2.4), Vector3.RIGHT, 3.6, 1.6)


## Kleines Bauernhaus mit Strohdach
func haus_d() -> void:
	b.box("stein", Vector3(0, 0.1, 0), Vector3(6.3, 0.5, 4.9), B.STEIN.darkened(0.08), 0.05)
	b.box("putz", Vector3(0, 1.2, 0), Vector3(6, 2.4, 4.6), Color("f0dcb4"))
	_rundum(6.0, 4.6, 0, 2.4, ["x", "F", "t", "F"], ["/", "f", "\\"], false)
	for sx in [-1.0, 1.0]:
		giebel(Vector3(sx * 3.01, 2.4, 0), sx, 4.6, 2.6, Color("f0dcb4"))
	dach(Vector3(0, 2.4, 0), 6.0, 4.6, 2.6, Color("f0dfae"), 0.6, "stroh")
	kamin(Vector3(-1.6, 3.0, -0.8), 2.5)


func taverne() -> void:
	haus(11.0, 7.0, 2.9, 2.5, 3.6, B.PETROL, Color("f4e2bd"), true, ["F", "F", "", "t", "", "F", "F"], ["", "F", "F", ""], ["x", "F", "F", "x", "F", "F", "x"], ["x", "F", "F", "x"])
	kamin(Vector3(3.8, 6.0, -1.5), 3.6)
	kamin(Vector3(-4.2, 6.0, -1.2), 3.2)
	gaube(Vector3(-2.6, 6.2, 2.9), B.PETROL, Color("f4e2bd"))
	gaube(Vector3(2.6, 6.2, 2.9), B.PETROL, Color("f4e2bd"))
	# Vordach auf Pfosten über der Terrasse
	for x in [-5.0, -1.7, 1.7, 5.0]:
		b.beam(Vector3(x, 0, 6.2), Vector3(x, 2.55, 6.2), 0.22, 0.22, Vector3.BACK)
		b.beam(Vector3(x, 1.9, 6.2), Vector3(x + (0.6 if x < 0 else -0.6), 2.5, 6.2), 0.13, 0.13, Vector3.BACK)
		b.beam(Vector3(x, 2.5, 6.2), Vector3(x, 2.95, 3.5), 0.15, 0.15, Vector3.RIGHT)
	b.beam(Vector3(-5.4, 2.6, 6.2), Vector3(5.4, 2.6, 6.2), 0.2, 0.2, Vector3.BACK)
	var n := Vector3(0, 2.7, 0.55).normalized()
	b.quad("dach", Vector3(-5.6, 3.3, 3.6), Vector3(5.6, 3.3, 3.6), Vector3(5.6, 2.62, 6.6), Vector3(-5.6, 2.62, 6.6), n, B.PETROL)
	b.quad("planken", Vector3(-5.6, 3.2, 3.6), Vector3(5.6, 3.2, 3.6), Vector3(5.6, 2.52, 6.6), Vector3(-5.6, 2.52, 6.6), -n, B.BRAUN)
	b.beam(Vector3(-5.6, 2.55, 6.62), Vector3(5.6, 2.55, 6.62), 0.16, 0.06, Vector3.BACK, B.BRAUN)
	b.box("stein", Vector3(0, 0.0, 5.1), Vector3(11.4, 0.2, 3.4), B.STEIN, 0.05)
	# Wirtshausschild mit Ente
	b.beam(Vector3(-5.9, 4.6, 3.9), Vector3(-5.9, 4.6, 5.6), 0.1, 0.1, Vector3.UP, Color("3b342f"), "matt")
	b.tube("matt", [Vector3(-5.9, 4.0, 3.95), Vector3(-5.9, 4.15, 4.5), Vector3(-5.9, 4.6, 5.0)], 0.03, Color("3b342f"), 6)
	for z in [4.65, 5.25]:
		b.tube("matt", [Vector3(-5.9, 4.6, z), Vector3(-5.9, 4.3, z)], 0.015, Color("3b342f"), 5)
	b.lathe("holz", Vector3(-5.97, 3.75, 4.95), [[0, 0], [0.66, 0], [0.72, 0.03], [0.72, 0.11], [0.66, 0.14], [0, 0.14]], B.BRAUN, 24, Basis(Vector3.FORWARD, -PI / 2))
	for s in [-1.0, 1.0]:
		var old := b.t
		b.t = b.t * Transform3D(Basis(Vector3.UP, PI / 2).scaled(Vector3(0.2, 1, 1)), Vector3(-5.9 + s * 0.05, 3.3, 4.95))
		ente(0.62)
		b.t = old
	efeu(Vector3(5.1, 0, 3.55), Vector3.BACK, 4.5, 1.2)


## Goldene Ente, Schnabel nach +x (Grösse s)
func ente(s: float) -> void:
	var f := Form.new()
	f.ell(Vector3(0, 0.42, 0), Vector3(0.42, 0.27, 0.27), 0, 0.05, Vector3(0, 0, 0.12))
	f.cone(Vector3(0.24, 0.5, 0), Vector3(0.34, 0.95, 0), 0.17, 0.1, 0, 0.12)
	f.ell(Vector3(0.37, 1.06, 0), Vector3(0.16, 0.145, 0.14), 0, 0.05)
	f.ell(Vector3(0.56, 1.03, 0), Vector3(0.13, 0.03, 0.065), 0, 0.03)
	f.cone(Vector3(-0.3, 0.48, 0), Vector3(-0.6, 0.68, 0), 0.14, 0.03, 0, 0.1)
	for z in [-1.0, 1.0]:
		f.ell(Vector3(-0.08, 0.47, z * 0.23), Vector3(0.3, 0.17, 0.07), 0, 0.025, Vector3(0, 0, 0.2))
	b.add("metall", f.mesh(Vector3(-0.7, 0.05, -0.4), Vector3(0.78, 1.3, 0.4), 0.035 if s > 0.8 else 0.07), Transform3D(Basis.IDENTITY.scaled(Vector3.ONE * s), Vector3.ZERO), B.GOLD)
	for z in [-1.0, 1.0]:
		b.ball("matt", Vector3(0.44, 1.1, z * 0.12) * s, Vector3.ONE * 0.025 * s, Color("2b2018"), 6)
		b.cyl("metall", Vector3(0.03, 0, z * 0.12) * s, 0.03 * s, 0.03 * s, 0.22 * s, B.GOLD.darkened(0.2), 6)
		b.box("metall", Vector3(0.08, 0.015, z * 0.12) * s, Vector3(0.22, 0.03, 0.14) * s, B.GOLD.darkened(0.2), 0.01)


func schmiede() -> void:
	b.box("stein", Vector3(0, 0.0, 0), Vector3(7.4, 0.2, 5.4), B.STEIN.darkened(0.15), 0.05)
	b.box("stein", Vector3(0, 1.4, -2.4), Vector3(7, 2.8, 0.4), B.STEIN)
	b.box("stein", Vector3(-3.3, 1.4, -0.9), Vector3(0.4, 2.8, 3.2), B.STEIN)
	for x in [-3.3, 0.0, 3.3]:
		b.beam(Vector3(x, 0, 2.4), Vector3(x, 2.8, 2.4), 0.24, 0.24, Vector3.BACK)
		for s in [-1.0, 1.0]:
			if absf(x + s * 0.7) < 3.4:
				b.beam(Vector3(x, 2.1, 2.4), Vector3(x + s * 0.7, 2.75, 2.4), 0.14, 0.14, Vector3.BACK)
	b.beam(Vector3(3.3, 0, -2.2), Vector3(3.3, 2.8, -2.2), 0.24, 0.24, Vector3.BACK)
	for z in [-2.4, 2.4]:
		b.beam(Vector3(-3.6, 2.85, z), Vector3(3.6, 2.85, z), 0.2, 0.2, Vector3.BACK)
	for sx in [-1.0, 1.0]:
		giebel(Vector3(sx * 3.45, 2.9, 0), sx, 4.8, 2.0, B.CREME, false)
	dach(Vector3(0, 2.9, 0), 6.9, 4.9, 2.0, Color("7b6a62"))
	# Esse
	b.box("stein", Vector3(-1.6, 0.5, -1.6), Vector3(1.9, 1.0, 1.2), B.STEIN.darkened(0.25), 0.05)
	b.box("leuchten", Vector3(-1.6, 1.0, -1.55), Vector3(1.2, 0.08, 0.7), Color("ff7a26"), 0.03)
	for i in 14:
		b.ball("matt" if i % 3 else "leuchten", Vector3(-1.6 + b.rng.randf_range(-0.55, 0.55), 1.06, -1.55 + b.rng.randf_range(-0.3, 0.3)), Vector3.ONE * 0.1, Color("3a3230") if i % 3 else Color("ffb13d"), 6)
	b.lathe("stein", Vector3(-1.6, 1.75, -1.7), [[0.95, 0], [0.45, 0.9], [0.42, 3.6], [0.52, 3.65], [0.52, 3.85], [0, 3.85]], B.STEIN.darkened(0.15), 4, Basis(Vector3.UP, PI / 4))
	# Werkzeug an der Wand
	for i in 5:
		var p := Vector3(0.2 + i * 0.5, 1.7, -2.17)
		b.beam(p, p + Vector3(0, 0.55, 0), 0.05, 0.05, Vector3.BACK, B.BRAUN)
		b.box("metall", p + Vector3(0, 0.55, 0.02), Vector3(0.22, 0.12, 0.08), B.EISEN, 0.02)
	fenster(Vector3(2.3, 1.6, -2.22), Vector3.BACK, 0.0, 0.0, false) if false else null


func zinnen(a: Vector3, c: Vector3, n: Vector3, dick := 0.5) -> void:
	var l := a.distance_to(c)
	var k := int(l / 1.3)
	for i in k:
		var p := a.lerp(c, (i + 0.5) / k)
		b.box("stein", p + Vector3(0, 0.35, 0), Vector3(0.75, 0.75, dick), B.STEIN, 0.05, Basis(n.cross(Vector3.UP), Vector3.UP, n))


func torturm() -> void:
	# Torbogen: zwei Pfeiler, Bogen aus Keilsteinen, Wehrgang
	for s in [-1.0, 1.0]:
		b.box("stein", Vector3(s * 3.1, 2.6, 0), Vector3(2.2, 5.2, 2.4), B.STEIN, 0.06)
		b.box("stein", Vector3(s * 3.1, 0.2, 0), Vector3(2.5, 0.6, 2.7), B.STEIN.darkened(0.1), 0.06)
	b.box("stein", Vector3(0, 4.75, 0), Vector3(4.2, 0.9, 2.3), B.STEIN)
	for i in 11:
		var a := PI * (i + 0.5) / 11.0
		b.box("stein", Vector3(cos(a) * 2.15, 2.35 + sin(a) * 2.0, 0), Vector3(0.62, 0.62, 2.55), B.STEIN.lightened(0.05).darkened(b.rng.randf() * 0.15), 0.05, Basis(Vector3.BACK, a))
	b.box("stein", Vector3(0, 5.3, 0), Vector3(8.8, 0.25, 2.9), B.STEIN.darkened(0.08), 0.05)
	zinnen(Vector3(-4.4, 5.4, 1.2), Vector3(4.4, 5.4, 1.2), Vector3.BACK)
	zinnen(Vector3(-4.4, 5.4, -1.2), Vector3(4.4, 5.4, -1.2), Vector3.BACK)
	# Turm rechts daneben
	var old := b.at(Vector3(6.4, 0, 0))
	b.box("stein", Vector3(0, 5.0, 0), Vector3(4.6, 10.0, 4.6), B.STEIN, 0.08)
	b.box("stein", Vector3(0, 0.3, 0), Vector3(5.0, 0.9, 5.0), B.STEIN.darkened(0.1), 0.08)
	for k in 4:
		var nn := Vector3.BACK.rotated(Vector3.UP, k * PI / 2)
		var x := Vector3.UP.cross(nn)
		for i in 6:
			b.box("stein", nn * 2.45 + x * (-1.9 + i * 0.76) + Vector3(0, 9.5, 0), Vector3(0.32, 0.6, 0.5), B.STEIN.darkened(0.1), 0.04, Basis(x, Vector3.UP, nn))
		b.box("matt", nn * 2.31 + Vector3(0, 6.3, 0), Vector3(0.3, 1.2, 0.04), Color("2f2823"), 0.0, Basis(x, Vector3.UP, nn))
		b.box("matt", nn * 2.31 + Vector3(0, 3.2, 0), Vector3(0.3, 1.2, 0.04), Color("2f2823"), 0.0, Basis(x, Vector3.UP, nn))
	b.box("stein", Vector3(0, 10.1, 0), Vector3(5.6, 0.5, 5.6), B.STEIN, 0.06)
	for k in 4:
		var nn := Vector3.BACK.rotated(Vector3.UP, k * PI / 2)
		var x := Vector3.UP.cross(nn)
		zinnen(nn * 2.6 - x * 2.8 + Vector3(0, 10.2, 0), nn * 2.6 + x * 2.8 + Vector3(0, 10.2, 0), nn, 0.4)
	b.box("putz", Vector3(0, 11.2, 0), Vector3(3.9, 2.4, 3.9), B.CREME.darkened(0.05))
	for k in 4:
		var nn := Vector3.BACK.rotated(Vector3.UP, k * PI / 2)
		var x := Vector3.UP.cross(nn)
		fenster(nn * 1.95 + Vector3(0, 11.5, 0), nn, 0.8, 0.8, false)
		for s in [-1.0, 1.0]:
			b.beam(nn * 1.95 + x * s * 1.87 + Vector3(0, 10.2, 0), nn * 1.95 + x * s * 1.87 + Vector3(0, 12.4, 0), 0.18, 0.18, nn)
		# Zeltdach
		var e := 2.75
		for q in 3:
			var k0 := q / 3.0
			var k1 := (q + 1) / 3.0
			var f := func(v: float) -> Vector2: return Vector2(e * (1.0 - v) , 12.2 + 4.2 * pow(v, 1.12))
			var p0: Vector2 = f.call(k1)
			var p1: Vector2 = f.call(k0)
			var up := Vector3.UP
			var n := (nn * (p0.y - p1.y) + up * (p1.x - p0.x)).normalized()
			b.quad("dach", nn * p0.x - x * p0.x + up * p0.y, nn * p0.x + x * p0.x + up * p0.y, nn * p1.x + x * p1.x + up * p1.y, nn * p1.x - x * p1.x + up * p1.y, n, B.PETROL, Vector2(0, -k1 * 2.5))
		b.beam(nn * 2.75 + x * 2.75 + Vector3(0, 12.2, 0), Vector3(0, 16.4, 0), 0.16, 0.12, nn, B.PETROL.darkened(0.3), "matt")
	b.cyl("metall", Vector3(0, 16.2, 0), 0.05, 0.05, 0.9, B.GOLD, 8)
	var o2 := b.at(Vector3(0, 16.9, 0), 0.6)
	ente(0.85)
	b.t = o2
	b.t = old
	# Banner
	for s in [-1.0, 1.0]:
		var p := Vector3(s * 3.1, 4.5, 1.27)
		b.beam(p + Vector3(-0.6, 0.05, 0.05), p + Vector3(0.6, 0.05, 0.05), 0.07, 0.07, Vector3.BACK)
		b.box("matt", p + Vector3(0, -0.95, 0.03), Vector3(1.02, 1.9, 0.02), B.GOLD, 0.0)
		b.box("matt", p + Vector3(0, -0.93, 0.045), Vector3(0.88, 1.8, 0.02), Color("2b6278"), 0.0)
		for q in [-1.0, 1.0]:
			b.tri("matt", p + Vector3(q * 0.51, -1.9, 0.04), p + Vector3(0, -1.9, 0.04), p + Vector3(q * 0.28, -2.25, 0.04), Vector3.BACK, Vector3.BACK, Vector3.BACK, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, B.GOLD)
		var o3 := b.t
		b.t = b.t * Transform3D(Basis.IDENTITY.scaled(Vector3(-s, 1, 0.12)), p + Vector3(0, -1.5, 0.08)) if false else b.t * Transform3D(Basis.IDENTITY.scaled(Vector3(1, 1, 0.12)), p + Vector3(0, -1.5, 0.08))
		ente(0.6)
		b.t = o3


func mauer() -> void:
	b.box("stein", Vector3(0, 1.7, 0), Vector3(8, 3.4, 1.2), B.STEIN, 0.05)
	b.box("stein", Vector3(0, 0.2, 0), Vector3(8, 0.6, 1.5), B.STEIN.darkened(0.1), 0.05)
	b.box("stein", Vector3(0, 3.45, 0), Vector3(8, 0.2, 1.5), B.STEIN.darkened(0.06), 0.05)
	zinnen(Vector3(-4, 3.5, 0.5), Vector3(4, 3.5, 0.5), Vector3.BACK, 0.4)
	efeu(Vector3(1.5, 0, 0.6), Vector3.BACK, 3.0, 2.0)


func rundturm() -> void:
	b.lathe("stein", Vector3.ZERO, [[2.1, 0], [1.9, 0.6], [1.8, 5.2], [2.15, 5.6], [2.15, 6.2], [0, 6.2]], B.STEIN, 20)
	b.lathe("dach", Vector3(0, 6.1, 0), [[2.6, 0], [1.6, 1.5], [0.7, 3.0], [0.0, 4.3]], B.PETROL, 20)
	b.lathe("holz", Vector3(0, 6.08, 0), [[0, 0.0], [2.6, 0.0]], B.DUNKEL, 20)
	b.ball("metall", Vector3(0, 10.45, 0), Vector3.ONE * 0.16, B.GOLD)
	for i in 5:
		var a := TAU * i / 5
		b.box("matt", Vector3(sin(a) * 1.84, 3.4, cos(a) * 1.84), Vector3(0.28, 1.0, 0.08), Color("2f2823"), 0.0, Basis(Vector3.UP, a))


func muehle() -> void:
	b.lathe("stein", Vector3.ZERO, [[3.0, 0], [2.7, 2.4], [2.7, 2.5]], B.STEIN, 18)
	b.lathe("putz", Vector3(0, 2.4, 0), [[2.6, 0], [2.0, 5.2]], B.CREME, 18)
	for i in 9:
		var a := TAU * i / 9
		var d := Vector3(sin(a), 0, cos(a))
		b.beam(d * 2.62 + Vector3(0, 2.4, 0), d * 2.02 + Vector3(0, 7.6, 0), 0.17, 0.12, d)
	for y in [2.5, 5.0, 7.5]:
		var r := lerpf(2.66, 2.06, (y - 2.4) / 5.2)
		b.lathe("holz", Vector3(0, y, 0), [[r, -0.1], [r + 0.05, -0.08], [r + 0.05, 0.08], [r, 0.1]], B.DUNKEL, 18)
	b.lathe("dach", Vector3(0, 7.5, 0), [[2.6, 0], [1.9, 1.0], [0.9, 2.1], [0, 2.9]], B.ROT, 18)
	b.lathe("holz", Vector3(0, 7.5, 0), [[0, 0.0], [2.6, 0.0]], B.DUNKEL, 18)
	tuer(Vector3(0, 0, 2.95), Vector3.BACK, 1.2, 2.1)
	fenster(Vector3(0, 4.4, 2.4), Vector3.BACK, 0.8, 0.9, false)
	b.cyl("holz", Vector3(0, 6.6, 1.6), 0.2, 0.17, 1.7, B.DUNKEL, 10, Basis(Vector3.RIGHT, PI / 2))


## Mühlenflügel, dreht sich um z
func fluegel() -> void:
	b.ball("holz", Vector3(0, 0, 0.05), Vector3(0.36, 0.36, 0.25), B.DUNKEL)
	for k in 4:
		var old := b.t
		b.t = b.t * Transform3D(Basis(Vector3.BACK, k * PI / 2), Vector3.ZERO)
		b.beam(Vector3.ZERO, Vector3(0, 5.4, 0), 0.18, 0.14, Vector3.BACK)
		for x in [0.5, 1.1]:
			b.beam(Vector3(x, 1.1, 0.03), Vector3(x, 5.3, 0.03), 0.07, 0.05, Vector3.BACK, B.BRAUN)
		for i in 8:
			b.beam(Vector3(0, 1.15 + i * 0.59, 0.03), Vector3(1.15, 1.15 + i * 0.59, 0.03), 0.07, 0.05, Vector3.BACK, B.BRAUN)
		b.box("putz", Vector3(0.58, 3.2, -0.02), Vector3(1.0, 4.1, 0.03), Color("f6ead0"), 0.0)
		b.t = old


func brunnen() -> void:
	var a0 := Basis(Vector3.UP, PI / 8)
	b.lathe("stein", Vector3.ZERO, [[3.5, 0], [3.5, 0.18], [3.15, 0.2]], B.STEIN.darkened(0.05), 8, a0)
	b.lathe("stein", Vector3.ZERO, [[2.95, 0.15], [2.9, 0.75], [3.1, 0.8], [3.1, 1.0], [2.45, 1.0], [2.45, 0.2], [0, 0.2]], B.STEIN.lightened(0.05), 8, a0)
	for i in 8:
		var an := PI / 8 * (2 * i) 
		var d := Vector3(sin(an), 0, cos(an))
		if i % 2 == 0:
			b.box("matt", d * 2.73 + Vector3(0, 0.48, 0), Vector3(0.62, 0.5, 0.06), Color("2b6278"), 0.02, Basis(Vector3.UP, an))
			var old := b.t
			b.t = b.t * Transform3D(Basis(Vector3.UP, an) * Basis.IDENTITY.scaled(Vector3(1, 1, 0.14)), d * 2.77 + Vector3(0, 0.28, 0))
			ente(0.33)
			b.t = old
	b.lathe("stein", Vector3.ZERO, [[0.75, 0.2], [0.7, 1.5], [0.95, 1.6], [0.95, 1.85], [0, 1.85]], B.STEIN.lightened(0.08), 8, a0)
	var old2 := b.at(Vector3(0, 1.83, 0), PI * 0.75)
	ente(1.65)
	b.t = old2


func ziehbrunnen() -> void:
	b.lathe("stein", Vector3.ZERO, [[1.15, 0], [1.1, 0.8], [1.2, 0.85], [1.2, 1.0], [0.8, 1.0], [0.8, 0.3], [0, 0.3]], B.STEIN, 16)
	b.lathe("matt", Vector3(0, 0.45, 0), [[0.8, 0], [0, 0.001]], Color("27505a"), 16)
	for s in [-1.0, 1.0]:
		b.beam(Vector3(s * 1.0, 0, 0), Vector3(s * 1.0, 2.5, 0), 0.18, 0.18, Vector3.BACK)
		giebel(Vector3(s * 1.15, 2.45, 0), s, 2.0, 1.0, B.BRAUN, false)
	b.cyl("holz", Vector3(-1.1, 1.75, 0), 0.12, 0.12, 2.2, B.BRAUN, 10, Basis(Vector3.FORWARD, PI / 2))
	dach(Vector3(0, 2.4, 0), 2.4, 2.0, 1.1, Color("9c7a5c"), 0.3)
	b.tube("stroh", [Vector3(0.2, 1.7, 0), Vector3(0.2, 1.2, 0)], 0.025, Color("d8c090"), 6)
	eimer(Vector3(0.2, 0.85, 0))


func eimer(p: Vector3) -> void:
	b.lathe("planken", p, [[0, 0], [0.15, 0], [0.19, 0.32], [0.16, 0.32], [0.14, 0.05]], B.HELL, 12)
	for y in [0.07, 0.24]:
		b.lathe("metall", p + Vector3(0, y, 0), [[0.165 + y * 0.12, 0], [0.175 + y * 0.12, 0.035]], Color("5a5d63"), 12)


func stand(c1: Color, c2 := Color("f7ecd2")) -> void:
	var w := 3.0
	for x in [-1.0, 1.0]:
		b.beam(Vector3(x * 1.42, 0, 0.75), Vector3(x * 1.42, 2.25, 0.75), 0.12, 0.12, Vector3.BACK, B.BRAUN)
		b.beam(Vector3(x * 1.42, 0, -0.95), Vector3(x * 1.42, 2.75, -0.95), 0.12, 0.12, Vector3.BACK, B.BRAUN)
		b.beam(Vector3(x * 1.42, 2.25, 0.75), Vector3(x * 1.42, 2.75, -0.95), 0.1, 0.1, Vector3(x, 0, 0), B.BRAUN)
		b.beam(Vector3(x * 1.42, 1.75, 0.75), Vector3(x * 0.95, 2.22, 0.75), 0.09, 0.09, Vector3.BACK, B.BRAUN)
	b.box("planken", Vector3(0, 0.92, 0.35), Vector3(3.0, 0.1, 0.95), B.HELL, 0.02)
	b.box("planken", Vector3(0, 0.45, 0.74), Vector3(2.8, 0.85, 0.07), B.BRAUN, 0.02)
	for x in [-1.35, 0.0, 1.35]:
		b.beam(Vector3(x, 0, 0.8), Vector3(x, 0.9, 0.8), 0.12, 0.08, Vector3.BACK, B.DUNKEL)
	# Gestreiftes Tuch, durchhängend, mit Zacken
	var n := 10
	var pf := [Vector2(2.82, -1.2), Vector2(2.72, -0.6), Vector2(2.48, 0.1), Vector2(2.3, 0.75), Vector2(2.14, 1.3)]
	for i in n:
		var x0 := -w * 0.56 + w * 1.12 * i / n
		var x1 := -w * 0.56 + w * 1.12 * (i + 1) / n
		var col := c1 if i % 2 == 0 else c2
		for j in pf.size() - 1:
			var p: Vector2 = pf[j]
			var q: Vector2 = pf[j + 1]
			var nn := Vector3(0, q.y - p.y, p.x - q.x).normalized()
			for side in [1.0, -1.0]:
				var o := nn * (0.0 if side > 0 else -0.02)
				b.quad("matt", Vector3(x0, p.x, p.y) + o, Vector3(x1, p.x, p.y) + o, Vector3(x1, q.x, q.y) + o, Vector3(x0, q.x, q.y) + o, nn * side, col.darkened(0.0 if side > 0 else 0.2))
		var e := Vector3((x0 + x1) * 0.5, 2.14, 1.3)
		var hw := (x1 - x0) * 0.5
		for side in [1.0, -1.0]:
			var nv := Vector3(0, 0, side)
			var pts: Array = [Vector3(-hw, 0, 0), Vector3(hw, 0, 0), Vector3(hw, -0.18, 0)]
			for a in 5:
				var t := PI * (a + 1) / 6.0
				pts.append(Vector3(cos(t) * hw, -0.18 - sin(t) * 0.12, 0))
			pts.append(Vector3(-hw, -0.18, 0))
			for a in range(1, pts.size() - 1):
				b.tri("matt", e + pts[0] + nv * 0.004, e + pts[a] + nv * 0.004, e + pts[a + 1] + nv * 0.004, nv, nv, nv, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, col.darkened(0.06))


func stand_gelb() -> void: stand(Color("e9a93a"))
func stand_rot() -> void: stand(Color("c24b3c"))
func stand_blau() -> void: stand(Color("3d7594"))
func stand_gruen() -> void: stand(Color("6f9448"))


func theke() -> void:
	b.box("planken", Vector3(0, 1.0, 0), Vector3(3.4, 0.12, 0.8), B.HELL, 0.03)
	b.box("planken", Vector3(0, 0.5, 0.1), Vector3(3.2, 1.0, 0.5), B.BRAUN, 0.03)
	for x in [-1.2, -0.75, 0.9]:
		krug(Vector3(x, 1.06, 0.1))
	fass_(Vector3(1.25, 1.06, -0.05), 0.55)


func krug(p: Vector3) -> void:
	b.lathe("holz", p, [[0, 0], [0.08, 0], [0.085, 0.2], [0.07, 0.2], [0.07, 0.17]], B.HELL, 10)
	b.ball("matt", p + Vector3(0, 0.2, 0), Vector3(0.08, 0.05, 0.08), Color("fdf6e4"), 8)
	b.tube("holz", [p + Vector3(0.08, 0.16, 0), p + Vector3(0.14, 0.14, 0), p + Vector3(0.14, 0.07, 0), p + Vector3(0.08, 0.04, 0)], 0.013, B.HELL, 5)


func brett() -> void:
	for s in [-1.0, 1.0]:
		b.beam(Vector3(s * 1.5, 0, 0), Vector3(s * 1.5, 2.6, 0), 0.18, 0.18, Vector3.BACK)
	b.box("planken", Vector3(0, 1.55, 0), Vector3(2.9, 1.6, 0.1), B.HELL, 0.02)
	for y in [0.72, 2.38]:
		b.beam(Vector3(-1.6, y, 0.02), Vector3(1.6, y, 0.02), 0.14, 0.18, Vector3.BACK, B.BRAUN)
	dach(Vector3(0, 2.55, 0), 3.3, 0.7, 0.5, B.ROT, 0.2)
	b.box("stein", Vector3(0, 0, 0), Vector3(3.6, 0.16, 1.0), B.STEIN, 0.04)


func zettel(p: Vector3, a: float) -> void:
	b.box("matt", p, Vector3(0.34, 0.42, 0.01), Color("f7edd2"), 0.0, Basis(Vector3.BACK, a))


func pranger() -> void:
	b.lathe("stein", Vector3.ZERO, [[1.7, 0], [1.65, 0.3], [0, 0.3]], B.STEIN, 12)
	b.lathe("planken", Vector3(0, 0.3, 0), [[1.5, 0], [1.5, 0.12], [0, 0.12]], B.HELL, 12)
	for s in [-1.0, 1.0]:
		b.beam(Vector3(s * 0.85, 0.3, 0), Vector3(s * 0.85, 2.3, 0), 0.2, 0.2, Vector3.BACK)
	var f := Form.new()
	f.bx(Vector3(0, 1.52, 0), Vector3(0.85, 0.24, 0.06), 0.02)
	f.ell(Vector3(0, 1.52, 0), Vector3(0.13, 0.13, 1.0), 0, 0.01, Vector3.ZERO, 1)
	for s in [-1.0, 1.0]:
		f.ell(Vector3(s * 0.45, 1.52, 0), Vector3(0.065, 0.065, 1.0), 0, 0.01, Vector3.ZERO, 1)
	b.add("matt", f.mesh(Vector3(-0.95, 1.2, -0.12), Vector3(0.95, 1.85, 0.12), 0.026), Transform3D.IDENTITY, B.BRAUN)
	for s in [-1.0, 1.0]:
		b.ball("matt", Vector3(s * 0.95, 0.5, 0.7), Vector3(0.1, 0.06, 0.1), Color("c4392f"), 7)


func fass_(p: Vector3, s := 1.0) -> void:
	b.lathe("planken", p, [[0, 0.02], [0.3 * s, 0.02], [0.33 * s, 0.0], [0.41 * s, 0.35 * s], [0.42 * s, 0.5 * s], [0.41 * s, 0.65 * s], [0.33 * s, 1.0 * s], [0.3 * s, 0.97 * s], [0, 0.97 * s]], B.BRAUN, 14)
	for y in [0.12, 0.34, 0.66, 0.88]:
		var r: float = (0.33 + 0.09 * sin(PI * y)) * s
		b.lathe("metall", p + Vector3(0, y * s, 0), [[r, -0.03 * s], [r + 0.02 * s, -0.025 * s], [r + 0.02 * s, 0.025 * s], [r, 0.03 * s]], Color("5b5e66"), 14)


func fass() -> void: fass_(Vector3.ZERO)


func faesser() -> void:
	fass_(Vector3(-0.45, 0, 0))
	fass_(Vector3(0.45, 0, 0.05))
	fass_(Vector3(0, 1.0, 0.02), 0.95)


func kiste() -> void:
	kiste_(Vector3(0, 0.4, 0), 0.8)


func kiste_(c: Vector3, s: float) -> void:
	b.box("planken", c, Vector3(s, s, s) * 0.94, B.HELL, 0.01)
	for ax in 3:
		for u in [-1.0, 1.0]:
			for v in [-1.0, 1.0]:
				var d := Vector3.ZERO
				d[(ax + 1) % 3] = u * (s * 0.5 - 0.04)
				d[(ax + 2) % 3] = v * (s * 0.5 - 0.04)
				var sz := Vector3(0.1, 0.1, 0.1) * s
				sz[ax] = s
				b.box("holz", c + d, sz, B.BRAUN, 0.015)


func korb(col: Color, r := 0.075) -> void:
	b.lathe("stroh", Vector3.ZERO, [[0, 0.02], [0.27, 0], [0.38, 0.36], [0.4, 0.4], [0.36, 0.42], [0.33, 0.36], [0, 0.3]], Color("c79a5c"), 14)
	for i in 26:
		var k := sqrt(i / 26.0)
		var a := i * 2.4
		b.ball("matt", Vector3(cos(a) * k * 0.3, 0.4 + (1.0 - k) * 0.13, sin(a) * k * 0.3), Vector3(r, r * 1.05, r), col.lerp(col.lightened(0.25), b.rng.randf()), 8)


func korb_apfel() -> void: korb(Color("c4372f"))
func korb_birne() -> void: korb(Color("a9b53e"), 0.07)
func korb_pflaume() -> void: korb(Color("6a4a94"), 0.065)


func sack() -> void:
	var f := Form.new()
	f.ell(Vector3(0, 0.32, 0), Vector3(0.31, 0.34, 0.27), 0)
	f.ell(Vector3(0, 0.14, 0), Vector3(0.34, 0.17, 0.3), 0, 0.12)
	f.cone(Vector3(0, 0.6, 0), Vector3(0.02, 0.78, 0), 0.08, 0.14, 0, 0.06)
	f.cut(Vector3(0, 0.0, 0), Vector3.DOWN)
	b.add("matt", f.mesh(Vector3(-0.42, -0.05, -0.4), Vector3(0.42, 0.95, 0.4), 0.045), Transform3D.IDENTITY, Color("cdb083"))
	b.lathe("matt", Vector3(0, 0.63, 0), [[0.1, -0.03], [0.125, 0], [0.1, 0.03]], Color("7c5a37"), 10)


func bank() -> void:
	b.box("planken", Vector3(0, 0.45, 0), Vector3(1.7, 0.09, 0.42), B.HELL, 0.025)
	for s in [-1.0, 1.0]:
		b.box("holz", Vector3(s * 0.62, 0.21, 0), Vector3(0.12, 0.42, 0.36), B.BRAUN)


func tisch() -> void:
	b.box("planken", Vector3(0, 0.82, 0), Vector3(2.0, 0.1, 0.95), B.HELL, 0.03)
	for s in [-1.0, 1.0]:
		for z in [-1.0, 1.0]:
			b.beam(Vector3(s * 0.75, 0, z * 0.38), Vector3(s * 0.75, 0.78, -z * 0.25), 0.11, 0.1, Vector3(s, 0, 0), B.BRAUN)
	b.beam(Vector3(-0.75, 0.4, 0), Vector3(0.75, 0.4, 0), 0.1, 0.1, Vector3.BACK, B.BRAUN)
	for z in [-0.85, 0.85]:
		var old := b.at(Vector3(0, 0, z))
		bank()
		b.t = old
	krug(Vector3(-0.5, 0.87, 0.2))
	krug(Vector3(0.3, 0.87, -0.2))
	b.lathe("holz", Vector3(0.05, 0.87, 0.15), [[0, 0], [0.1, 0], [0.17, 0.05], [0.15, 0.05], [0, 0.02]], B.BRAUN, 12)
	b.ball("matt", Vector3(0.05, 0.93, 0.15), Vector3(0.1, 0.05, 0.07), Color("c98a44"), 8)


func laterne() -> void:
	b.beam(Vector3.ZERO, Vector3(0, 2.7, 0), 0.14, 0.14, Vector3.BACK)
	b.beam(Vector3(-0.05, 2.6, 0), Vector3(0.6, 2.6, 0), 0.1, 0.1, Vector3.BACK)
	b.beam(Vector3(0, 2.15, 0), Vector3(0.4, 2.56, 0), 0.07, 0.07, Vector3.BACK)
	var p := Vector3(0.52, 1.95, 0)
	b.tube("matt", [p + Vector3(0, 0.42, 0), p + Vector3(0, 0.62, 0)], 0.012, Color("3b342f"), 5)
	b.lathe("leuchten", p, [[0, 0.02], [0.1, 0.02], [0.12, 0.3], [0, 0.3]], Color("ffd27a"), 6)
	b.lathe("metall", p, [[0, 0], [0.14, 0], [0.14, 0.03]], Color("4a4038"), 6)
	b.lathe("metall", p, [[0.17, 0.3], [0.05, 0.44], [0, 0.44]], Color("4a4038"), 6)
	for i in 6:
		var a := TAU * i / 6
		b.beam(p + Vector3(cos(a) * 0.115, 0, sin(a) * 0.115), p + Vector3(cos(a) * 0.135, 0.3, sin(a) * 0.135), 0.018, 0.018, Vector3(cos(a), 0, sin(a)), Color("4a4038"), "matt")


## Wimpelkette entlang x, 14 m lang, hängt durch
func wimpel() -> void:
	var cols := [Color("e9a93a"), Color("2f7f83"), Color("2b5a94"), Color("c4573a")]
	var pts: Array = []
	for i in 29:
		var k := i / 28.0
		pts.append(Vector3(-7 + 14 * k, -1.3 * (1.0 - pow(2 * k - 1, 2)), 0))
	b.tube("matt", pts, 0.015, Color("6b5038"), 4)
	for i in 27:
		var p: Vector3 = pts[i + 1]
		for s in [-1.0, 1.0]:
			var n := Vector3(0, 0, s)
			b.tri("matt", p + Vector3(-0.17, 0, s * 0.004), p + Vector3(0.17, 0, s * 0.004), p + Vector3(0, -0.46, s * 0.004), n, n, n, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, cols[i % 4])


func zaun() -> void:
	for x in [-1.5, 0.0, 1.5]:
		b.beam(Vector3(x, -0.1, 0), Vector3(x + b.rng.randf_range(-0.03, 0.03), 1.05, 0), 0.15, 0.13, Vector3.BACK, B.BRAUN)
	for y in [0.42, 0.82]:
		b.beam(Vector3(-1.6, y + b.rng.randf_range(-0.04, 0.04), 0.08), Vector3(1.6, y + b.rng.randf_range(-0.04, 0.04), 0.08), 0.12, 0.06, Vector3.BACK, B.HELL)


func heuballen() -> void:
	b.box("stroh", Vector3(0, 0.35, 0), Vector3(1.2, 0.7, 0.75), Color("fff2cc"), 0.08)
	for x in [-0.3, 0.3]:
		b.box("matt", Vector3(x, 0.35, 0), Vector3(0.03, 0.72, 0.77), Color("8a6a3a"), 0.0)


func rad(p: Vector3, r: float) -> void:
	b.lathe("holz", p, [[r - 0.1, -0.05], [r, -0.05], [r, 0.05], [r - 0.1, 0.05], [r - 0.1, -0.05]], B.BRAUN, 18, Basis(Vector3.RIGHT, PI / 2))
	for i in 6:
		var a := TAU * i / 6
		b.beam(p, p + Vector3(cos(a), sin(a), 0) * (r - 0.05), 0.07, 0.05, Vector3.BACK, B.HELL)
	b.ball("holz", p, Vector3(0.11, 0.11, 0.09), B.DUNKEL, 8)


func karren() -> void:
	b.box("planken", Vector3(0, 0.75, 0), Vector3(2.1, 0.1, 1.15), B.HELL)
	for z in [-0.58, 0.58]:
		b.box("planken", Vector3(0, 1.0, z), Vector3(2.1, 0.45, 0.07), B.BRAUN)
		rad(Vector3(0, 0.52, z * 1.28), 0.52)
		b.beam(Vector3(1.0, 0.75, z * 0.75), Vector3(2.6, 0.55, z * 0.75), 0.1, 0.1, Vector3.UP, B.BRAUN)
	b.box("planken", Vector3(-1.05, 1.0, 0), Vector3(0.07, 0.45, 1.15), B.BRAUN)
	for i in 12:
		b.ball("matt", Vector3(b.rng.randf_range(-0.8, 0.8), 0.95 + b.rng.randf() * 0.2, b.rng.randf_range(-0.4, 0.4)), Vector3(0.2, 0.17, 0.2), Color("d9822f"), 9)


func steg() -> void:
	b.box("planken", Vector3(0, 0.1, 0), Vector3(2.2, 0.12, 6.0), B.HELL, 0.02, Basis.IDENTITY)
	for z in [-2.6, 0.0, 2.6]:
		for x in [-1.05, 1.05]:
			b.cyl("holz", Vector3(x, -1.6, z), 0.13, 0.12, 2.3, B.DUNKEL, 8)
			b.lathe("stroh", Vector3(x, 0.35, z), [[0.12, -0.06], [0.16, 0], [0.12, 0.06]], Color("e0c590"), 8)


## Steinbrücke entlang z, 14 m lang, 4 m breit, gewölbt
func bruecke() -> void:
	var k := 14
	for i in k:
		var z0 := -7.0 + 14.0 * i / k
		var z1 := -7.0 + 14.0 * (i + 1) / k
		var y0 := bh(z0)
		var y1 := bh(z1)
		var n := Vector3(0, z1 - z0, y0 - y1).normalized()
		b.quad("pflaster", Vector3(-2, y0, z0), Vector3(2, y0, z0), Vector3(2, y1, z1), Vector3(-2, y1, z1), n, Color.WHITE, Vector2(0, z0 / 3.4))
		for s in [-1.0, 1.0]:
			var c := Vector3(s * 2.15, (y0 + y1) * 0.5 + 0.25, (z0 + z1) * 0.5)
			b.box("stein", c, Vector3(0.45, 0.85, z1 - z0 + 0.04), B.STEIN, 0.04, Basis(Vector3.RIGHT, -atan2(y1 - y0, z1 - z0)))
			# Seitenwand mit Bogen darunter
			var u0 := -1.4 + 2.3 * sqrt(maxf(0.0, 1.0 - pow(z0 / 4.6, 2.0)))
			var u1 := -1.4 + 2.3 * sqrt(maxf(0.0, 1.0 - pow(z1 / 4.6, 2.0)))
			b.quad("stein", Vector3(s * 2.3, y0, z0), Vector3(s * 2.3, y1, z1), Vector3(s * 2.3, minf(u1, y1 - 0.3), z1), Vector3(s * 2.3, minf(u0, y0 - 0.3), z0), Vector3(s, 0, 0), B.STEIN.darkened(0.06), Vector2(z0 / 2.4, 0))


func bh(z: float) -> float:
	return 1.1 * pow(cos(clampf(z / 7.0, -1.0, 1.0) * PI * 0.5), 1.2)


func amboss() -> void:
	b.cyl("holz", Vector3.ZERO, 0.36, 0.33, 0.55, B.BRAUN, 12)
	b.box("metall", Vector3(0, 0.6, 0), Vector3(0.42, 0.1, 0.28), Color("565a62"), 0.02)
	b.box("metall", Vector3(0, 0.7, 0), Vector3(0.22, 0.16, 0.16), Color("565a62"), 0.02)
	b.box("metall", Vector3(0, 0.84, 0), Vector3(0.55, 0.16, 0.24), Color("6d7179"), 0.02)
	b.lathe("metall", Vector3(0.27, 0.86, 0), [[0.09, 0], [0.0, 0.32]], Color("6d7179"), 10, Basis(Vector3.BACK, -PI / 2))


## Backofen / Kochstelle: gemauert, mit Feuer und Topf
func ofen() -> void:
	b.box("stein", Vector3(0, 0.45, 0), Vector3(2.0, 0.9, 1.5), B.STEIN, 0.05)
	var f := Form.new()
	f.ell(Vector3(-0.35, 0.9, -0.05), Vector3(0.62, 0.7, 0.62))
	f.cut(Vector3(0, 0.88, 0), Vector3.DOWN)
	f.ell(Vector3(-0.35, 0.95, 0.5), Vector3(0.27, 0.33, 0.45), 0, 0.03, Vector3.ZERO, 1)
	b.add("matt", f.mesh(Vector3(-1.05, 0.85, -0.75), Vector3(0.35, 1.7, 0.7), 0.06), Transform3D.IDENTITY, Color("c98560"))
	b.ball("leuchten", Vector3(-0.35, 0.95, 0.08), Vector3(0.24, 0.14, 0.14), Color("ff9432"), 8)
	b.cyl("stein", Vector3(-0.35, 1.5, -0.3), 0.17, 0.14, 1.0, B.STEIN.darkened(0.1), 10)
	b.lathe("metall", Vector3(0.62, 0.95, 0.1), [[0, 0], [0.22, 0.02], [0.3, 0.2], [0.26, 0.36], [0.3, 0.4], [0.25, 0.4], [0.22, 0.33], [0, 0.33]], Color("484a50"), 14)
	b.lathe("matt", Vector3(0.62, 1.27, 0.1), [[0.24, 0], [0, 0.02]], Color("c9913f"), 14)


func werkbank() -> void:
	b.box("planken", Vector3(0, 0.85, 0), Vector3(2.1, 0.12, 0.85), B.HELL, 0.03)
	for x in [-0.9, 0.9]:
		for z in [-0.32, 0.32]:
			b.beam(Vector3(x, 0, z), Vector3(x, 0.82, z), 0.14, 0.14, Vector3.BACK, B.BRAUN)
	b.beam(Vector3(-0.9, 0.3, 0), Vector3(0.9, 0.3, 0), 0.1, 0.4, Vector3.BACK, B.BRAUN)
	b.cyl("holz", Vector3(-0.8, 1.05, 0), 0.14, 0.14, 0.9, B.HELL, 10, Basis(Vector3.FORWARD, -PI / 2) )
	b.box("metall", Vector3(0.55, 0.94, 0.1), Vector3(0.5, 0.02, 0.12), B.EISEN, 0.0)
	b.box("holz", Vector3(0.85, 0.95, 0.1), Vector3(0.16, 0.06, 0.12), B.BRAUN)


# ---------- Natur ----------

func stamm(h: float, r: float, krumm: float, col: Color) -> Array:
	var pts: Array = []
	var rs: Array = []
	for i in 7:
		var k := i / 6.0
		pts.append(Vector3(sin(k * 2.6) * krumm, h * k - 0.15, cos(k * 2.0) * krumm - krumm))
		rs.append(r * (1.0 - 0.5 * k) + (r * 0.75 * pow(1.0 - k, 6.0)))
	b.tube("holz", pts, rs, col, 9)
	for i in 4:
		var a := TAU * i / 4 + 0.4
		b.tube("holz", [Vector3(0, 0.35, 0), Vector3(cos(a) * r * 1.5, 0.1, sin(a) * r * 1.5), Vector3(cos(a) * r * 2.6, -0.12, sin(a) * r * 2.6)], [r * 0.6, r * 0.45, r * 0.12], col, 6)
	return pts


func baum(h: float, r: float, kronen: Array, c1: Color, c2: Color, size := 1.0) -> void:
	var pts := stamm(h, r, 0.14, Color("8a6546"))
	var top: Vector3 = pts[6]
	for k in kronen:
		var c: Vector3 = k[0]
		b.tube("holz", [top - Vector3(0, h * 0.25, 0), top.lerp(c, 0.5), c], [r * 0.45, r * 0.32, r * 0.1], Color("8a6546"), 6)
		b.ball("matt", c, Vector3.ONE * k[1] * 0.72, c1.darkened(0.35), 8)
		b.leaves(c, Vector3(1, 0.85, 1) * k[1], int(46 * k[1] * k[1] / (size * size) + 14), 1.15 * size, c1, c2)


func baum_a() -> void:
	baum(2.4, 0.24, [[Vector3(0, 3.5, 0), 1.35], [Vector3(0.9, 2.9, 0.3), 0.9], [Vector3(-0.8, 3.0, -0.4), 0.95], [Vector3(0.1, 4.4, -0.1), 0.9]], Color("5f8f35"), Color("a8c552"))


func baum_b() -> void:
	baum(2.9, 0.22, [[Vector3(0, 3.9, 0), 1.2], [Vector3(0.6, 4.8, 0.2), 0.95], [Vector3(-0.6, 3.2, 0.5), 0.85]], Color("6c9a3a"), Color("c0cf5a"))


func eiche() -> void:
	baum(2.9, 0.42, [[Vector3(0, 4.4, 0), 1.8], [Vector3(1.6, 3.6, 0.5), 1.25], [Vector3(-1.5, 3.8, -0.4), 1.35], [Vector3(0.2, 3.7, -1.5), 1.2], [Vector3(-0.3, 5.6, 0.3), 1.2]], Color("4a7730"), Color("86a942"), 1.15)


func linde() -> void:
	baum(4.0, 0.75, [[Vector3(0, 6.6, 0), 2.6], [Vector3(2.8, 5.4, 0.8), 1.9], [Vector3(-2.7, 5.6, -0.6), 2.0], [Vector3(0.4, 5.3, -2.7), 1.9], [Vector3(-0.6, 5.2, 2.6), 1.8], [Vector3(0.3, 8.4, 0.2), 1.7]], Color("659636"), Color("bcd25a"), 1.4)
	for i in 60:
		var a := b.rng.randf() * TAU
		var r := b.rng.randf_range(1.5, 4.2)
		b.ball("matt", Vector3(cos(a) * r, b.rng.randf_range(3.7, 5.4), sin(a) * r), Vector3.ONE * 0.07, Color("fbeea6"), 5)
	# Rundbank
	b.lathe("planken", Vector3(0, 0.45, 0), [[1.35, -0.05], [1.95, -0.05], [1.95, 0.04], [1.35, 0.04]], B.HELL, 16)
	for i in 8:
		var a := TAU * i / 8
		b.box("stein", Vector3(cos(a) * 1.65, 0.2, sin(a) * 1.65), Vector3(0.3, 0.42, 0.3), B.STEIN, 0.03)


func tanne() -> void:
	b.cyl("holz", Vector3(0, -0.1, 0), 0.22, 0.1, 2.0, Color("7a5a40"), 8)
	for i in 5:
		var k := i / 4.0
		var r := lerpf(1.6, 0.45, k)
		var y := 1.0 + i * 0.95
		b.lathe("matt", Vector3(0, y, 0), [[r * 0.7, 0.1], [r * 0.2, 1.3]], Color("2f5a34"), 9)
		b.leaves(Vector3(0, y + 0.35, 0), Vector3(r, 0.45, r), int(20 * r + 8), 0.95, Color("35633a"), Color("6b9a4a"))
	b.leaves(Vector3(0, 5.9, 0), Vector3(0.18, 0.5, 0.18), 8, 0.6, Color("4d7d42"), Color("7ba653"))


func zypresse() -> void:
	b.cyl("holz", Vector3(0, -0.1, 0), 0.14, 0.1, 0.8, Color("7a5a40"), 7)
	b.ball("matt", Vector3(0, 2.8, 0), Vector3(0.5, 2.3, 0.5), Color("2f5638"), 10)
	b.leaves(Vector3(0, 2.8, 0), Vector3(0.68, 2.6, 0.68), 70, 0.62, Color("3b6b40"), Color("6d9850"))


func busch() -> void:
	b.ball("matt", Vector3(0, 0.35, 0), Vector3(0.55, 0.42, 0.5), Color("3f6a2c"), 8)
	b.leaves(Vector3(0, 0.4, 0), Vector3(0.8, 0.55, 0.75), 34, 0.72, Color("5c8d38"), Color("9dbd4e"))


func hecke() -> void:
	b.box("matt", Vector3(0, 0.45, 0), Vector3(2.6, 0.85, 0.5), Color("3f6a2c"), 0.1)
	b.leaves(Vector3(0, 0.5, 0), Vector3(1.45, 0.6, 0.45), 60, 0.62, Color("5c8d38"), Color("93b64c"))


func blumenkasten() -> void:
	blumen(Vector3(0, 0.15, 0), Vector3.BACK, 1.4)


func kuerbis() -> void:
	for i in 8:
		var a := TAU * i / 8
		b.ball("matt", Vector3(cos(a) * 0.14, 0.2, sin(a) * 0.14), Vector3(0.15, 0.2, 0.15), Color("dd8230"), 8)
	b.tube("matt", [Vector3(0, 0.36, 0), Vector3(0.02, 0.45, 0), Vector3(0.07, 0.5, 0)], 0.03, Color("6c7a3a"), 6)


func stumpf() -> void:
	b.lathe("holz", Vector3(0, -0.1, 0), [[0.5, 0], [0.33, 0.2], [0.3, 0.5]], Color("8a6546"), 11)
	b.lathe("matt", Vector3(0, 0.4, 0), [[0.3, 0], [0.22, 0.004], [0.21, 0.004], [0.12, 0.006], [0, 0.006]], Color("dcb27a"), 11)


func fels_(col: Color, s: float, seed_: int) -> void:
	var f := Form.new()
	var r := RandomNumberGenerator.new()
	r.seed = seed_
	f.ell(Vector3(0, 0.35, 0), Vector3(0.8, 0.6, 0.7))
	f.ell(Vector3(0.45, 0.2, 0.25), Vector3(0.45, 0.4, 0.45), 0, 0.08)
	f.ell(Vector3(-0.5, 0.2, -0.1), Vector3(0.4, 0.35, 0.5), 0, 0.08)
	for i in 9:
		var n := Vector3(r.randf_range(-1, 1), r.randf_range(0.0, 1), r.randf_range(-1, 1)).normalized()
		f.cut(Vector3(0, 0.3, 0) + n * r.randf_range(0.48, 0.66), n, 0.05)
	f.cut(Vector3(0, -0.1, 0), Vector3.DOWN)
	b.add("matt", f.mesh(Vector3(-1.1, -0.2, -1), Vector3(1.1, 1.1, 1), 0.075), Transform3D(Basis.IDENTITY.scaled(Vector3.ONE * s), Vector3.ZERO), col)


func fels() -> void:
	fels_(Color("8f8a88"), 1.0, 3)


func erzfels() -> void:
	fels_(Color("7d756f"), 1.25, 8)
	for i in 13:
		var a := i * 2.4
		var d := Vector3(cos(a), 0.25 + 0.5 * absf(sin(i * 1.7)), sin(a)).normalized()
		var p := Vector3(0, 0.42, 0) + d * Vector3(0.85, 0.62, 0.78)
		b.box("metall", p, Vector3(0.2, 0.15, 0.17), Color("e08f55").lerp(Color("c96f42"), b.rng.randf()), 0.05, Basis.from_euler(Vector3(i, i * 2.0, i * 0.7)))


func weizen() -> void:
	for i in 110:
		var p := Vector3(b.rng.randf_range(-1.15, 1.15), 0, b.rng.randf_range(-1.15, 1.15))
		var l := b.rng.randf_range(0.75, 1.0)
		var lean := Vector3(b.rng.randf_range(-0.15, 0.15), l, b.rng.randf_range(-0.15, 0.15))
		b.tube("matt", [p, p + lean], 0.012, Color("cfa64a"), 3)
		b.ball("matt", p + lean, Vector3(0.048, 0.15, 0.048), Color("f3cd62").darkened(b.rng.randf() * 0.15), 5)


func pilz() -> void:
	for k in [[Vector3.ZERO, 1.0], [Vector3(0.25, 0, 0.12), 0.7], [Vector3(-0.16, 0, 0.22), 0.55]]:
		var s: float = k[1]
		b.lathe("matt", k[0], [[0.07 * s, -0.03], [0.05 * s, 0.1 * s], [0.055 * s, 0.22 * s]], Color("f3e6cd"), 9)
		b.lathe("matt", k[0] + Vector3(0, 0.2 * s, 0), [[0, 0.0], [0.17 * s, 0.0], [0.19 * s, 0.03 * s], [0.13 * s, 0.12 * s], [0.06 * s, 0.155 * s], [0, 0.16 * s]], Color("b9673a"), 12)


func truhe() -> void:
	b.box("planken", Vector3(0, 0.25, 0), Vector3(0.9, 0.5, 0.55), B.BRAUN, 0.02)
	b.lathe("planken", Vector3(-0.45, 0.5, 0), [[0.275, 0], [0.275, 0.9]], B.BRAUN, 16, Basis(Vector3.FORWARD, PI / 2))
	for x in [-0.4, 0.0, 0.4]:
		b.lathe("metall", Vector3(x - 0.035, 0.5, 0), [[0.0, 0], [0.295, 0], [0.295, 0.07], [0, 0.07]], B.GOLD, 16, Basis(Vector3.FORWARD, PI / 2))
		b.box("metall", Vector3(x, 0.25, 0), Vector3(0.07, 0.52, 0.59), B.GOLD, 0.01)
	b.box("metall", Vector3(0, 0.47, 0.3), Vector3(0.16, 0.18, 0.05), B.GOLD, 0.02)


func schild_dorf() -> void:
	b.beam(Vector3.ZERO, Vector3(0, 2.2, 0), 0.16, 0.16, Vector3.BACK)
	b.box("planken", Vector3(0, 1.75, 0.1), Vector3(2.0, 0.6, 0.08), B.HELL, 0.02)


func grabhaufen() -> void:
	b.ball("erde", Vector3(0, 0, 0), Vector3(0.75, 0.22, 0.7), Color.WHITE, 12)
	for s in [-1.0, 1.0]:
		b.beam(Vector3(-0.3, 0.2, s * 0.3), Vector3(0.3, 0.24, -s * 0.3), 0.1, 0.04, Vector3.UP, Color("b0402f"), "matt")


# ---------- Waren für die Stände (auf der Theke, y = 0.97) ----------

func ware_kaese() -> void:
	for k in [[-1.0, 0.22, 0.3], [-0.45, 0.17, 0.4], [-0.95, 0.15, 0.62]]:
		b.cyl("matt", Vector3(k[0], 0.97, k[2]), k[1], k[1], 0.16, Color("f0c24e"), 16)
	b.cyl("matt", Vector3(-1.0, 1.13, 0.3), 0.17, 0.17, 0.14, Color("e8b13f"), 16)
	for i in 3:
		b.ball("matt", Vector3(0.15 + i * 0.26, 1.04, 0.35), Vector3(0.12, 0.08, 0.2), Color("c98a44"), 10)
	for i in 9:
		b.ball("matt", Vector3(0.95 + (i % 3) * 0.13, 1.02 + (i / 5) * 0.08, 0.2 + (i / 3) * 0.14), Vector3.ONE * 0.065, Color("cf3f34"), 8)
	for i in 4:
		for j in 4:
			b.ball("matt", Vector3(-1.3 + i * 0.16, 1.95 - j * 0.09, 0.85), Vector3(0.05, 0.05, 0.05), Color("f5ead8"), 6)


func ware_metall() -> void:
	for i in 4:
		var x := -1.1 + i * 0.33
		b.tube("metall", [Vector3(x - 0.09, 1.0, 0.2), Vector3(x - 0.1, 1.0, 0.36), Vector3(x, 1.0, 0.45), Vector3(x + 0.1, 1.0, 0.36), Vector3(x + 0.09, 1.0, 0.2)], 0.025, B.EISEN, 6)
	b.box("metall", Vector3(0.65, 1.0, 0.3), Vector3(1.1, 0.02, 0.08), Color("cfd4da"), 0.008)
	b.box("metall", Vector3(0.1, 1.0, 0.3), Vector3(0.05, 0.04, 0.3), B.GOLD, 0.01)
	b.cyl("holz", Vector3(0.08, 1.0, 0.3), 0.025, 0.025, 0.2, B.DUNKEL, 8, Basis(Vector3.BACK, PI / 2))
	for x in [-0.5, 0.9]:
		b.lathe("metall", Vector3(x, 0.97, 0.6), [[0, 0], [0.12, 0], [0.16, 0.14], [0.13, 0.14], [0, 0.03]], Color("c07a4c"), 12)


func ware_holz() -> void:
	for i in 6:
		b.cyl("holz", Vector3(-1.25, 1.05 + (i / 4) * 0.13, 0.15 + (i % 4) * 0.15 + (i / 4) * 0.07), 0.07, 0.07, 0.8, B.BRAUN, 8, Basis(Vector3.FORWARD, PI / 2))
	for k in 3:
		var old := b.at(Vector3(0.1 + k * 0.45, 0.97, 0.35), 0.6, 0.3)
		ente_holz()
		b.t = old


func ente_holz() -> void:
	b.ball("holz", Vector3(0, 0.3, 0), Vector3(0.42, 0.26, 0.26), B.HELL, 12)
	b.ball("holz", Vector3(0.34, 0.72, 0), Vector3(0.19, 0.18, 0.17), B.HELL, 10)
	b.cyl("holz", Vector3(0.24, 0.35, 0), 0.17, 0.12, 0.3, B.HELL, 9)
	b.ball("matt", Vector3(0.54, 0.69, 0), Vector3(0.13, 0.035, 0.08), Color("e08a2e"), 8)
	for s in [-1.0, 1.0]:
		b.ball("matt", Vector3(0.42, 0.78, s * 0.14), Vector3.ONE * 0.03, Color("2b2018"), 6)


func ware_kraeuter() -> void:
	for i in 5:
		var c: Color = [Color("a14ac0"), Color("3fa08a"), Color("d8653a"), Color("4a7ad0"), Color("c9b23a")][i]
		var p := Vector3(-1.1 + i * 0.32, 0.97, 0.3 + (i % 2) * 0.2)
		b.lathe("metall", p, [[0, 0], [0.09, 0], [0.11, 0.1], [0.035, 0.17], [0.035, 0.24], [0.05, 0.25], [0, 0.25]], c, 12)
	for i in 5:
		b.leaves(Vector3(-1.2 + i * 0.6, 1.85, 0.85), Vector3(0.1, 0.18, 0.1), 7, 0.3, Color("55803a"), Color("9db85a"))
	b.ball("matt", Vector3(0.95, 1.08, 0.35), Vector3(0.13, 0.14, 0.13), Color("efe6d2"), 10)
	for s in [-1.0, 1.0]:
		b.ball("matt", Vector3(0.95 + s * 0.05, 1.1, 0.46), Vector3(0.035, 0.04, 0.03), Color("33291f"), 6)


# ---------- Nachträge aus den Referenzbildern ----------

## Gerüst eines Fachwerkhauses (Gemeinschaftsbau)
func rohbau() -> void:
	fundament()
	var hell := Color("e0b377")
	for x in [-2.8, 0.0, 2.8]:
		for z in [-2.3, 2.3]:
			b.beam(Vector3(x, 0.6, z), Vector3(x, 3.0, z), 0.24, 0.24, Vector3.BACK, hell)
			for s in [-1.0, 1.0]:
				if absf(x + s * 0.8) < 2.9:
					b.beam(Vector3(x, 2.1, z), Vector3(x + s * 0.8, 2.95, z), 0.15, 0.15, Vector3.BACK, hell)
		b.beam(Vector3(x, 3.05, -2.5), Vector3(x, 3.05, 2.5), 0.2, 0.2, Vector3.RIGHT, hell)
	for z in [-2.3, 2.3]:
		b.beam(Vector3(-3.1, 3.05, z), Vector3(3.1, 3.05, z), 0.24, 0.24, Vector3.BACK, hell)
		b.beam(Vector3(-2.8, 1.3, z), Vector3(0.0 if z > 0 else 2.8, 1.3, z), 0.16, 0.16, Vector3.BACK, hell)
	for i in 6:
		var x := -3.0 + i * 1.2
		for s in [-1.0, 1.0]:
			b.beam(Vector3(x, 3.0, s * 2.75), Vector3(x, 5.4, 0), 0.17, 0.15, Vector3(1, 0, 0), hell)
	b.beam(Vector3(-3.3, 5.4, 0), Vector3(3.3, 5.4, 0), 0.2, 0.2, Vector3.BACK, hell)
	for s in [-1.0, 1.0]:
		b.beam(Vector3(3.2, 0, s * 0.25 + 1.4), Vector3(2.9, 3.4, s * 0.25 + 1.4), 0.08, 0.08, Vector3.RIGHT, B.HELL)
	for i in 8:
		b.beam(Vector3(3.17 - i * 0.035, 0.35 + i * 0.4, 1.15), Vector3(3.17 - i * 0.035, 0.35 + i * 0.4, 1.65), 0.06, 0.06, Vector3.RIGHT, B.HELL)


func fundament() -> void:
	for s in [-1.0, 1.0]:
		b.box("stein", Vector3(0, 0.3, s * 2.3), Vector3(6.2, 0.6, 0.5), B.STEIN, 0.05)
		b.box("stein", Vector3(s * 2.85, 0.3, 0), Vector3(0.5, 0.6, 4.2), B.STEIN, 0.05)
	b.box("planken", Vector3(0, 0.1, 0), Vector3(5.4, 0.1, 4.2), B.HELL)


func zelt() -> void:
	var c := Color("d99a35")
	for s in [-1.0, 1.0]:
		var n := Vector3(s * 1.9, 1.4, 0).normalized()
		for seite in [1.0, -1.0]:
			b.quad("matt", Vector3(0, 1.95, 1.5), Vector3(0, 1.95, -1.5), Vector3(s * 1.4, 0.05, -1.5), Vector3(s * 1.4, 0.05, 1.5), n * seite, c.darkened(0.0 if seite > 0 else 0.35))
		b.beam(Vector3(s * 0.12, 2.15, 1.5), Vector3(-s * 1.45, 0, 1.55), 0.08, 0.08, Vector3.BACK, B.BRAUN)
		b.beam(Vector3(s * 0.12, 2.15, -1.5), Vector3(-s * 1.45, 0, -1.55), 0.08, 0.08, Vector3.BACK, B.BRAUN)
		b.box("stroh", Vector3(s * 0.1, 0.06, -0.3), Vector3(0.8, 0.1, 1.9), Color("e6cf9a"), 0.04)
	b.tri("matt", Vector3(-1.4, 0.05, -1.48), Vector3(1.4, 0.05, -1.48), Vector3(0, 1.95, -1.48), Vector3.BACK, Vector3.BACK, Vector3.BACK, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, c.darkened(0.4))
	b.tri("matt", Vector3(-1.4, 0.05, -1.5), Vector3(1.4, 0.05, -1.5), Vector3(0, 1.95, -1.5), Vector3.FORWARD, Vector3.FORWARD, Vector3.FORWARD, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, c)
	b.beam(Vector3(0, 2.0, -1.7), Vector3(0, 2.0, 1.7), 0.09, 0.09, Vector3.UP, B.BRAUN)


func lagerfeuer() -> void:
	for i in 9:
		var a := TAU * i / 9
		b.box("matt", Vector3(cos(a) * 0.55, 0.1, sin(a) * 0.55), Vector3(0.3, 0.26, 0.24), Color("9a948c").darkened(b.rng.randf() * 0.2), 0.06, Basis(Vector3.UP, -a))
	for i in 5:
		var a := TAU * i / 5
		b.beam(Vector3(cos(a) * 0.4, 0.05, sin(a) * 0.4), Vector3(0, 0.35, 0), 0.1, 0.1, Vector3.UP, B.DUNKEL)
		b.ball("leuchten", Vector3(cos(a) * 0.13, 0.28, sin(a) * 0.13), Vector3(0.1, 0.24, 0.1), Color("ff8a2a"), 7)
	b.ball("leuchten", Vector3(0, 0.36, 0), Vector3(0.1, 0.3, 0.1), Color("ffd257"), 7)
	for s in [-1.0, 1.0]:
		for z in [-0.3, 0.3]:
			b.beam(Vector3(s * 0.85, 0, z), Vector3(s * 0.78, 1.5, 0), 0.07, 0.07, Vector3.BACK, B.BRAUN)
	b.beam(Vector3(-1.0, 1.42, 0), Vector3(1.0, 1.42, 0), 0.07, 0.07, Vector3.BACK, B.BRAUN)
	b.tube("matt", [Vector3(0, 1.4, 0), Vector3(0, 1.02, 0)], 0.015, Color("3b3a3c"), 5)
	b.lathe("metall", Vector3(0, 0.68, 0), [[0, 0], [0.2, 0.03], [0.27, 0.18], [0.23, 0.33], [0.27, 0.37], [0.21, 0.36], [0.19, 0.3], [0, 0.3]], Color("484a50"), 14)
	b.lathe("matt", Vector3(0, 0.99, 0), [[0.2, 0], [0, 0.01]], Color("b9702f"), 14)


func wegweiser() -> void:
	b.beam(Vector3.ZERO, Vector3(0, 2.1, 0), 0.2, 0.2, Vector3.BACK)
	b.lathe("holz", Vector3(0, 2.1, 0), [[0.17, 0], [0, 0.16]], B.DUNKEL, 4, Basis(Vector3.UP, PI / 4))
	b.box("planken", Vector3(0.4, 1.65, 0.12), Vector3(1.3, 0.42, 0.07), B.HELL, 0.02)
	b.box("planken", Vector3(1.05, 1.65, 0.12), Vector3(0.3, 0.3, 0.068), B.HELL, 0.02, Basis(Vector3.BACK, PI / 4))
	var old := b.t
	b.t = b.t * Transform3D(Basis.IDENTITY.scaled(Vector3(1, 1, 0.12)), Vector3(0.45, 1.5, 0.17))
	ente(0.27)
	b.t = old


func farn() -> void:
	for i in 8:
		var a := TAU * i / 8 + 0.2
		var d := Vector3(cos(a), 0, sin(a))
		var q := d.cross(Vector3.UP)
		var p := Vector3.ZERO
		for j in 7:
			var k := (j + 1) / 7.0
			var p2 := d * k * 0.75 + Vector3(0, sin(k * 2.3) * 0.5, 0)
			var br := 0.2 * sin((k * 0.8 + 0.2) * PI)
			var n := (p2 - p).cross(q).normalized()
			if n.y < 0:
				n = -n
			for s in [-1.0, 1.0]:
				for seite in [1.0, -1.0]:
					b.tri("matt", p, p2, p2 + q * s * br + Vector3(0, -0.04, 0) - d * 0.02, n * seite, n * seite, n * seite, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, Color("4f8a35").lerp(Color("8fb64a"), k))
			p = p2


func trittstein() -> void:
	b.lathe("matt", Vector3(0, -0.05, 0), [[0.6, 0], [0.56, 0.09], [0.5, 0.11], [0, 0.115]], Color("aca092"), 7, Basis(Vector3.UP, 0.4).scaled(Vector3(1.15, 1, 0.8)))


func kohl() -> void:
	b.ball("matt", Vector3(0, 0.16, 0), Vector3(0.17, 0.16, 0.17), Color("a9cf68"), 10)
	for i in 9:
		var a := i * 2.4
		var r := 0.13 + 0.012 * i
		b.ball("matt", Vector3(cos(a) * r, 0.1 + 0.004 * i, sin(a) * r), Vector3(0.14, 0.13, 0.05), Color("7db04c").lerp(Color("4f8a3a"), i / 9.0), 8, )


func stockrose() -> void:
	for k in 3:
		var p := Vector3(-0.25 + k * 0.25, 0, (k % 2) * 0.2)
		var h := 1.2 + 0.25 * (k % 2)
		b.tube("matt", [p, p + Vector3(0.03, h, 0)], 0.02, Color("5c8a3c"), 5)
		for i in 7:
			var a := i * 2.4
			b.ball("matt", p + Vector3(cos(a) * 0.08, h * 0.4 + i * h * 0.09, sin(a) * 0.08), Vector3.ONE * (0.1 - i * 0.008), [Color("ec7fa0"), Color("f4a6bb"), Color("e05f86")][(i + k) % 3], 7)
		b.leaves(p + Vector3(0, 0.25, 0), Vector3(0.16, 0.18, 0.16), 6, 0.38, Color("4c8035"), Color("86ad4c"))


func waescheleine() -> void:
	for s in [-1.0, 1.0]:
		b.beam(Vector3(s * 1.9, 0, 0), Vector3(s * 1.9, 2.1, 0), 0.12, 0.12, Vector3.BACK, B.BRAUN)
	b.tube("matt", [Vector3(-1.9, 2.0, 0), Vector3(-0.9, 1.86, 0), Vector3(0, 1.82, 0), Vector3(0.9, 1.86, 0), Vector3(1.9, 2.0, 0)], 0.012, Color("d9c39a"), 4)
	for i in 4:
		var c: Color = [Color("e0a53c"), Color("f1e6cd"), Color("3f8087"), Color("e0a53c")][i]
		b.box("matt", Vector3(-1.2 + i * 0.8, 1.52, 0), Vector3(0.55, 0.68, 0.03), c, 0.01)
		b.box("matt", Vector3(-1.2 + i * 0.8, 1.74, 0), Vector3(0.76, 0.2, 0.028), c, 0.01)


func holzstapel() -> void:
	for r in 3:
		for i in 4 - r:
			var p := Vector3(-0.8, 0.17 + r * 0.28, -0.5 + i * 0.33 + r * 0.165)
			b.cyl("holz", p, 0.165, 0.165, 1.6, Color("946a46"), 9, Basis(Vector3.FORWARD, PI / 2))
			b.cyl("matt", p + Vector3(-0.004, 0, 0), 0.14, 0.14, 1.608, Color("e0b57c"), 9, Basis(Vector3.FORWARD, PI / 2))


func findling() -> void:
	fels_(Color("938e8c"), 2.0, 21)


func ente_gold() -> void:
	b.t = Transform3D(Basis(Vector3.UP, PI / 2), Vector3.ZERO)
	ente(0.62)


## Tiere schauen nach −z wie die Figuren
func schwein() -> void:
	var f := Form.new()
	f.ell(Vector3(0, 0.46, 0.02), Vector3(0.25, 0.24, 0.42))
	f.ell(Vector3(0, 0.52, -0.42), Vector3(0.18, 0.18, 0.19), 0, 0.08)
	f.cone(Vector3(0, 0.48, -0.55), Vector3(0, 0.47, -0.66), 0.085, 0.08, 0, 0.03)
	for s in [-1.0, 1.0]:
		f.cone(Vector3(0.1 * s, 0.66, -0.42), Vector3(0.16 * s, 0.69, -0.53), 0.055, 0.02, 0, 0.02)
	for i in 8:
		var a := i * 0.9
		var a2 := (i + 1) * 0.9
		f.cone(Vector3(cos(a) * 0.04, 0.56 + sin(a) * 0.04, 0.42 + i * 0.013), Vector3(cos(a2) * 0.04, 0.56 + sin(a2) * 0.04, 0.433 + i * 0.013), 0.015, 0.015, 0, 0.01)
	b.add("matt", f.mesh(Vector3(-0.35, 0.15, -0.8), Vector3(0.35, 0.85, 0.6), 0.032), Transform3D.IDENTITY, Color("f0a39a"))
	for s in [-1.0, 1.0]:
		b.ball("matt", Vector3(0.085 * s, 0.57, -0.575), Vector3.ONE * 0.026, Color("2a1c18"), 7)
		b.ball("matt", Vector3(0.03 * s, 0.475, -0.735), Vector3(0.014, 0.02, 0.01), Color("a85a56"), 6)


func schwein_bein() -> void:
	b.cyl("matt", Vector3(0, -0.3, 0), 0.055, 0.085, 0.3, Color("ea9890"), 9)
	b.cyl("matt", Vector3(0, -0.32, 0), 0.06, 0.058, 0.08, Color("8a5a52"), 9)


func huhn() -> void:
	var f := Form.new()
	f.ell(Vector3(0, 0.25, 0.02), Vector3(0.12, 0.12, 0.17), 0, 0.03, Vector3(0.3, 0, 0))
	f.cone(Vector3(0, 0.3, -0.1), Vector3(0, 0.43, -0.13), 0.07, 0.052, 0, 0.05)
	f.cone(Vector3(0, 0.32, 0.12), Vector3(0, 0.42, 0.22), 0.07, 0.025, 0, 0.05)
	b.add("matt", f.mesh(Vector3(-0.2, 0.05, -0.3), Vector3(0.2, 0.56, 0.32), 0.026), Transform3D.IDENTITY, Color("f8f1e4"))
	for i in 3:
		b.ball("matt", Vector3(0, 0.5, -0.17 + i * 0.035), Vector3(0.013, 0.03, 0.022), Color("cf3a30"), 6)
	b.ball("matt", Vector3(0, 0.38, -0.185), Vector3(0.012, 0.025, 0.015), Color("cf3a30"), 6)
	b.lathe("matt", Vector3(0, 0.43, -0.175), [[0.018, 0], [0, 0.05]], Color("eaa53a"), 7, Basis(Vector3.RIGHT, -PI / 2))
	for s in [-1.0, 1.0]:
		b.ball("matt", Vector3(0.045 * s, 0.45, -0.15), Vector3.ONE * 0.011, Color("201814"), 6)
		b.cyl("matt", Vector3(0.045 * s, 0, 0.01), 0.009, 0.009, 0.16, Color("eaa53a"), 5)
		b.box("matt", Vector3(0.045 * s, 0.01, -0.02), Vector3(0.05, 0.012, 0.08), Color("eaa53a"), 0.004)


func banner() -> void:
	b.beam(Vector3(-0.55, 0, 0.05), Vector3(0.55, 0, 0.05), 0.07, 0.07, Vector3.BACK)
	b.box("matt", Vector3(0, -0.8, 0.03), Vector3(0.9, 1.55, 0.02), B.GOLD, 0.0)
	b.box("matt", Vector3(0, -0.79, 0.045), Vector3(0.78, 1.47, 0.02), Color("2b6278"), 0.0)
	var old := b.t
	b.t = b.t * Transform3D(Basis.IDENTITY.scaled(Vector3(1, 1, 0.12)), Vector3(0, -1.2, 0.07))
	ente(0.55)
	b.t = old


# ---------- Gegenstände: Griff bei 0, zeigt nach +y ----------

func _stiel(l: float, r := 0.018) -> void:
	b.cyl("holz", Vector3(0, -0.12, 0), r, r, l, B.BRAUN, 8)


func i_axt() -> void:
	_stiel(0.72)
	b.box("metall", Vector3(0, 0.53, 0), Vector3(0.045, 0.1, 0.09), Color("70757d"), 0.01)
	b.box("metall", Vector3(0, 0.53, -0.09), Vector3(0.026, 0.15, 0.1), Color("9aa1aa"), 0.01)
	b.box("metall", Vector3(0, 0.53, -0.15), Vector3(0.012, 0.21, 0.05), Color("d3d8de"), 0.005)


func i_angel() -> void:
	b.tube("holz", [Vector3(0, -0.2, 0), Vector3(0, 0.6, 0), Vector3(0, 1.3, -0.05), Vector3(0, 1.75, -0.2)], [0.018, 0.015, 0.011, 0.006], B.HELL, 7)
	b.cyl("matt", Vector3(0, -0.2, 0), 0.022, 0.022, 0.18, Color("6a4128"), 8)
	b.tube("matt", [Vector3(0, 1.75, -0.2), Vector3(0, 1.3, -0.75), Vector3(0, 0.75, -0.8)], 0.003, Color("f2ead8"), 3)
	b.ball("matt", Vector3(0, 0.75, -0.8), Vector3(0.03, 0.04, 0.03), Color("d23c30"), 8)
	b.cyl("metall", Vector3(-0.03, 0.08, -0.03), 0.04, 0.04, 0.05, Color("8a8f98"), 10, Basis(Vector3.FORWARD, PI / 2))


func i_hacke() -> void:
	_stiel(0.8)
	b.box("metall", Vector3(0, 0.63, 0), Vector3(0.05, 0.07, 0.08), Color("5f646c"), 0.01)
	for s in [-1.0, 1.0]:
		b.tube("metall", [Vector3(0, 0.65, 0), Vector3(0, 0.65, s * 0.16), Vector3(0, 0.6, s * 0.3)], [0.03, 0.025, 0.006], Color("a4abb4"), 6)


func i_hammer() -> void:
	_stiel(0.5, 0.02)
	b.box("metall", Vector3(0, 0.37, 0), Vector3(0.1, 0.1, 0.22), Color("8d949d"), 0.02)


func _scheit(p: Vector3, l: float, c: Color) -> void:
	b.cyl("holz", p - Vector3(l * 0.5, 0, 0), 0.07, 0.07, l, c, 10, Basis(Vector3.FORWARD, PI / 2))
	b.cyl("matt", p - Vector3(l * 0.5 + 0.002, 0, 0), 0.058, 0.058, l + 0.004, Color("e6bd84"), 10, Basis(Vector3.FORWARD, PI / 2))


func i_holz() -> void:
	for p in [Vector3(0, 0.07, -0.08), Vector3(0, 0.07, 0.08), Vector3(0, 0.2, 0)]:
		_scheit(p, 0.45, Color("a3764d"))


func i_eiche() -> void:
	for p in [Vector3(0, 0.07, -0.08), Vector3(0, 0.07, 0.08), Vector3(0, 0.2, 0)]:
		_scheit(p, 0.45, Color("5f4030"))
	b.leaves(Vector3(0.12, 0.3, 0.05), Vector3(0.06, 0.03, 0.06), 4, 0.2, Color("5c8d38"), Color("9dbd4e"))


func _fisch(l: float, c: Color, bauch: Color) -> void:
	b.ball("matt", Vector3(0, 0.12, 0), Vector3(0.24 * l, 0.085, 0.045), c, 14)
	b.ball("matt", Vector3(0.01, 0.095, 0), Vector3(0.21 * l, 0.065, 0.047), bauch, 14)
	for s in [-1.0, 1.0]:
		b.box("matt", Vector3(-0.27 * l, 0.12 + s * 0.045, 0), Vector3(0.12, 0.05, 0.014), c.darkened(0.15), 0.005, Basis(Vector3.BACK, -s * 0.7))
		b.ball("matt", Vector3(0.16 * l, 0.14, s * 0.033), Vector3.ONE * 0.016, Color("1d1a18"), 7)
	b.box("matt", Vector3(-0.02, 0.21, 0), Vector3(0.12, 0.05, 0.012), c.darkened(0.15), 0.005, Basis(Vector3.BACK, -0.3))


func _teller() -> void:
	b.lathe("holz", Vector3.ZERO, [[0, 0], [0.18, 0], [0.31, 0.045], [0.29, 0.05], [0.17, 0.02], [0, 0.02]], B.BRAUN, 18)


func i_forelle() -> void: _fisch(1.0, Color("6f93a8"), Color("dfe6e2"))
func i_hecht() -> void: _fisch(1.35, Color("6a8550"), Color("e2dfb4"))


func _gebraten(l: float, c: Color) -> void:
	_teller()
	var old := b.t
	b.t = b.t * Transform3D(Basis(Vector3.RIGHT, -1.0), Vector3(0, 0.02, 0.08))
	_fisch(l, c, c.lightened(0.15))
	b.t = old
	b.leaves(Vector3(0, 0.06, 0.14), Vector3(0.2, 0.01, 0.04), 7, 0.14, Color("5c8d38"), Color("9dbd4e"))


func i_bratfisch() -> void: _gebraten(0.95, Color("c9762f"))
func i_brathecht() -> void: _gebraten(1.15, Color("a9642a"))


func i_verkohlt() -> void:
	_teller()
	b.ball("matt", Vector3(0, 0.08, 0), Vector3(0.2, 0.06, 0.07), Color("26201e"), 10)
	for s in [-1.0, 1.0]:
		b.box("matt", Vector3(-0.2, 0.09, s * 0.03), Vector3(0.1, 0.04, 0.03), Color("1d1917"), 0.01, Basis(Vector3.UP, s * 0.6))


func i_erz() -> void:
	fels_(Color("85796f"), 0.25, 5)
	for i in 8:
		var a := i * 2.4
		b.box("metall", Vector3(cos(a) * 0.16, 0.1 + 0.06 * sin(i * 1.7), sin(a) * 0.15), Vector3(0.07, 0.06, 0.07), Color("d98550"), 0.02, Basis.from_euler(Vector3(i, i * 2.0, 0)))


func i_stein() -> void:
	fels_(Color("aaa49b"), 0.26, 12)


func i_eisen() -> void:
	for p in [[Vector3(0, 0.05, -0.09), 0.0], [Vector3(0, 0.05, 0.09), 0.0], [Vector3(0, 0.15, 0), 0.4]]:
		b.box("metall", p[0], Vector3(0.36, 0.09, 0.14), Color("aeb6c0"), 0.025, Basis(Vector3.UP, p[1]))


func i_hufeisen() -> void:
	var pts: Array = []
	for i in 13:
		var a := lerpf(-0.7, PI + 0.7, i / 12.0)
		pts.append(Vector3(cos(a) * 0.17, 0.2 + sin(a) * 0.18, 0))
	b.tube("metall", pts, 0.035, Color("9aa1ab"), 8)


func i_schwert() -> void:
	b.box("metall", Vector3(0, 0.5, 0), Vector3(0.02, 0.8, 0.075), Color("d5dae1"), 0.008)
	b.box("metall", Vector3(0, 0.91, 0), Vector3(0.018, 0.053, 0.053), Color("d5dae1"), 0.006, Basis(Vector3.RIGHT, PI / 4))
	b.box("metall", Vector3(0, 0.09, 0), Vector3(0.045, 0.04, 0.26), B.GOLD, 0.012)
	b.cyl("matt", Vector3(0, -0.1, 0), 0.02, 0.02, 0.18, Color("6a3a26"), 8)
	b.ball("metall", Vector3(0, -0.12, 0), Vector3.ONE * 0.034, B.GOLD, 8)


func i_weizen() -> void:
	for i in 12:
		var a := i * 2.4
		var e := Vector3(cos(a) * 0.1 * sqrt(i / 12.0), 0.42, sin(a) * 0.1 * sqrt(i / 12.0))
		b.tube("matt", [Vector3(0, 0, 0) - e * Vector3(0.6, 0, 0.6), e], 0.006, Color("cfa64a"), 3)
		b.ball("matt", e + Vector3(0, 0.07, 0), Vector3(0.022, 0.08, 0.022), Color("f0c95f"), 5)
	b.lathe("matt", Vector3(0, 0.17, 0), [[0.045, -0.025], [0.055, 0], [0.045, 0.025]], Color("a8392f"), 8)


func i_brot() -> void:
	b.ball("matt", Vector3(0, 0.1, 0), Vector3(0.24, 0.12, 0.14), Color("c88238"), 14)
	for i in 3:
		b.ball("matt", Vector3(-0.1 + i * 0.1, 0.2, 0), Vector3(0.018, 0.02, 0.08), Color("f3d79c"), 8)


func i_pilz() -> void:
	var old := b.t
	b.t = b.t.scaled_local(Vector3.ONE * 1.2)
	pilz()
	b.t = old


func i_eintopf() -> void:
	b.lathe("holz", Vector3.ZERO, [[0, 0], [0.12, 0], [0.23, 0.13], [0.21, 0.14], [0.19, 0.11], [0, 0.11]], B.BRAUN, 16)
	b.lathe("matt", Vector3(0, 0.12, 0), [[0.2, 0], [0, 0.012]], Color("c27a34"), 16)
	for i in 7:
		var a := i * 2.4
		b.ball("matt", Vector3(cos(a) * 0.11, 0.135, sin(a) * 0.11), Vector3(0.035, 0.022, 0.03), [Color("e8883a"), Color("f1e3c4"), Color("7fa84a")][i % 3], 7)


func i_salat() -> void: kohl()


func i_tomate() -> void:
	b.ball("matt", Vector3(0, 0.12, 0), Vector3(0.14, 0.12, 0.14), Color("d63b2d"), 14)
	for i in 5:
		var a := TAU * i / 5
		b.box("matt", Vector3(cos(a) * 0.04, 0.24, sin(a) * 0.04), Vector3(0.08, 0.012, 0.025), Color("5a8a3a"), 0.003, Basis(Vector3.UP, -a))


func i_bier() -> void:
	b.t = Transform3D(Basis.IDENTITY.scaled(Vector3.ONE * 1.3), Vector3.ZERO)
	krug(Vector3.ZERO)


func i_kaese() -> void:
	var c := Color("f0bf42")
	var p := [Vector3(-0.2, 0, 0.14), Vector3(0.2, 0, 0.1), Vector3(-0.12, 0, -0.16)]
	var up := Vector3(0, 0.17, 0)
	b.tri("matt", p[0] + up, p[1] + up, p[2] + up, Vector3.UP, Vector3.UP, Vector3.UP, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, c.lightened(0.15))
	for i in 3:
		var u: Vector3 = p[i]
		var v: Vector3 = p[(i + 1) % 3]
		var n := (v - u).cross(Vector3.UP).normalized()
		if n.dot(u) < 0:
			n = -n
		b.quad("matt", u + up, v + up, v, u, n, c)
	for q in [Vector3(-0.08, 0.1, 0.127), Vector3(0.05, 0.06, 0.112), Vector3(0.0, 0.17, 0.02), Vector3(-0.1, 0.17, 0.03)]:
		b.ball("matt", q, Vector3.ONE * 0.026, c.darkened(0.25), 8)


func i_holzente() -> void:
	b.t = Transform3D(Basis.IDENTITY.scaled(Vector3.ONE * 0.4), Vector3.ZERO)
	ente_holz()


func i_brett() -> void:
	for i in 3:
		b.box("planken", Vector3(0, 0.03 + i * 0.055, (i % 2) * 0.03), Vector3(0.56, 0.045, 0.2), Color("dcae74"), 0.008, Basis(Vector3.UP, i * 0.12))


func i_muenze() -> void:
	for p in [[Vector3(0, 0, 0), 3], [Vector3(0.17, 0, 0.05), 5], [Vector3(0.05, 0, 0.17), 2]]:
		for i in p[1]:
			b.cyl("metall", p[0] + Vector3(sin(i) * 0.008, i * 0.026, 0), 0.08, 0.08, 0.023, B.GOLD, 16)


func i_zettel() -> void:
	b.box("matt", Vector3(0, 0.2, 0), Vector3(0.32, 0.4, 0.012), Color("f7edd2"), 0.0)
	for i in 5:
		b.box("matt", Vector3(0, 0.31 - i * 0.05, 0.009), Vector3(0.22 - (i % 2) * 0.05, 0.012, 0.004), Color("6b5038"), 0.0)
	b.ball("metall", Vector3(0, 0.37, 0.01), Vector3.ONE * 0.02, Color("c4392f"), 8)


func i_beutel() -> void:
	b.t = Transform3D(Basis.IDENTITY.scaled(Vector3.ONE * 0.42), Vector3.ZERO)
	sack()
