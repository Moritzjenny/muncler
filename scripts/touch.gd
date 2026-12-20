extends Control
## Bedienung mit den Fingern (Handy und Tablet). Am Computer gibt es diese Ebene nicht.
##   links unten ziehen    Daumen-Stick: gehen; weit hinausziehen: rennen
##   sonst ziehen          umsehen (mit zwei Fingern: Kamera näher oder weiter)
##   runde Knöpfe rechts   BENUTZEN (antippen), HALTEN (gedrückt halten), KONTROLLE (nur Aufpasser),
##                         HÜPFEN (Aufpasser: KAMERA, schaltet durch die Überwachungskameras)
## Die Knöpfe drücken dieselben Eingaben wie die Tasten E, F, R und Leertaste. Darum weiss der Rest
## des Spiels nichts von dieser Datei; nur die Laufrichtung geht direkt an die Figur (player.gd).

const STICK_R := 70.0          # Radius des Sticks (in Bildpunkten der Oberfläche)
const SPRINT_AT := 1.5         # so weit über den Rand hinausgezogen = rennen
const DEAD := 0.16
const LOOK_X := 0.0062
const LOOK_Y := 0.0042

var game
var enabled := true            # false, solange ein Menü darüber liegt

var _stick_id := -1            # eigene Nummer des Fingers auf dem Stick (-1: keiner), ebenso _look_id, _pinch_id
var _stick_origin := Vector2.ZERO
var _stick_pos := Vector2.ZERO
var _look_id := -1
var _pinch_id := -1
var _num_of := {}              # Kennung des Geräts -> eigene Nummer des Fingers (siehe _input)
var _pos := {}                 # Finger -> letzte Position
var _btn_of := {}              # Finger -> Knopf
var _release := {}             # Eingabe -> Zeitpunkt zum Loslassen (auch ein ganz kurzes Antippen zählt)
var _buttons := {}
var _font: Font


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_font = Look.font(true)
	_buttons = {
		"use": {"action": "use", "text": "BENUTZEN", "color": Look.YELLOW, "r": 38.0},
		"hold": {"action": "prank", "text": "HALTEN", "color": Look.PINK, "r": 38.0},
		"fire": {"action": "report", "text": "KONTROLLE", "color": Look.BLUE, "r": 38.0},
		"jump": {"action": "jump", "text": "HÜPFEN", "color": Look.BLUE, "r": 27.0},
	}
	for b in _buttons.values():
		b["pos"] = Vector2.ZERO
		b["on"] = false
		b["caption"] = ""
		b["dim"] = false
	if Net.touch_test:
		_self_test()


func _exit_tree() -> void:
	_drop_all()


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_WM_WINDOW_FOCUS_OUT:
		_drop_all()


## Alles loslassen (Menü geht auf, Tag vorbei, Fenster verliert den Fokus)
func _drop_all() -> void:
	for b in _buttons.values():
		if InputMap.has_action(b["action"]):
			Input.action_release(b["action"])
	_release.clear()
	_btn_of.clear()
	_pos.clear()
	_num_of.clear()
	_stick_id = -1
	_look_id = -1
	_pinch_id = -1
	if game != null and game.player != null:
		game.player.touch_move = Vector2.ZERO
		game.player.touch_sprint = false


func _portrait() -> bool:
	return size.y > size.x


func _layout() -> void:
	var x := size.x - 56.0
	var h := size.y
	_buttons["use"]["pos"] = Vector2(x, h - 108.0)
	_buttons["hold"]["pos"] = Vector2(x, h - 200.0)
	_buttons["fire"]["pos"] = Vector2(x, h - 292.0)
	_buttons["jump"]["pos"] = Vector2(x - 94.0, h - 56.0)


func _stick_home() -> Vector2:
	return Vector2(STICK_R + 44.0, size.y - STICK_R - 66.0)


func _in_stick_zone(p: Vector2) -> bool:
	return p.x < size.x * 0.5 and p.y > size.y * (0.5 if _portrait() else 0.36)


func _process(_delta: float) -> void:
	var day: bool = game.phase == "day" and game.player != null
	visible = day
	if not day or not enabled:
		if not _num_of.is_empty() or not _pos.is_empty() or not _release.is_empty() or _stick_id >= 0:
			_drop_all()
		for b in _buttons.values():
			b["on"] = false
		queue_redraw()
		return
	_layout()
	if game.busted:
		# Gefeuert: nur noch umsehen, bis die Figur zurück ist
		for b in _buttons.values():
			if b["on"]:
				Input.action_release(b["action"])
			b["on"] = false
		_release.clear()
		_stick_id = -1
		game.player.touch_move = Vector2.ZERO
		game.player.touch_sprint = false
		queue_redraw()
		return
	var parts: Array = game.prompt_parts()
	var use: Dictionary = _buttons["use"]
	use["on"] = parts[0] != ""
	use["caption"] = parts[0]
	var hold: Dictionary = _buttons["hold"]
	hold["on"] = parts[1] != ""
	hold["caption"] = parts[1]
	var fire: Dictionary = _buttons["fire"]
	fire["on"] = game.my_role == "guard"
	fire["dim"] = parts[2] == ""
	fire["caption"] = parts[2]
	var jb: Dictionary = _buttons["jump"]
	var guard: bool = game.my_role == "guard"
	if not _held("jump"):
		jb["action"] = "cams" if guard else "jump"
		jb["text"] = "KAMERA" if guard else "HÜPFEN"
	jb["on"] = guard or not game.player.sitting
	# Ein Knopf, der unter dem Finger verschwindet, wird losgelassen
	for id in _btn_of:
		var b: Dictionary = _buttons[_btn_of[id]]
		if not b["on"]:
			Input.action_release(b["action"])
	var now := Time.get_ticks_msec()
	for action in _release.keys():
		if now >= _release[action]:
			_release.erase(action)
			Input.action_release(action)
	# Daumen-Stick -> Laufrichtung
	var v := Vector2.ZERO
	var sprint := false
	if _stick_id >= 0:
		var d := (_stick_pos - _stick_origin) / STICK_R
		var l := d.length()
		if l > DEAD:
			v = d / l * clampf((l - DEAD) / (1.0 - DEAD), 0.0, 1.0)
			sprint = l > SPRINT_AT
	game.player.touch_move = v
	game.player.touch_sprint = sprint
	queue_redraw()


## Jedes Gerät nummeriert die Finger anders: Android zählt 0, 1, 2 …, das iPhone (Safari) zählt ab einer
## Zufallszahl hoch, die oft negativ ist. Darum bekommt hier jeder Finger eine eigene kleine Nummer
## (0, 1, 2 …); im Rest der Datei heisst -1 «kein Finger». Vorher galt ein Finger mit negativer
## Kennung als «kein Finger», und der Stick reagierte auf dem iPhone nicht.
func _input(event: InputEvent) -> void:
	if not visible or not enabled:
		return
	if event is InputEventScreenTouch:
		if event.pressed:
			_down(_new_number(event.index), event.position)
		elif _num_of.has(event.index):
			var id: int = _num_of[event.index]
			_num_of.erase(event.index)
			_up(id)
	elif event is InputEventScreenDrag and _num_of.has(event.index):
		_drag(_num_of[event.index], event.position)


## Eigene Nummer für einen Finger, der eben aufgesetzt hat: die kleinste freie
func _new_number(raw: int) -> int:
	if _num_of.has(raw):
		# Dieselbe Kennung setzt noch einmal auf: Das Loslassen davor ging verloren
		var old: int = _num_of[raw]
		_num_of.erase(raw)
		_up(old)
	var used := _num_of.values()
	var n := 0
	while used.has(n):
		n += 1
	_num_of[raw] = n
	return n


func _down(id: int, p: Vector2) -> void:
	_pos[id] = p
	for key in _buttons:
		var b: Dictionary = _buttons[key]
		if b["on"] and p.distance_to(b["pos"]) < b["r"] * 1.3:
			_btn_of[id] = key
			_release.erase(b["action"])
			Input.action_press(b["action"])
			return
	if _stick_id < 0 and _in_stick_zone(p) and not game.busted:
		_stick_id = id
		_stick_origin = Vector2(maxf(p.x, STICK_R + 12.0), minf(p.y, size.y - STICK_R - 12.0))
		_stick_pos = p
	elif _look_id < 0:
		_look_id = id
	elif _pinch_id < 0:
		_pinch_id = id


func _drag(id: int, p: Vector2) -> void:
	var before: Vector2 = _pos.get(id, p)
	_pos[id] = p
	var pl = game.player
	if id == _stick_id:
		_stick_pos = p
		# Der Stick wandert mit, wenn der Daumen weit hinauszieht
		var d := p - _stick_origin
		var far := d.length() - STICK_R * 2.1
		if far > 0.0:
			_stick_origin += d.normalized() * far
	elif id == _look_id or id == _pinch_id:
		if _look_id >= 0 and _pinch_id >= 0:
			# zwei Finger: auseinander = näher heran
			var other: int = _pinch_id if id == _look_id else _look_id
			var o: Vector2 = _pos.get(other, p)
			var d0 := before.distance_to(o)
			var d1 := p.distance_to(o)
			if d0 > 10.0 and d1 > 10.0:
				pl.spring.spring_length = clampf(pl.spring.spring_length * d0 / d1, pl.ZOOM_MIN, pl.ZOOM_MAX)
		else:
			var rel := p - before
			pl.cam_yaw -= rel.x * LOOK_X
			pl.cam_pitch = clampf(pl.cam_pitch - rel.y * LOOK_Y, pl.PITCH_MIN, pl.PITCH_MAX)


func _up(id: int) -> void:
	_pos.erase(id)
	if _btn_of.has(id):
		var b: Dictionary = _buttons[_btn_of[id]]
		_btn_of.erase(id)
		_release[b["action"]] = Time.get_ticks_msec() + 90
	elif id == _stick_id:
		_stick_id = -1
	elif id == _look_id:
		_look_id = _pinch_id
		_pinch_id = -1
	elif id == _pinch_id:
		_pinch_id = -1


func _held(key: String) -> bool:
	return _btn_of.values().has(key)


func _draw() -> void:
	if game == null or game.phase != "day" or game.player == null or not enabled or game.busted:
		return
	# Daumen-Stick
	var active := _stick_id >= 0
	var base := _stick_origin if active else _stick_home()
	var knob := base
	var l := 0.0
	if active:
		var d := (_stick_pos - _stick_origin) / STICK_R
		l = d.length()
		knob = base + d.limit_length(1.0) * STICK_R
	var a := 1.0 if active else 0.45
	var sprint := l > SPRINT_AT
	if active:
		draw_arc(base, STICK_R * SPRINT_AT, 0.0, TAU, 56, Color(Look.YELLOW if sprint else Look.WHITE, 0.9 if sprint else 0.35), 4.0, true)
	draw_circle(base, STICK_R, Color(Look.WHITE, 0.28 * a), true, -1.0, true)
	draw_arc(base, STICK_R, 0.0, TAU, 56, Color(Look.INK, 0.75 * a), 3.0, true)
	draw_circle(knob, 27.0, Color(Look.INK, 0.8 * a), true, -1.0, true)
	draw_circle(knob, 23.0, Color(Look.YELLOW if sprint else Look.WHITE, 0.95 * a), true, -1.0, true)
	if sprint:
		_text_c("RENNEN", base + Vector2(0, -STICK_R * SPRINT_AT - 12.0), 15, Look.YELLOW)
	elif not active:
		_text_c("GEHEN", base + Vector2(0, STICK_R + 22.0), 13, Color(Look.WHITE, 0.75))

	# Knöpfe mit Beschriftung links daneben
	for key in _buttons:
		var b: Dictionary = _buttons[key]
		if not b["on"]:
			continue
		var p: Vector2 = b["pos"]
		var r: float = b["r"]
		var held := _held(key)
		var alpha := 0.45 if b["dim"] else 0.96
		var col: Color = b["color"]
		if held:
			col = col.darkened(0.12)
			p += Vector2(0, 3)
		else:
			draw_circle(p + Vector2(0, 5), r, Color(Look.INK, alpha), true, -1.0, true)
		draw_circle(p, r, Color(col, alpha), true, -1.0, true)
		draw_arc(p, r, 0.0, TAU, 48, Color(Look.INK, alpha), 3.0, true)
		var fs := 11 if r < 30.0 else 13
		draw_string(_font, Vector2(p.x - r, p.y + fs * 0.36), b["text"], HORIZONTAL_ALIGNMENT_CENTER, r * 2.0, fs, Color(Look.INK, alpha))
		# Fortschritt beim Halten: ein Ring um den Knopf
		var ratio: float = game.me["hold"]
		if held and ratio > 0.0 and key != "use" and key != "jump":
			draw_arc(p, r + 8.0, -PI / 2, -PI / 2 + TAU * clampf(ratio, 0.0, 1.0), 48, Look.INK, 10.0, true)
			draw_arc(p, r + 8.0, -PI / 2, -PI / 2 + TAU * clampf(ratio, 0.0, 1.0), 48, Look.WHITE, 5.0, true)
		var cap: String = b["caption"]
		if cap != "":
			var w := minf(250.0, p.x - r - 26.0)
			var ts := _font.get_multiline_string_size(cap, HORIZONTAL_ALIGNMENT_RIGHT, w, 17)
			var at := Vector2(p.x - r - 12.0 - w, b["pos"].y - ts.y * 0.5 + _font.get_ascent(17))
			draw_multiline_string_outline(_font, at, cap, HORIZONTAL_ALIGNMENT_RIGHT, w, 17, 3, 7, Look.INK)
			draw_multiline_string(_font, at, cap, HORIZONTAL_ALIGNMENT_RIGHT, w, 17, 3, Look.YELLOW.lightened(0.25))


func _text_c(text: String, center: Vector2, fs: int, color: Color) -> void:
	var w := 200.0
	var at := Vector2(center.x - w * 0.5, center.y + fs * 0.36)
	draw_string_outline(_font, at, text, HORIZONTAL_ALIGNMENT_CENTER, w, fs, 6, Look.INK)
	draw_string(_font, at, text, HORIZONTAL_ALIGNMENT_CENTER, w, fs, color)


# ---------- Selbsttest (--touchtest): schickt Finger-Ereignisse wie ein echtes Handy ----------

# Der Test nummeriert die Finger wie ein iPhone: ab einer grossen negativen Zahl (siehe _input)
const TEST_ID0 := -1794967296


func _finger(id: int, p: Vector2, pressed: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = TEST_ID0 + id
	e.position = get_viewport().get_final_transform() * p
	e.pressed = pressed
	Input.parse_input_event(e)


func _slide(id: int, from: Vector2, to: Vector2) -> void:
	var e := InputEventScreenDrag.new()
	e.index = TEST_ID0 + id
	e.position = get_viewport().get_final_transform() * to
	e.relative = get_viewport().get_final_transform().basis_xform(to - from)
	Input.parse_input_event(e)


func _wait(secs: float) -> void:
	await get_tree().create_timer(secs).timeout


func _self_test() -> void:
	while game == null or game.phase != "day" or game.player == null:
		await _wait(0.3)
	await _wait(1.5)
	var pl = game.player
	var ok := true
	# 1. BENUTZEN antippen: aufstehen
	var use: Vector2 = _buttons["use"]["pos"]
	print("[Touchtest] Bild %s, sitzt %s, Knopf «%s»" % [size, pl.sitting, _buttons["use"]["caption"]])
	_finger(0, use, true)
	await _wait(0.06)
	_finger(0, use, false)
	await _wait(0.8)
	print("[Touchtest] aufstehen: %s" % ("ok" if not pl.sitting else "FEHLER"))
	ok = ok and not pl.sitting
	# 2. Stick: gehen, dann rennen
	var start: Vector3 = pl.global_position
	var s0 := Vector2(size.x * 0.2, size.y * 0.8)
	_finger(1, s0, true)
	await _wait(0.05)
	_slide(1, s0, s0 + Vector2(40, -30))
	await _wait(1.2)
	# (wie weit die Figur kommt, hängt davon ab, ob ein Pult im Weg steht: Es zählt, dass sie losläuft)
	var walked: float = pl.global_position.distance_to(start)
	var pushed: float = pl.touch_move.length()
	var ran_before: bool = pl.sprinting
	_slide(1, s0 + Vector2(40, -30), s0 + Vector2(95, -70))
	await _wait(0.6)
	var ran: bool = pl.sprinting
	# 3. gleichzeitig mit einem zweiten Finger umsehen und hüpfen
	var yaw: float = pl.cam_yaw
	var l0 := Vector2(size.x * 0.7, size.y * 0.3)
	_finger(2, l0, true)
	await _wait(0.05)
	_slide(2, l0, l0 + Vector2(80, 10))
	await _wait(0.1)
	_finger(2, l0 + Vector2(80, 10), false)
	var turned: float = absf(pl.cam_yaw - yaw)
	# (zwei Finger auseinanderziehen holt die Kamera näher; der Daumen bleibt dabei auf dem Stick)
	var zoom: float = pl.spring.spring_length
	var z0 := Vector2(size.x * 0.6, size.y * 0.3)
	var z1 := Vector2(size.x * 0.8, size.y * 0.3)
	_finger(5, z0, true)
	_finger(6, z1, true)
	await _wait(0.05)
	_slide(6, z1, z1 + Vector2(70, 0))
	await _wait(0.1)
	_finger(6, z1 + Vector2(70, 0), false)
	_finger(5, z0, false)
	var zoomed: float = zoom - pl.spring.spring_length
	pl.spring.spring_length = zoom
	var jump: Vector2 = _buttons["jump"]["pos"]
	_finger(3, jump, true)
	await _wait(0.05)
	_finger(3, jump, false)
	await _wait(0.25)
	var up: float = pl.global_position.y
	_finger(1, s0 + Vector2(95, -70), false)
	await _wait(0.5)
	var still: bool = pl.touch_move == Vector2.ZERO
	print("[Touchtest] gehen: %.1f m (%s), rennen: %s, umsehen: %.2f (%s), zwei Finger: %.1f m näher (%s), hüpfen: %.2f m (%s), loslassen: %s" % [
		walked, "ok" if walked > 0.3 and pushed > 0.5 and not ran_before else "FEHLER", "ok" if ran else "FEHLER",
		turned, "ok" if turned > 0.2 else "FEHLER", zoomed, "ok" if zoomed > 0.5 else "FEHLER",
		up, "ok" if up > 0.25 else "FEHLER", "ok" if still else "FEHLER"])
	ok = ok and walked > 0.3 and pushed > 0.5 and not ran_before and ran and turned > 0.2 and zoomed > 0.5 and up > 0.25 and still
	# 4. HALTEN: an ein Regal und etwas einstecken (nur Langfinger)
	if game.my_role == "thief":
		var shelves: Array = game.mall.by_kind["shelf"]
		var sp: Vector3 = Vector3.ZERO
		for sid in shelves:
			if int(game.mall.ITEMS[game.mall.spots[sid]["item"]]["vol"]) <= 2:
				sp = game.mall.spots[sid]["pos"]
				break
		pl.teleport(sp + Vector3(0, 0.1, 0), 0.0)
		await _wait(0.7)
		var hold: Dictionary = _buttons["hold"]
		print("[Touchtest] Knopf HALTEN: «%s»" % hold["caption"])
		_finger(4, hold["pos"], true)
		await _wait(0.8)
		var mid: float = game.me["hold"]
		await _wait(1.6)
		_finger(4, hold["pos"], false)
		await _wait(0.4)
		var done: bool = game.me["bag"].size() > 0
		print("[Touchtest] halten: Fortschritt %.2f, eingesteckt: %s" % [mid, "ok" if mid > 0.1 and done else "FEHLER"])
		ok = ok and mid > 0.1 and done
	print("[Touchtest] %s" % ("ALLES OK" if ok else "ES GAB FEHLER"))
	if Net.shot_path == "":
		get_tree().quit()
