extends SceneTree
## Backt die handgemalt wirkenden, kachelbaren Texturen nach dorf/texturen (nur beim Entwickeln nötig):
##   godot --headless --path . --script dorf/werkzeug/texturen.gd

const N := 512
var tab := PackedFloat32Array()


func _init() -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 5
	for i in 65536:
		tab.append(r.randf())
	for f in [pflaster, dach, holz, planken, putz, stein, gras, erde, stroh, laub]:
		var t := Time.get_ticks_msec()
		f.call()
		print(f.get_method(), " ", Time.get_ticks_msec() - t, " ms")
	quit()


func h(x: int, y: int, s: int) -> float:
	return tab[(x * 73 + y * 9277 + s * 3571) & 65535]


## Kachelbares Rauschen: x, y in 0…1, p Zellen pro Kachel
func n2(x: float, y: float, px: int, py: int, s: int) -> float:
	x *= px
	y *= py
	var xi := floori(x)
	var yi := floori(y)
	var fx := x - xi
	var fy := y - yi
	fx = fx * fx * (3.0 - 2.0 * fx)
	fy = fy * fy * (3.0 - 2.0 * fy)
	var x0 := posmod(xi, px)
	var x1 := posmod(xi + 1, px)
	var y0 := posmod(yi, py)
	var y1 := posmod(yi + 1, py)
	return lerpf(lerpf(h(x0, y0, s), h(x1, y0, s), fx), lerpf(h(x0, y1, s), h(x1, y1, s), fx), fy)


func fbm(x: float, y: float, p: int, s: int) -> float:
	return n2(x, y, p, p, s) * 0.5 + n2(x, y, p * 2, p * 2, s + 1) * 0.28 + n2(x, y, p * 4, p * 4, s + 2) * 0.15 + n2(x, y, p * 9, p * 9, s + 3) * 0.07


func save(name_: String, cols: PackedColorArray, hs: PackedFloat32Array, strength: float) -> void:
	var img := Image.create(N, N, false, Image.FORMAT_RGB8)
	var nor := Image.create(N, N, false, Image.FORMAT_RGB8)
	for y in N:
		for x in N:
			img.set_pixel(x, y, cols[y * N + x])
			var dx := hs[y * N + (x + 1) % N] - hs[y * N + (x + N - 1) % N]
			var dy := hs[((y + 1) % N) * N + x] - hs[((y + N - 1) % N) * N + x]
			var v := Vector3(-dx * strength, dy * strength, 1.0).normalized() * 0.5 + Vector3(0.5, 0.5, 0.5)
			nor.set_pixel(x, y, Color(v.x, v.y, v.z))
	img.save_png("res://dorf/texturen/%s.png" % name_)
	nor.save_png("res://dorf/texturen/%s_n.png" % name_)


func paint(name_: String, strength: float, f: Callable) -> void:
	var cols := PackedColorArray()
	var hs := PackedFloat32Array()
	cols.resize(N * N)
	hs.resize(N * N)
	for y in N:
		for x in N:
			var r: Array = f.call((x + 0.5) / N, (y + 0.5) / N)
			cols[y * N + x] = r[0]
			hs[y * N + x] = r[1]
	save(name_, cols, hs, strength)


func pflaster() -> void:
	const C := 7
	paint("pflaster", 7.0, func(x, y):
		var wx: float = x + (n2(x, y, 10, 10, 1) - 0.5) * 0.03
		var wy: float = y + (n2(x, y, 10, 10, 2) - 0.5) * 0.03
		var cx := floori(wx * C)
		var cy := floori(wy * C)
		var d1 := 9.0
		var d2 := 9.0
		var id := 0
		for j in range(-1, 2):
			for i in range(-1, 2):
				var gx := posmod(cx + i, C)
				var gy := posmod(cy + j, C)
				var ox := cx + i + 0.12 + 0.76 * h(gx, gy, 3) - wx * C
				var oy := cy + j + 0.12 + 0.76 * h(gx, gy, 4) - wy * C
				var d := sqrt(ox * ox + oy * oy)
				if d < d1:
					d2 = d1
					d1 = d
					id = gx + gy * C
				elif d < d2:
					d2 = d
		var e := d2 - d1
		var st := smoothstep(0.05, 0.2, e)
		var v := h(id, 5, 5)
		var c := Color("b9a88f").lerp(Color("a7a6a8"), h(id, 7, 6)).lerp(Color("cdb899"), 0.5 * h(id, 9, 7))
		var f := fbm(x, y, 8, 8)
		c = c * (0.86 + 0.2 * v) * (0.84 + 0.32 * f)
		c = c.lightened(0.16 * (smoothstep(0.1, 0.22, e) - smoothstep(0.22, 0.4, e)))
		var fuge := Color("6b5d4a").lerp(Color("66703f"), smoothstep(0.45, 0.6, n2(x, y, 5, 5, 11)))
		return [fuge.lerp(c, st), st * 0.8 + f * 0.35 * st + v * 0.12])


func dach() -> void:
	const CX := 8
	const CY := 8
	paint("dach", 6.0, func(x, y):
		var best := -1.0
		var res: Array = [Color.BLACK, 0.0]
		# Reihe, zu der der Punkt gehört: Ziegel der Reihe darüber ragen mit runder Nase herein
		var row := floori(y * CY)
		for k in [0, -1]:
			var r: int = row + k
			var off := 0.5 * posmod(r, 2)
			var u: float = x * CX + off
			var ci := floori(u)
			var fu := u - ci - 0.5
			var fv: float = y * CY - r
			var len_ := 1.42 - 0.95 * fu * fu - 0.1 * h(posmod(ci, CX), posmod(r, CY), 1)
			if fv > len_ or absf(fu) > 0.485:
				continue
			var hh := fv * 0.5 + (1.0 - fu * fu * 2.2) * 0.22
			if hh + (0.6 if k == -1 else 0.0) > best:
				best = hh + (0.6 if k == -1 else 0.0)
				var id := h(posmod(ci, CX), posmod(r, CY), 4)
				var f := fbm(x, y, 8, 20)
				var b := (0.68 + 0.26 * id) * (0.82 + 0.34 * f)
				b *= 1.0 + 0.22 * smoothstep(len_ - 0.16, len_ - 0.04, fv)
				if k == 0:
					b *= lerpf(0.45, 1.0, smoothstep(0.35, 0.7, fv + 0.2))
				var tint := Color(1.0, 0.97 - 0.08 * h(posmod(ci, CX), posmod(r, CY), 6), 0.94 - 0.1 * id)
				res = [tint * b, best]
		if best < 0.0:
			return [Color(0.2, 0.17, 0.16), 0.0]
		return res)


func holz() -> void:
	paint("holz", 3.0, func(x, y):
		var w: float = x + (n2(x, y, 4, 2, 30) - 0.5) * 0.09
		var g := n2(w, y, 46, 3, 31) * 0.5 + n2(w, y, 110, 5, 32) * 0.3 + n2(w, y, 14, 2, 33) * 0.4
		var crack := smoothstep(0.8, 0.95, n2(w, y, 40, 4, 35)) * 0.6
		var b := 0.62 + 0.42 * g - 0.3 * crack
		return [Color(b, b * 0.965, b * 0.92), g * 0.5 - crack * 0.7])


func planken() -> void:
	const P := 5
	paint("planken", 4.0, func(x, y):
		var i := floori(x * P)
		var f: float = x * P - i
		var yy: float = fposmod(y + h(i, 2, 40), 1.0)
		var e := minf(f, 1.0 - f)
		var quer := minf(absf(yy - 0.5), minf(yy, 1.0 - yy)) * N / P / 20.0
		var gap := smoothstep(0.015, 0.06, e) * smoothstep(0.02, 0.08, quer)
		var g := n2(x, yy, 60, 4, 41 + i) * 0.5 + n2(x + (n2(x, y, 5, 3, 46) - 0.5) * 0.05, yy, 25, 3, 42) * 0.5
		var b := (0.72 + 0.2 * h(i, 3 if yy < 0.5 else 4, 43) + 0.3 * (g - 0.5)) * lerpf(0.35, 1.0, gap)
		b += 0.07 * (smoothstep(0.06, 0.1, e) - smoothstep(0.1, 0.2, e))
		return [Color(b, b * 0.96, b * 0.9), gap * 0.7 + g * 0.3])


func putz() -> void:
	paint("putz", 2.2, func(x, y):
		var a := fbm(x, y, 5, 50)
		var b2 := n2(x + (n2(x, y, 6, 6, 56) - 0.5) * 0.2, y, 22, 40, 55)
		var b := 0.84 + 0.2 * (a - 0.5) + 0.1 * (b2 - 0.5)
		return [Color(b, b * (0.985 - 0.03 * a), b * (0.96 - 0.06 * a)), a * 0.5 + b2 * 0.5])


func stein() -> void:
	const R := 6
	paint("stein", 6.0, func(x, y):
		var wx: float = x + (n2(x, y, 9, 9, 60) - 0.5) * 0.018
		var wy: float = y + (n2(x, y, 9, 9, 61) - 0.5) * 0.018
		var r := posmod(floori(wy * R), R)
		var fy := wy * R - floori(wy * R)
		var cols := 3 + r % 2
		var u := wx * cols + h(r, 1, 62)
		var c := posmod(floori(u), cols)
		var split := 0.4 + 0.2 * h(c, r, 63)
		var fx := u - floori(u)
		var id := c * 2 + (1 if fx > split else 0)
		var lo := split if fx > split else 0.0
		var hi := 1.0 if fx > split else split
		var e := minf(minf(fx - lo, hi - fx) * N / cols, minf(fy, 1.0 - fy) * N / R)
		var st := smoothstep(2.0, 8.0, e)
		var f := fbm(x, y, 9, 64)
		var v := h(id, r, 65)
		var k := (0.78 + 0.18 * v) * (0.82 + 0.36 * f)
		k += 0.09 * (smoothstep(6.0, 10.0, e) - smoothstep(10.0, 20.0, e))
		var col := Color(k, k * (0.95 + 0.04 * v), k * (0.86 + 0.1 * v))
		return [Color(0.5, 0.46, 0.4).lerp(col, st), st * 0.8 + f * 0.4 + v * 0.1])


func strokes(name_: String, base: Color, cols: Array, count: int, len_: float, width: float, ang: float, spread: float, strength: float) -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 9
	var c := PackedColorArray()
	var hs := PackedFloat32Array()
	c.resize(N * N)
	hs.resize(N * N)
	for i in N * N:
		c[i] = base
	for s in count:
		var p := Vector2(r.randf() * N, r.randf() * N)
		var a := ang + r.randf_range(-spread, spread)
		var l := len_ * r.randf_range(0.6, 1.3)
		var k := float(s) / count
		var col: Color = (cols[r.randi() % cols.size()] as Color) * (0.72 + 0.34 * k + 0.12 * n2(p.x / N, p.y / N, 4, 4, 70))
		var steps := int(l)
		for i in steps:
			var t := float(i) / steps
			var w := width * (1.0 - t) + 0.4
			var q := p + Vector2(cos(a + t * 0.25), sin(a + t * 0.25)) * i
			var ww := int(ceil(w))
			for oy in range(-ww, ww + 1):
				for ox in range(-ww, ww + 1):
					var al := clampf(w + 0.5 - Vector2(ox, oy).length(), 0.0, 1.0)
					if al <= 0.0:
						continue
					var ix := posmod(int(q.y) + oy, N) * N + posmod(int(q.x) + ox, N)
					c[ix] = c[ix].lerp(col * (0.86 + 0.28 * t), al * 0.85)
					hs[ix] = lerpf(hs[ix], 0.3 + k * 0.7, al * 0.7)
	for i in N * N:
		c[i].a = 1.0
	save(name_, c, hs, strength)


func gras() -> void:
	strokes("gras", Color("5d7f38"), [Color("6f9440"), Color("7ea54a"), Color("64883c"), Color("8db055")], 9000, 17.0, 1.3, -PI / 2, 0.9, 1.6)


func stroh() -> void:
	strokes("stroh", Color("9c7a3c"), [Color("d9b560"), Color("c9a24e"), Color("e6c878"), Color("b98f42")], 7000, 46.0, 1.2, PI / 2, 0.16, 2.5)


func erde() -> void:
	paint("erde", 4.0, func(x, y):
		var f := fbm(x, y, 6, 80)
		var c := Color("a5835a").lerp(Color("bf9d70"), f) * (0.86 + 0.24 * fbm(x, y, 14, 85))
		var hh := f * 0.5
		const C := 13
		var cx := floori(x * C)
		var cy := floori(y * C)
		for j in range(-1, 2):
			for i in range(-1, 2):
				var gx := posmod(cx + i, C)
				var gy := posmod(cy + j, C)
				if h(gx, gy, 86) > 0.42:
					continue
				var o := Vector2(cx + i + h(gx, gy, 87) - x * C, (cy + j + h(gx, gy, 88) - y * C) * 1.3)
				var d := o.length() / (0.13 + 0.2 * h(gx, gy, 89))
				if d < 1.0:
					c = c.lerp(Color("c5b295") * (0.75 + 0.35 * h(gx, gy, 90)) * (1.05 - 0.2 * d), smoothstep(1.0, 0.8, d))
					hh = maxf(hh, 1.0 - d * d * 0.6)
		return [c, hh])


## Blätterbüschel mit durchsichtigem Grund (für Baumkronen, Büsche, Ranken)
func laub() -> void:
	var img := Image.create(256, 256, false, Image.FORMAT_RGBA8)
	img.fill(Color(0.6, 0.6, 0.6, 0.0))
	var r := RandomNumberGenerator.new()
	r.seed = 21
	for i in 120:
		var k := i / 120.0
		var a := r.randf() * TAU
		var rad := sqrt(r.randf()) * 104.0 * (1.0 - 0.2 * k)
		var c := Vector2(128, 128) + Vector2(cos(a), sin(a)) * rad
		var dir := a + r.randf_range(-0.7, 0.7)
		var l := r.randf_range(26.0, 38.0)
		var b := lerpf(0.5, 1.0, k) * r.randf_range(0.9, 1.08)
		for y in range(-40, 41):
			for x in range(-40, 41):
				var q := Vector2(x, y).rotated(-dir)
				var t := q.x / l + 0.5
				if t < 0.0 or t > 1.0:
					continue
				var w := l * 0.36 * pow(sin(PI * pow(t, 0.75)), 0.8)
				if absf(q.y) > w:
					continue
				var px := Vector2i(c + Vector2(x, y))
				if px.x < 0 or px.y < 0 or px.x > 255 or px.y > 255:
					continue
				var s := b * (1.0 + 0.12 * signf(q.y)) * (0.8 + 0.3 * t)
				if absf(q.y) < 0.9:
					s *= 1.15
				img.set_pixelv(px, Color(minf(s, 1.0), minf(s, 1.0), minf(s * 0.92, 1.0), 1.0))
	img.save_png("res://dorf/texturen/laub.png")
