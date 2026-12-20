class_name Welt
extends RefCounted
## Die Welt als Daten: Höhe, Boden, Wege, Hindernisse und Wegsuche. Server und Spieler benutzen dasselbe.
## Alles, was herumsteht, kommt aus dorf/dorf.tscn (im Editor verschiebbar); Metadaten an den Knoten:
##   block = Vector2(Breite, Tiefe) oder Zahl (Radius): hier kommt man nicht durch
##   art   = womit man etwas tun kann (siehe Daten.ARTEN), dazu je nach Art name, preis …

const HALB := 76                    # begehbare Welt: −76 … 76
const WASSER := -0.5
const BRUECKE := Vector3(6, 0, 49.2)
const STEG := Vector3(-10, 0, 43.6)
# Wege: von, bis, Breite, Art (0 = Pflaster, 1 = Erde)
const WEGE := [
	[Vector2(0, 0), Vector2(0, -36), 2.9, 0], [Vector2(0, -36), Vector2(3, -70), 1.9, 1], [Vector2(3, -46), Vector2(12, -50), 1.5, 1],
	[Vector2(-10, -2), Vector2(-27, -10), 2.0, 0], [Vector2(-27, -10), Vector2(-50, -6), 1.9, 1], [Vector2(2, 10), Vector2(6, 42), 2.2, 1],
	[Vector2(6, 56), Vector2(7, 74), 1.8, 1], [Vector2(5, 33), Vector2(-10, 41), 1.6, 1], [Vector2(8, 10), Vector2(30, 14), 1.9, 1],
	[Vector2(30, 14), Vector2(47, -3), 1.7, 1], [Vector2(30, 14), Vector2(33, 24), 1.6, 1], [Vector2(-9, 6), Vector2(-30, 15), 1.8, 1],
	[Vector2(0, -24), Vector2(28, -18), 1.7, 1], [Vector2(0, -27), Vector2(-20, -25), 1.6, 1]]
const ORTE := {"Marktplatz": [0, 0, 18], "Goldene Ente": [20, -3, 9], "Tor": [0, -33, 9], "Munkelwald": [0, -56, 24], "Schmiede": [-33, -12, 9], "Steinbruch": [-56, -5, 15],
	"Bootssteg": [-10, 42, 9], "Trollbrücke": [6, 50, 10], "Drüben": [6, 66, 16], "Windmühle": [51, -8, 10], "Felder": [40, 8, 11], "Schweinehof": [36, 27, 10], "Bauplätze": [-34, 16, 13]}
# Wo Schätze liegen können: Beschreibung und Stelle
const VERSTECKE := [["hinter der Windmühle", Vector2(57, -14)], ["im Steinbruch", Vector2(-60, 7)], ["beim Zelt im Wald", Vector2(16, -54)], ["neben dem Bootssteg", Vector2(-18, 40)],
	["drüben beim Troll", Vector2(16, 63)], ["hinter der Schmiede", Vector2(-42, -19)], ["beim Schweinehof", Vector2(46, 33)], ["an der Stadtmauer", Vector2(-26, -37)]]

static var _rauschen: FastNoiseLite

var kaesten: Array = []             # [Mitte(x,z), halbe Grösse, cos, sin, Radius]
var _zellen := {}                   # grobes Raster → Hindernisse darin
var gitter := AStarGrid2D.new()


static func rauschen(x: float, z: float) -> float:
	if _rauschen == null:
		_rauschen = FastNoiseLite.new()
		_rauschen.seed = 7
		_rauschen.frequency = 0.02
		_rauschen.fractal_octaves = 3
	return _rauschen.get_noise_2d(x, z)


static func fluss_z(x: float) -> float:
	return 48.0 + 3.0 * sin(x * 0.07)


static func fluss(x: float, z: float) -> float:
	## Abstand zur Flussmitte, 1 = Ufer
	return absf(z - fluss_z(x)) / (4.6 + 0.8 * sin(x * 0.19))


static func boden(x: float, z: float) -> float:
	## Höhe des Geländes ohne Brücke
	var r := maxf(absf(x), absf(z))
	var h := 0.0
	var ruhig := smoothstep(28.0, 46.0, Vector2(x, z * 0.9).length())
	h += (rauschen(x * 1.6, z * 1.6) * 1.6 + 0.35) * ruhig
	for w in WEGE:
		var d := _weg(Vector2(x, z), w)
		h *= lerpf(0.35, 1.0, smoothstep(0.0, 5.0, d))
	h *= smoothstep(1.0, 2.6, fluss(x, z))
	if z < -44.0:
		h += (-44.0 - z) * 0.035
	if x < -48.0:
		h += (-48.0 - x) * 0.09 * smoothstep(1.2, 3.0, fluss(x, z))
	# Hügel ringsum
	var weit := Vector2(x, z).length()
	if r > 74.0:
		var k := smoothstep(74.0, 190.0, weit)
		h += k * (16.0 + 22.0 * (rauschen(x * 0.35 + 90.0, z * 0.35) + 0.35)) * smoothstep(1.0, 7.0, fluss(x, z))
	var f := fluss(x, z)
	if f < 1.5:
		h = lerpf(-1.9, h, smoothstep(0.45, 1.5, f))
	return h


static func hoehe(x: float, z: float) -> float:
	## Worauf man steht: Boden, Brücke oder Steg
	if absf(x - BRUECKE.x) < 2.2 and absf(z - BRUECKE.z) < 7.0:
		return maxf(1.1 * pow(cos((z - BRUECKE.z) / 7.0 * PI * 0.5), 1.2), boden(x, z))
	if absf(x - STEG.x) < 1.2 and absf(z - STEG.z) < 3.1:
		return 0.2
	return boden(x, z)


static func _weg(p: Vector2, w: Array) -> float:
	return p.distance_to(Geometry2D.get_closest_point_to_segment(p, w[0], w[1])) - w[2]


static func belag(x: float, z: float) -> Color:
	## Anteile: r = Pflaster, g = Erde (Rest Gras), b = Schatten/Feuchte
	var p := Vector2(x, z)
	var n := rauschen(x * 9.0, z * 9.0) * 1.3
	var pf := smoothstep(0.5, -0.4, p.length() - 16.5 + n)
	var er := 0.0
	for w in WEGE:
		var k := smoothstep(0.7, -0.3, _weg(p, w) + n)
		if w[3] == 0:
			pf = maxf(pf, k)
		else:
			er = maxf(er, k)
	# Höfe, Felder, Steinbruch, Ufer
	for e in [[40, 8, 8.5, 6.5], [36, 28, 6.0, 5.0], [-57, -4, 10.0, 12.0], [12, -50, 4.0, 3.5], [-31, -12, 5.0, 5.0]]:
		var d := maxf(absf(x - e[0]) - e[2], absf(z - e[1]) - e[3])
		er = maxf(er, smoothstep(1.2, -0.8, d + n * 2.0))
	er = maxf(er, smoothstep(1.35, 1.1, fluss(x, z)))
	return Color(pf, er * (1.0 - pf), smoothstep(1.4, 0.8, fluss(x, z)))


static func ort(p: Vector3) -> String:
	for n in ORTE:
		var o: Array = ORTE[n]
		if Vector2(p.x - o[0], p.z - o[1]).length() < o[2]:
			return n
	return "Munkelbach"


static func nass(x: float, z: float) -> bool:
	if absf(x - BRUECKE.x) < 1.75 and absf(z - BRUECKE.z) < 8.0:
		return false
	if absf(x - STEG.x) < 0.95 and z > 39.0 and z < STEG.z + 2.9:
		return false
	return fluss(x, z) < 1.12


# ---------- Hindernisse ----------

func lesen(szene: Node) -> void:
	for n in szene.find_children("*", "Node3D", true, false):
		if n.has_meta("block"):
			var b = n.get_meta("block")
			var g: Transform3D = _global(n, szene)
			var yaw := g.basis.get_euler().y
			var s := g.basis.get_scale().x
			if b is Vector2:
				block(Vector2(g.origin.x, g.origin.z) + (n.get_meta("versatz", Vector2.ZERO) as Vector2).rotated(-yaw) * s, b * 0.5 * s, yaw)
			else:
				block(Vector2(g.origin.x, g.origin.z), Vector2(float(b) * s, 0), 0.0)
	# Brückengeländer
	for sx in [-1.0, 1.0]:
		block(Vector2(BRUECKE.x + sx * 2.1, BRUECKE.z), Vector2(0.2, 7.0), 0.0)
	_gitter_bauen()


static func _global(n: Node3D, szene: Node) -> Transform3D:
	var t := n.transform
	var p := n.get_parent()
	while p and p != szene:
		if p is Node3D:
			t = p.transform * t
		p = p.get_parent()
	return t


func block(c: Vector2, halb: Vector2, yaw: float) -> void:
	## halb.y = 0: Kreis mit Radius halb.x
	var k := [c, halb, cos(yaw), sin(yaw)]
	kaesten.append(k)
	var r := halb.length() + 1.2
	for x in range(int(floor((c.x - r) / 8.0)), int(floor((c.x + r) / 8.0)) + 1):
		for z in range(int(floor((c.y - r) / 8.0)), int(floor((c.y + r) / 8.0)) + 1):
			var key := Vector2i(x, z)
			if not _zellen.has(key):
				_zellen[key] = []
			_zellen[key].append(k)


func schieben(p: Vector3, r := 0.32) -> Vector3:
	## Kreis aus allen Hindernissen herausschieben
	for runde in 2:
		for k in _zellen.get(Vector2i(int(floor(p.x / 8.0)), int(floor(p.z / 8.0))), []):
			var d := Vector2(p.x, p.z) - (k[0] as Vector2)
			var h: Vector2 = k[1]
			if h.y == 0.0:
				var l := d.length()
				if l < h.x + r:
					d = (d / l if l > 0.001 else Vector2.RIGHT) * (h.x + r)
					p.x = k[0].x + d.x
					p.z = k[0].y + d.y
				continue
			# in den Kasten drehen
			var q := Vector2(d.x * k[2] - d.y * k[3], d.x * k[3] + d.y * k[2])
			var e := Vector2(clampf(q.x, -h.x, h.x), clampf(q.y, -h.y, h.y))
			var v := q - e
			var l2 := v.length()
			if l2 >= r:
				continue
			if l2 > 0.0001:
				q = e + v / l2 * r
			elif h.x - absf(q.x) < h.y - absf(q.y):
				q.x = signf(q.x) * (h.x + r)
			else:
				q.y = signf(q.y) * (h.y + r)
			p.x = k[0].x + q.x * k[2] + q.y * k[3]
			p.z = k[0].y - q.x * k[3] + q.y * k[2]
	p.x = clampf(p.x, -HALB, HALB)
	p.z = clampf(p.z, -HALB, HALB)
	return p


func gehen(von: Vector3, nach: Vector3) -> Vector3:
	## Einen Schritt gehen, an Wänden und am Wasser entlanggleiten
	var p := schieben(nach)
	if nass(p.x, p.z):
		p = schieben(Vector3(nach.x, 0, von.z))
		if nass(p.x, p.z):
			p = schieben(Vector3(von.x, 0, nach.z))
			if nass(p.x, p.z):
				p = von
	p.y = hoehe(p.x, p.z)
	return p


func frei(x: float, z: float) -> bool:
	if nass(x, z):
		return false
	var p := Vector3(x, 0, z)
	return schieben(p, 0.3).distance_to(p) < 0.02


func _gitter_bauen() -> void:
	gitter.region = Rect2i(-HALB, -HALB, HALB * 2 + 1, HALB * 2 + 1)
	gitter.cell_size = Vector2.ONE
	gitter.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	gitter.default_compute_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	gitter.update()
	for x in range(-HALB, HALB + 1):
		for z in range(-HALB, HALB + 1):
			if not frei(x, z):
				gitter.set_point_solid(Vector2i(x, z))


func _freie_zelle(p: Vector3) -> Vector2i:
	var c := Vector2i(clampi(roundi(p.x), -HALB, HALB), clampi(roundi(p.z), -HALB, HALB))
	if not gitter.is_point_solid(c):
		return c
	for r in range(1, 6):
		var best := c
		var bd := 1e9
		for x in range(-r, r + 1):
			for z in range(-r, r + 1):
				var q := c + Vector2i(x, z)
				if maxi(absi(x), absi(z)) == r and gitter.is_in_boundsv(q) and not gitter.is_point_solid(q):
					var d := Vector2(q.x - p.x, q.y - p.z).length()
					if d < bd:
						bd = d
						best = q
		if bd < 1e8:
			return best
	return c


func weg(von: Vector3, nach: Vector3) -> Array:
	## Wegpunkte von–nach, gerade Strecken zusammengefasst
	var ids := gitter.get_id_path(_freie_zelle(von), _freie_zelle(nach), true)
	var out: Array = []
	if ids.is_empty():
		return out
	var i := 0
	var von2 := von
	while i < ids.size() - 1:
		var j := mini(ids.size() - 1, i + 14)
		while j > i + 1 and not _sicht(von2, Vector3(ids[j].x, 0, ids[j].y)):
			j -= 1
		von2 = Vector3(ids[j].x, 0, ids[j].y)
		out.append(von2)
		i = j
	if frei(nach.x, nach.z):
		if out.size() and (out[-1] as Vector3).distance_to(nach) < 1.6:
			out[-1] = Vector3(nach.x, 0, nach.z)
		else:
			out.append(Vector3(nach.x, 0, nach.z))
	return out


func _sicht(a: Vector3, b: Vector3) -> bool:
	var n := int(a.distance_to(b) / 0.5) + 1
	for i in n + 1:
		var p := a.lerp(b, float(i) / n)
		if nass(p.x, p.z):
			return false
		p.y = 0
		if schieben(p, 0.36).distance_to(p) > 0.03:
			return false
	return true
