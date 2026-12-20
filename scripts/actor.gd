extends Node3D
## Eine Figur, die nicht von diesem Rechner aus gesteuert wird: Kundschaft, Personal (NPC) oder
## ein Mitspieler. Der Server schickt Position und Zustand, die Figur gleitet weich dorthin.
## npc.gd baut darauf auf und ergänzt das Verhalten (läuft nur auf dem Server).

var blob: Blob
var yaw := 0.0
var vel := Vector3.ZERO
var sitting := false
var action := 0
var carrying := 0             # was sichtbar getragen wird (siehe carry_mesh)
var alarm := false            # hat die Diebstahlsicherung ausgelöst
var present := true
var puppet := true            # true: folgt den Daten vom Server
var net_pos := Vector3.ZERO
var net_yaw := 0.0
var shown := true             # false: steht in einem Raum, in den du gerade nicht hineinsiehst

## Laufende Server-Zeit (setzt game.gd). Figuren werden leicht verzögert gezeichnet, genau
## zwischen zwei bekannten Positionen: so laufen sie gleichmässig statt zu ruckeln.
static var net_clock := 0.0
const NET_DELAY := 0.11
var _buf: Array = []          # [[Zeit, Position, Blickrichtung], …]

var _mark: Label3D
var _mark_t := 0.0
var _react_t := 0.0
var _react_action := 0
var _carry_node: Node3D
var _carry_kind := 0
var _fresh := true
var _hop_t := 0.0
var _tag: Label3D
var _receipt: Label3D
var _alarm_lbl: Label3D
var _big := false


func setup_look(color: Color, acc: Array, acc_color: Color, big := false) -> void:
	_big = big
	blob = Blob.new()
	add_child(blob)
	blob.build(color, acc, acc_color)
	if big:
		blob.scale = Vector3.ONE * 1.15
	if Net.dedicated:
		return
	_mark = Look.label3d("", 120, Look.YELLOW)
	_mark.no_depth_test = true
	_mark.position.y = 2.4
	_mark.visible = false
	add_child(_mark)


## Umgezogen: gleiche Figur, neues Aussehen
func set_look(color: Color, acc: Array, acc_color: Color) -> void:
	if blob:
		remove_child(blob)
		blob.queue_free()
	blob = Blob.new()
	add_child(blob)
	blob.build(color, acc, acc_color)
	if _big:
		blob.scale = Vector3.ONE * 1.15
	_carry_node = null
	_carry_kind = -1


## Kleines Schild über dem Kopf (Name eines Teammitglieds oder «CHEF»)
func set_tag(text: String, color: Color) -> void:
	if Net.dedicated:
		return
	if _tag == null:
		_tag = Look.label3d(text, 44, color)
		_tag.position.y = 2.05
		add_child(_tag)
	_tag.text = text
	_tag.modulate = color
	_tag.visible = text != ""


## Kassenzettel über dem Kopf (sehen nur die Aufpasser)
func set_receipt(text: String) -> void:
	if Net.dedicated:
		return
	if _receipt == null:
		_receipt = Look.label3d("", 34, Color("f2efe9"))
		_receipt.position.y = 2.32
		_receipt.outline_size = 10
		add_child(_receipt)
	_receipt.text = text
	_receipt.visible = text != ""


func set_alarm(on: bool) -> void:
	if on == alarm:
		return
	alarm = on
	if Net.dedicated:
		return
	if _alarm_lbl == null:
		_alarm_lbl = Look.label3d("ALARM!", 70, Look.RED)
		_alarm_lbl.no_depth_test = true
		_alarm_lbl.position.y = 2.75
		add_child(_alarm_lbl)
	_alarm_lbl.visible = on


## Fragezeichen/Ausrufezeichen über dem Kopf
func mark(text: String, color: Color) -> void:
	if _mark == null:
		return
	_mark.text = text
	_mark.modulate = color
	_mark.visible = true
	_mark_t = 0.6


## Kurze Reaktion (lachen, erschrecken …), überlagert die normale Tätigkeit
func react(act: int, secs: float) -> void:
	if act == 8:   # Hüpfer
		_hop_t = 0.001
		if blob:
			blob.jump()
		return
	_react_action = act
	_react_t = secs
	if act == 6 and blob:
		blob.startle()


func set_present(on: bool) -> void:
	present = on
	visible = on and shown


func set_shown(on: bool) -> void:
	if on != shown:
		shown = on
		visible = present and shown


func net_apply(pos: Vector3, new_yaw: float, sit: bool, act: int, carry: int, is_present: bool, stamp := -1.0, alarmed := false) -> void:
	if stamp < 0.0:
		stamp = net_clock
	set_alarm(alarmed)
	sitting = sit
	action = act
	carrying = carry
	if is_present != present or _fresh or pos.distance_to(net_pos) > 4.0:
		set_present(is_present)
		position = pos
		yaw = new_yaw
		_fresh = false
		_buf.clear()
	if _buf.is_empty():
		_buf.append([stamp, pos, new_yaw])
	elif stamp > _buf[-1][0] and (pos != net_pos or new_yaw != net_yaw or stamp - _buf[-1][0] > 0.1):
		_buf.append([stamp, pos, new_yaw])
		if _buf.size() > 16:
			_buf.pop_front()
	net_pos = pos
	net_yaw = new_yaw


## Was man sichtbar trägt. code: Bit 0–1 Füllstand der Tasche (0 keine … 3 randvoll),
## Bit 2–3 Korb (0 keiner … 3 voll), Bit 4 ein grosser Karton (Fernseher) unter dem Arm.
## Hängt am Körper der Figur (dreht sich mit).
static func carry_mesh(code: int) -> Node3D:
	var n := Node3D.new()
	var bag_l := code & 3
	var bas_l := (code >> 2) & 3
	if bag_l > 0:
		# Einkaufstüte an der rechten Seite: je voller, desto dicker
		var k: float = [0.0, 0.75, 1.0, 1.3][bag_l]
		var bag := Look.part(n, Look.rbox(Vector3(0.34, 0.4, 0.2 * k + 0.04), 0.05), Color("d8c3a5"), Vector3(0.52, 0.42 + 0.04 * k, 0.05), Vector3(0, 0, 0.12), Vector3.ONE, true, false)
		bag.scale = Vector3(1.0, 0.75 + 0.25 * k, 1.0)
		Look.part(n, Look.box(Vector3(0.03, 0.22, 0.03)), Color("8a6550"), Vector3(0.5, 0.72 + 0.04 * k, 0.05), Vector3(0, 0, 0.12), Vector3.ONE, false, false)
		if bag_l == 3:
			# randvoll: oben schaut etwas heraus
			Look.part(n, Look.box(Vector3(0.12, 0.14, 0.1)), Look.BLUE, Vector3(0.5, 0.72, 0.02), Vector3(0, 0.3, 0.2), Vector3.ONE, false, false)
			Look.part(n, Look.box(Vector3(0.1, 0.18, 0.08)), Look.PINK, Vector3(0.62, 0.72, 0.1), Vector3(0, -0.4, -0.1), Vector3.ONE, false, false)
	if bas_l > 0:
		# Einkaufskorb an der linken Hand, mit bunter Ware
		var basket := Node3D.new()
		basket.position = Vector3(-0.55, 0.55, -0.12)
		n.add_child(basket)
		Look.part(basket, Look.box(Vector3(0.34, 0.2, 0.26)), Look.RED, Vector3.ZERO, Vector3.ZERO, Vector3.ONE, true, false)
		Look.part(basket, Look.box(Vector3(0.03, 0.2, 0.03)), Look.RED.darkened(0.2), Vector3(0, 0.18, 0), Vector3.ZERO, Vector3.ONE, false, false)
		var cols := [Look.YELLOW, Look.BLUE, Look.GREEN, Look.PURPLE, Look.ORANGE, Look.TEAL]
		for i in bas_l * 2:
			Look.part(basket, Look.box(Vector3(0.1, 0.1 + 0.03 * (i % 3), 0.09)), cols[i % cols.size()],
				Vector3(-0.1 + 0.1 * (i % 3), 0.1 + 0.06 * (i / 3), -0.05 + 0.1 * (i % 2)), Vector3.ZERO, Vector3.ONE, false, false)
	if code & 16 != 0:
		# grosser Karton vor dem Bauch
		Look.part(n, Look.rbox(Vector3(0.8, 0.55, 0.2), 0.03), Color("cdb48f"), Vector3(0, 0.85, -0.58), Vector3.ZERO, Vector3.ONE, true, false)
		Look.part(n, Look.box(Vector3(0.6, 0.36, 0.01)), Color("3a3946"), Vector3(0, 0.88, -0.69), Vector3.ZERO, Vector3.ONE, false, false)
	return n


func _process(delta: float) -> void:
	if Net.dedicated or blob == null:
		return
	if puppet:
		var prev := position
		var rt := net_clock - NET_DELAY
		while _buf.size() >= 2 and _buf[1][0] <= rt:
			_buf.pop_front()
		if _buf.size() >= 2 and _buf[0][0] <= rt:
			var a: Array = _buf[0]
			var b: Array = _buf[1]
			var f := clampf((rt - a[0]) / maxf(b[0] - a[0], 0.001), 0.0, 1.0)
			position = (a[1] as Vector3).lerp(b[1], f)
			yaw = lerp_angle(a[2], b[2], f)
		elif not _buf.is_empty():
			var k := 1.0 - exp(-14.0 * delta)
			position = position.lerp(_buf[0][1], k)
			yaw = lerp_angle(yaw, _buf[0][2], k)
		var raw := (position - prev) / maxf(delta, 0.001)
		vel = vel.lerp(raw, 1.0 - exp(-15.0 * delta))
	if _hop_t > 0.0:
		# Sprungbogen wie bei der Spielerfigur (nur sichtbar, die echte Position bleibt am Boden)
		_hop_t += delta
		var f := _hop_t / 0.66
		blob.position.y = maxf(0.0, 3.3 * f * (1.0 - f))
		if f >= 1.0:
			_hop_t = 0.0
			blob.position.y = 0.0
	if not visible:
		return
	var act := action
	if _react_t > 0.0:
		_react_t -= delta
		act = _react_action
	elif carrying & 16 != 0 and act == 0 and not sitting:
		act = 3
	if _mark_t > 0.0:
		_mark_t -= delta
		if _mark_t <= 0.0:
			_mark.visible = false
	blob.sitting = sitting
	blob.rotation.y = yaw
	blob.animate(delta, vel, position.y < 0.15 and _hop_t <= 0.0, act)
	if carrying != _carry_kind:
		_carry_kind = carrying
		if _carry_node:
			_carry_node.queue_free()
			_carry_node = null
		if carrying > 0:
			_carry_node = carry_mesh(carrying)
			blob.add_child(_carry_node)
