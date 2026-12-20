class_name Form
extends RefCounted
## Baut organische, nahtlose Körper: Grundformen fliessen weich ineinander (Distanzfunktionen),
## daraus entsteht ein einziges glattes Mesh, auf Wunsch mit Knochengewichten.

var prims: Array = []   # [art, op, k, knochen, …]; op 0 dazu, 1 weg, 2 schneiden


func ell(c: Vector3, r: Vector3, bone := 0, k := 0.03, rot := Vector3.ZERO, op := 0) -> Form:
	prims.append([0, op, k, bone, c, r, Basis.from_euler(rot).inverse()])
	return self


func cone(a: Vector3, b: Vector3, r1: float, r2: float, bone := 0, k := 0.03, op := 0) -> Form:
	prims.append([1, op, k, bone, a, b, r1, r2])
	return self


func bx(c: Vector3, h: Vector3, r: float, bone := 0, k := 0.01, rot := Vector3.ZERO, op := 0) -> Form:
	prims.append([2, op, k, bone, c, h, r, Basis.from_euler(rot).inverse()])
	return self


## Alles auf der Seite, in die n zeigt, wird abgeschnitten
func cut(p: Vector3, n: Vector3, k := 0.01) -> Form:
	prims.append([3, 2, k, 0, p, n.normalized()])
	return self


static func _prim(q: Array, p: Vector3) -> float:
	match q[0]:
		0:
			var l: Vector3 = q[6] * (p - q[4])
			var r: Vector3 = q[5]
			var k0 := (l / r).length()
			var k1 := (l / (r * r)).length()
			if k1 < 0.0001:
				return -minf(r.x, minf(r.y, r.z))
			return k0 * (k0 - 1.0) / k1
		1:
			var a: Vector3 = q[4]
			var ab: Vector3 = q[5] - a
			var h := clampf((p - a).dot(ab) / ab.length_squared(), 0.0, 1.0)
			return (p - a - ab * h).length() - lerpf(q[6], q[7], h)
		2:
			var d: Vector3 = (q[7] * (p - q[4])).abs() - q[5] + Vector3.ONE * q[6]
			return d.max(Vector3.ZERO).length() + minf(maxf(d.x, maxf(d.y, d.z)), 0.0) - q[6]
	return (p - q[4]).dot(q[5])


func dist(p: Vector3) -> float:
	var r := 1.0
	for q in prims:
		var d := _prim(q, p)
		var k: float = maxf(q[2], 0.0001)
		if q[1] == 0:
			var h := maxf(k - absf(r - d), 0.0) / k
			r = minf(r, d) - h * h * k * 0.25
		else:
			if q[1] == 1:
				d = -d
			var h2 := maxf(k - absf(r - d), 0.0) / k
			r = maxf(r, d) + h2 * h2 * k * 0.25
	return r


func mesh(lo: Vector3, hi: Vector3, cell: float, skinned := false) -> ArrayMesh:
	return _build(lo, hi, cell, skinned)


func _build(lo: Vector3, hi: Vector3, cell: float, skinned: bool) -> ArrayMesh:
	const B := 4
	var n := Vector3i(((hi - lo) / (cell * B)).ceil()) * B + Vector3i.ONE
	var sy := n.x
	var sz := n.x * n.y
	var f := PackedFloat32Array()
	f.resize(sz * n.z)
	f.fill(1.0)
	var lim := cell * B * 1.9
	for bz in range(0, n.z, B):
		for by in range(0, n.y, B):
			for bx_ in range(0, n.x, B):
				var dc := dist(lo + Vector3(bx_ + 1.5, by + 1.5, bz + 1.5) * cell)
				var far := absf(dc) > lim
				for z in range(bz, mini(bz + B, n.z)):
					for y in range(by, mini(by + B, n.y)):
						for x in range(bx_, mini(bx_ + B, n.x)):
							f[x + y * sy + z * sz] = dc if far else dist(lo + Vector3(x, y, z) * cell)
	var ids := {}
	var vs := PackedVector3Array()
	var ns := PackedVector3Array()
	var off := [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1]
	const E := [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
	for z in n.z - 1:
		for y in n.y - 1:
			for x in n.x - 1:
				var i := x + y * sy + z * sz
				var inside := 0
				for o in off:
					if f[i + o] < 0.0:
						inside += 1
				if inside == 0 or inside == 8:
					continue
				var s := Vector3.ZERO
				var c := 0
				for e in E:
					var a := f[i + off[e[0]]]
					var b := f[i + off[e[1]]]
					if (a < 0.0) != (b < 0.0):
						var pa := Vector3(e[0] & 1, (e[0] >> 1) & 1, e[0] >> 2)
						var pb := Vector3(e[1] & 1, (e[1] >> 1) & 1, e[1] >> 2)
						s += pa.lerp(pb, a / (a - b))
						c += 1
				var p := lo + (Vector3(x, y, z) + s / c) * cell
				var g := _grad(p)
				p -= g * clampf(dist(p), -cell, cell) * 0.8
				ids[i] = vs.size()
				vs.append(p)
				ns.append(_grad(p))
	var idx := PackedInt32Array()
	var ax := [[1, sy, sz], [sy, sz, 1], [sz, 1, sy]]
	for i in ids:
		for a in ax:
			var i2: int = i + a[0]
			if i2 >= f.size() or (f[i] < 0.0) == (f[i2] < 0.0):
				continue
			var q := [i, i - a[1], i - a[1] - a[2], i - a[2]]
			if not (ids.has(q[1]) and ids.has(q[2]) and ids.has(q[3])):
				continue
			var t := [ids[q[0]], ids[q[1]], ids[q[2]], ids[q[3]]]
			if f[i] < 0.0:
				idx.append_array([t[0], t[2], t[1], t[0], t[3], t[2]])
			else:
				idx.append_array([t[0], t[1], t[2], t[0], t[2], t[3]])
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = vs
	arr[Mesh.ARRAY_NORMAL] = ns
	arr[Mesh.ARRAY_INDEX] = idx
	if skinned:
		var bones := PackedInt32Array()
		var weights := PackedFloat32Array()
		for p in vs:
			var w := {}
			for q in prims:
				if q[1] == 0:
					w[q[3]] = maxf(w.get(q[3], 0.0), exp(-maxf(_prim(q, p), -0.02) * 45.0))
			var ks := w.keys()
			ks.sort_custom(func(u, v): return w[u] > w[v])
			var sum := 0.0
			for j in mini(4, ks.size()):
				sum += w[ks[j]]
			for j in 4:
				bones.append(ks[j] if j < ks.size() else 0)
				weights.append(w[ks[j]] / sum if j < ks.size() else 0.0)
		arr[Mesh.ARRAY_BONES] = bones
		arr[Mesh.ARRAY_WEIGHTS] = weights
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	return m


func _grad(p: Vector3) -> Vector3:
	const H := 0.002
	var g := Vector3(dist(p + Vector3(H, 0, 0)) - dist(p - Vector3(H, 0, 0)),
		dist(p + Vector3(0, H, 0)) - dist(p - Vector3(0, H, 0)),
		dist(p + Vector3(0, 0, H)) - dist(p - Vector3(0, 0, H)))
	return g.normalized() if g.length_squared() > 1e-14 else Vector3.UP
