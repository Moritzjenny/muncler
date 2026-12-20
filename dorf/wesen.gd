class_name Wesen
extends Node3D
## Alles, was herumläuft, aus Sicht des Spielers: Figuren und Tiere. Gleitet zwischen den Meldungen des Servers.

var id := 0
var nm := ""
var art := "spieler"
var amt := ""
var wer := ""
var look := {}
var ziel := Vector3.ZERO
var ziel_yaw := 0.0
var pose := "idle"
var selbst := false
var figur: Figur
var blase := ""
var blase_t := 0.0
var _beine: Array = []
var _leib: MeshInstance3D
var _t := 0.0
var _v := 0.0


func bauen(d: Array, einfach: bool) -> void:
	id = d[0]
	nm = d[1]
	look = d[2]
	art = d[3]
	position = d[4]
	ziel = d[4]
	ziel_yaw = d[5]
	rotation.y = d[5]
	amt = d[6]
	wer = d[7]
	match art:
		"schwein":
			_leib = _netz("schwein")
			for p in [Vector3(-0.13, 0.32, -0.24), Vector3(0.13, 0.32, -0.24), Vector3(-0.13, 0.32, 0.26), Vector3(0.13, 0.32, 0.26)]:
				var b := _netz("schwein_bein")
				b.position = p
				_beine.append(b)
		"huhn":
			_leib = _netz("huhn")
		"ente":
			_leib = _netz("ente_gold")
		_:
			figur = Figur.new()
			add_child(figur)
			figur.bauen(look, einfach)


func _netz(n: String) -> MeshInstance3D:
	var m := MeshInstance3D.new()
	m.mesh = load("res://dorf/modelle/%s.res" % n)
	add_child(m)
	return m


func hoch() -> float:
	if figur:
		return 2.0 * float(look.get("hoch", 1.0)) + (0.15 if str(look.get("hut", "")) != "" else 0.0)
	return 1.1


func melden(x: float, z: float, yaw: float, code: int) -> void:
	ziel = Vector3(x, 0, z)
	ziel_yaw = yaw
	var p: String = Dienst.POSEN[code % 32]
	pose = p
	if figur:
		figur.setze(p)
		figur.halten(Dienst.TOOLS[clampi(code / 32, 0, Dienst.TOOLS.size() - 1)])


func sagt(t: String) -> void:
	blase = t
	blase_t = clampf(2.5 + t.length() * 0.05, 3.0, 8.0)


func _process(delta: float) -> void:
	blase_t -= delta
	_t += delta
	if not selbst:
		var d := Vector3(ziel.x - position.x, 0, ziel.z - position.z)
		if d.length() > 6.0:
			position = Vector3(ziel.x, 0, ziel.z)
		else:
			var k := 1.0 - exp(-delta * 9.0)
			position += d * k
			_v = lerpf(_v, d.length() * 9.0, 0.2)
		position.y = 0.42 if pose == "pranger" else Welt.hoehe(position.x, position.z)
		rotation.y = lerp_angle(rotation.y, ziel_yaw, 1.0 - exp(-delta * 11.0))
		if figur:
			figur.speed = 3.9 if pose == "run" else 1.6 if art != "spieler" else 2.4
	if _leib:
		var s := clampf(_v, 0.0, 5.0)
		var w := _t * (5.0 + s * 3.2)
		for i in _beine.size():
			_beine[i].rotation.x = sin(w + (PI if i in [0, 3] else 0.0)) * minf(0.75, s * 0.3)
		_leib.position.y = absf(sin(w)) * minf(0.07, s * 0.03)
		_leib.rotation.z = sin(w) * minf(0.1, s * 0.05) * (2.0 if art == "ente" else 1.0)
		if art == "huhn" and s < 0.3:
			_leib.rotation.x = -maxf(0.0, sin(_t * 2.3 + id)) * 0.5
