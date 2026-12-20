class_name Bau
extends RefCounted
## Baukasten: sammelt Geometrie je Material und macht daraus ein einziges Mesh.
## t verschiebt/dreht alles, was danach gebaut wird. Farben stecken in den Ecken (färben die Textur ein).

const MATS := ["pflaster", "dach", "holz", "planken", "putz", "stein", "erde", "stroh", "matt", "metall", "glas", "laub", "leuchten"]
## Meter pro Kachel
const TILE := {"pflaster": 3.4, "dach": 1.9, "holz": 1.1, "planken": 1.5, "putz": 3.0, "stein": 2.4, "erde": 2.5, "stroh": 1.5}
const DUNKEL := Color("6d4a33")       # Balken
const BRAUN := Color("9c6f48")
const HELL := Color("c79a66")
const CREME := Color("f3e3c3")
const STEIN := Color("d3c3a8")
const PETROL := Color("3a7b80")
const ROT := Color("c4573a")
const GOLD := Color("e5a52c")
const EISEN := Color("8e949c")

var t := Transform3D.IDENTITY
var surf := {}
var rng := RandomNumberGenerator.new()


static func material(n: String) -> Material:
	return load("res://dorf/material/%s.tres" % n)


func _s(m: String) -> Array:
	if not surf.has(m):
		surf[m] = [PackedVector3Array(), PackedVector3Array(), PackedVector2Array(), PackedColorArray()]
	return surf[m]


func tri(m: String, a: Vector3, b: Vector3, c: Vector3, na: Vector3, nb: Vector3, nc: Vector3, ua: Vector2, ub: Vector2, uc: Vector2, col: Color) -> void:
	if (b - a).cross(c - a).dot(na + nb + nc) > 0.0:
		var x := b
		b = c
		c = x
		x = nb
		nb = nc
		nc = x
		var y := ub
		ub = uc
		uc = y
	var s := _s(m)
	s[0].append_array([t * a, t * b, t * c])
	var ba := t.basis
	s[1].append_array([(ba * na).normalized(), (ba * nb).normalized(), (ba * nc).normalized()])
	s[2].append_array([ua, ub, uc])
	s[3].append_array([col, col, col])


## Viereck a-b-c-d; u läuft von a nach b, v von a nach d (Textur in Metern)
func quad(m: String, a: Vector3, b: Vector3, c: Vector3, d: Vector3, n: Vector3, col: Color, uv0 := Vector2.ZERO, full := false) -> void:
	var k: float = 1.0 / TILE.get(m, 1.0)
	var u := (b - a).length() * k
	var v := (d - a).length() * k
	if full:
		u = 1.0
		v = 1.0
	var ua := uv0
	var ub := uv0 + Vector2(u, 0)
	var uc := uv0 + Vector2(u, v)
	var ud := uv0 + Vector2(0, v)
	tri(m, a, b, c, n, n, n, ua, ub, uc, col)
	tri(m, a, c, d, n, n, n, ua, uc, ud, col)


## Quader mit gebrochenen Kanten (r = Fase); Maserung läuft entlang der längsten Seite
func box(m: String, c: Vector3, s: Vector3, col: Color, r := 0.02, b := Basis.IDENTITY) -> void:
	var h := s * 0.5
	r = minf(r, minf(h.x, minf(h.y, h.z)) * 0.6)
	var off := Vector2(rng.randf(), rng.randf())
	var k: float = 1.0 / TILE.get(m, 1.0)
	var long := s.max_axis_index()
	var i := h - Vector3(r, r, r)
	for ax in 3:
		var u := (ax + 1) % 3
		var v := (ax + 2) % 3
		# v = senkrecht bzw. die lange Seite
		if u == long or (v != long and u == 1):
			var w := u
			u = v
			v = w
		for sg in [-1.0, 1.0]:
			var n := Vector3.ZERO
			n[ax] = sg
			var p: Array = []
			var uv: Array = []
			for q in [[-1, -1], [1, -1], [1, 1], [-1, 1]]:
				var x := Vector3.ZERO
				x[ax] = sg * h[ax]
				x[u] = q[0] * i[u]
				x[v] = q[1] * i[v]
				p.append(c + b * x)
				uv.append(off + Vector2(x[u], -x[v]) * k)
			var nn := b * n
			tri(m, p[0], p[1], p[2], nn, nn, nn, uv[0], uv[1], uv[2], col)
			tri(m, p[0], p[2], p[3], nn, nn, nn, uv[0], uv[2], uv[3], col)
	if r < 0.004:
		return
	var hell := col.lightened(0.1)
	for ax in 3:
		var u := (ax + 1) % 3
		var v := (ax + 2) % 3
		for su in [-1.0, 1.0]:
			for sv in [-1.0, 1.0]:
				var n := Vector3.ZERO
				n[u] = su
				n[v] = sv
				var p: Array = []
				for q in [[-1, 0], [1, 0], [1, 1], [-1, 1]]:
					var x := Vector3.ZERO
					x[ax] = q[0] * i[ax]
					x[u] = su * (h[u] if q[1] == 0 else i[u])
					x[v] = sv * (i[v] if q[1] == 0 else h[v])
					p.append(c + b * x)
				var l := s[ax] * k
				var nn := b * n.normalized()
				tri(m, p[0], p[1], p[2], nn, nn, nn, off, off + Vector2(0, l), off + Vector2(0.02, l), hell)
				tri(m, p[0], p[2], p[3], nn, nn, nn, off, off + Vector2(0.02, l), off + Vector2(0.02, 0), hell)


## Balken von a nach b mit Querschnitt w×d; n = Aussenseite
func beam(a: Vector3, b: Vector3, w: float, d: float, n: Vector3, col := DUNKEL, m := "holz") -> void:
	var y := (b - a).normalized()
	var x := y.cross(n).normalized()
	box(m, (a + b) * 0.5, Vector3(w, a.distance_to(b), d), col.darkened(rng.randf() * 0.12), 0.018, Basis(x, y, x.cross(y)))


## Drehkörper aus Profil [radius, höhe]
func lathe(m: String, c: Vector3, prof: Array, col: Color, segs := 14, b := Basis.IDENTITY) -> void:
	var k: float = 1.0 / TILE.get(m, 1.0)
	var len_ := 0.0
	for i in prof.size() - 1:
		var p0 := Vector2(prof[i][0], prof[i][1])
		var p1 := Vector2(prof[i + 1][0], prof[i + 1][1])
		var e := p1 - p0
		var n2 := Vector2(e.y, -e.x).normalized()
		var na := n2
		var nb := n2
		# weiche Übergänge, ausser bei scharfen Knicken
		if i > 0:
			var f := Vector2(p0.y - prof[i - 1][1], prof[i - 1][0] - p0.x).normalized()
			if f.dot(n2) > 0.6:
				na = (f + n2).normalized()
		if i < prof.size() - 2:
			var f := Vector2(prof[i + 2][1] - p1.y, p1.x - prof[i + 2][0]).normalized()
			if f.dot(n2) > 0.6:
				nb = (f + n2).normalized()
		var um := roundf(TAU * maxf(p0.x, p1.x) * k * 2.0) * 0.5
		for j in segs:
			var a0 := TAU * j / segs
			var a1 := TAU * (j + 1) / segs
			var d0 := Vector3(cos(a0), 0, sin(a0))
			var d1 := Vector3(cos(a1), 0, sin(a1))
			var va := len_ * k
			var vb := (len_ + e.length()) * k
			var q := [c + b * (d0 * p0.x + Vector3(0, p0.y, 0)), c + b * (d1 * p0.x + Vector3(0, p0.y, 0)), c + b * (d1 * p1.x + Vector3(0, p1.y, 0)), c + b * (d0 * p1.x + Vector3(0, p1.y, 0))]
			var n := [b * (d0 * na.x + Vector3(0, na.y, 0)), b * (d1 * na.x + Vector3(0, na.y, 0)), b * (d1 * nb.x + Vector3(0, nb.y, 0)), b * (d0 * nb.x + Vector3(0, nb.y, 0))]
			var u0 := um * j / segs
			var u1 := um * (j + 1) / segs
			if p0.x > 0.0005:
				tri(m, q[0], q[1], q[2], n[0], n[1], n[2], Vector2(u0, -va), Vector2(u1, -va), Vector2(u1, -vb), col)
			if p1.x > 0.0005:
				tri(m, q[0], q[2], q[3], n[0], n[2], n[3], Vector2(u0, -va), Vector2(u1, -vb), Vector2(u0, -vb), col)
		len_ += e.length()


func cyl(m: String, c: Vector3, r0: float, r1: float, h: float, col: Color, segs := 12, b := Basis.IDENTITY) -> void:
	lathe(m, c, [[0, 0], [r0, 0], [r1, h], [0, h]], col, segs, b)


func ball(m: String, c: Vector3, r: Vector3, col: Color, segs := 10, b := Basis.IDENTITY) -> void:
	var rings := maxi(4, int(segs * 0.6))
	for i in rings:
		for j in segs:
			var q: Array = []
			for k in [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]:
				var th: float = PI * k[0] / rings
				var ph: float = TAU * k[1] / segs
				q.append(Vector3(sin(th) * cos(ph), cos(th), sin(th) * sin(ph)))
			var n: Array = []
			var p: Array = []
			for x in q:
				p.append(c + b * (x * r))
				n.append((b * (x / r)).normalized())
			if i > 0:
				tri(m, p[0], p[1], p[3], n[0], n[1], n[3], Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, col)
			if i < rings - 1:
				tri(m, p[3], p[1], p[2], n[3], n[1], n[2], Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, col)


## Schlauch entlang von Punkten, Radius je Punkt (oder ein Wert)
func tube(m: String, pts: Array, r, col: Color, segs := 8) -> void:
	var rings: Array = []
	var last := Vector3.ZERO
	var l := 0.0
	var k: float = 1.0 / TILE.get(m, 1.0)
	for i in pts.size():
		var d: Vector3 = (pts[mini(i + 1, pts.size() - 1)] - pts[maxi(i - 1, 0)]).normalized()
		var u := last - d * last.dot(d) if i > 0 else d.cross(Vector3.UP if absf(d.y) < 0.9 else Vector3.RIGHT)
		u = u.normalized()
		last = u
		var v := d.cross(u)
		if i > 0:
			l += pts[i].distance_to(pts[i - 1])
		var rr: float = r[i] if r is Array else r
		var ring: Array = []
		for j in segs + 1:
			var a := TAU * j / segs
			var n := u * cos(a) + v * sin(a)
			ring.append([pts[i] + n * rr, n, Vector2(float(j) / segs * maxf(1.0, roundf(TAU * rr * k)), l * k)])
		rings.append(ring)
	for i in rings.size() - 1:
		for j in segs:
			var a: Array = rings[i][j]
			var b: Array = rings[i][j + 1]
			var c: Array = rings[i + 1][j + 1]
			var d: Array = rings[i + 1][j]
			tri(m, a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2], col)
			tri(m, a[0], c[0], d[0], a[1], c[1], d[1], a[2], c[2], d[2], col)


## Fertiges Mesh (z. B. aus Form) einfügen und einfärben
func add(m: String, mesh: ArrayMesh, tr: Transform3D, col: Color) -> void:
	var arr := mesh.surface_get_arrays(0)
	var s := _s(m)
	var tt := t * tr
	var nb := tt.basis.inverse().transposed()
	var v: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
	var n: PackedVector3Array = arr[Mesh.ARRAY_NORMAL]
	for i in arr[Mesh.ARRAY_INDEX]:
		s[0].append(tt * v[i])
		s[1].append((nb * n[i]).normalized())
		s[2].append(Vector2.ZERO)
		s[3].append(col)


## Blätterwolke: viele Büschel auf einer Kugel, Normalen zeigen nach aussen (wirkt flauschig)
func leaves(c: Vector3, r: Vector3, count: int, size: float, col: Color, col2: Color) -> void:
	for i in count:
		var y := 1.0 - 2.0 * (i + 0.5) / count
		var a := i * 2.39996 + rng.randf() * 0.6
		var rr := sqrt(1.0 - y * y)
		var d := Vector3(cos(a) * rr, y, sin(a) * rr)
		var p := c + d * r * rng.randf_range(0.72, 1.0)
		var look := (d + Vector3(rng.randf_range(-0.7, 0.7), rng.randf_range(-0.5, 0.7), rng.randf_range(-0.7, 0.7))).normalized()
		var bb := Basis.looking_at(look, Vector3.UP if absf(look.y) < 0.95 else Vector3.RIGHT).rotated(look, rng.randf() * TAU)
		var s := size * rng.randf_range(0.75, 1.25)
		var x := bb.x * s * 0.5
		var yv := bb.y * s * 0.5
		var n := (d * 1.0 + Vector3.UP * 0.35).normalized()
		var cc := col.lerp(col2, clampf(d.y * 0.5 + 0.5 + rng.randf_range(-0.2, 0.2), 0.0, 1.0))
		# innen und unten dunkler
		cc = cc.darkened(clampf(0.28 - d.y * 0.25, 0.0, 0.45))
		var sf := _s("laub")
		sf[0].append_array([t * (p - x - yv), t * (p + x - yv), t * (p + x + yv), t * (p - x - yv), t * (p + x + yv), t * (p - x + yv)])
		var nt := (t.basis * n).normalized()
		sf[1].append_array([nt, nt, nt, nt, nt, nt])
		sf[2].append_array([Vector2(0, 1), Vector2(1, 1), Vector2(1, 0), Vector2(0, 1), Vector2(1, 0), Vector2(0, 0)])
		sf[3].append_array([cc, cc, cc, cc, cc, cc])


func at(p: Vector3, yaw := 0.0, s := 1.0) -> Transform3D:
	var old := t
	t = t * Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3.ONE * s), p)
	return old


func commit() -> ArrayMesh:
	var mesh := ArrayMesh.new()
	for m in MATS:
		if not surf.has(m):
			continue
		var s: Array = surf[m]
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		for i in s[0].size():
			st.set_normal(s[1][i])
			st.set_uv(s[2][i])
			st.set_color(s[3][i])
			st.add_vertex(s[0][i])
		st.index()
		if TILE.has(m):
			st.generate_tangents()
		st.set_material(material(m))
		st.commit(mesh)
	return mesh
