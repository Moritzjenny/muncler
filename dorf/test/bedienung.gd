extends Node
## Prüft die Bedienung mit simulierten Eingaben, ohne Grafik. Einmal mit Fingern, einmal mit Tastatur und Maus:
##   godot --headless --path . res://dorf/test/bedienung.tscn -- --touch
##   godot --headless --path . res://dorf/test/bedienung.tscn
const F1 := -1894732                # so seltsam nummeriert ein iPhone seine Finger
const F2 := -1894731
var s
var ui
var fehler := 0

func ok(b: bool, was: String) -> void:
	if not b: fehler += 1
	print("  ok     " if b else "  FEHLER ", was)

func warte(t: float) -> void:
	await get_tree().create_timer(t).timeout

## Ohne Grafik ist das Fenster winzig: Positionen der Oberfläche in Fensterpunkte umrechnen
func punkt(p: Vector2) -> Vector2:
	return get_viewport().get_final_transform() * p

func strecke(v: Vector2) -> Vector2:
	return get_viewport().get_final_transform().basis_xform(v)

func finger(i: int, p: Vector2, an: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = i
	e.position = punkt(p)
	e.pressed = an
	Input.parse_input_event(e)

func zieh(i: int, von: Vector2, nach: Vector2, n := 8) -> void:
	for k in n:
		var e := InputEventScreenDrag.new()
		e.index = i
		e.position = punkt(von.lerp(nach, (k + 1.0) / n))
		e.relative = strecke((nach - von) / n)
		Input.parse_input_event(e)
		await get_tree().process_frame

func tipp(p: Vector2, i := F1) -> void:
	finger(i, p, true)
	await warte(0.06)
	finger(i, p, false)
	await warte(0.1)

func taste(k: Key, an := true, zeichen := 0) -> void:
	var e := InputEventKey.new()
	e.keycode = k
	e.physical_keycode = k
	e.unicode = zeichen
	e.pressed = an
	Input.parse_input_event(e)

func druck(k: Key) -> void:
	taste(k)
	await warte(0.05)
	taste(k, false)
	await warte(0.1)

func maus(p: Vector2, an: bool) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = MOUSE_BUTTON_LEFT
	e.position = punkt(p)
	e.global_position = e.position
	e.pressed = an
	Input.parse_input_event(e)

func klick(p: Vector2) -> void:
	maus(p, true)
	await warte(0.05)
	maus(p, false)
	await warte(0.1)

func knopf(text: String) -> Vector2:
	for b in ui.find_children("*", "Button", true, false):
		if b.is_visible_in_tree() and b.text.begins_with(text):
			return b.get_global_rect().get_center()
	return Vector2(-1, -1)

func _ready() -> void:
	s = load("res://muncler.tscn").instantiate()
	s.mein_name = "Test"
	add_child(s)
	s.mein_name = "Test"
	ui = s.ui
	await warte(0.2)
	var drauf := Callable(self, "tipp") if Net.touch else Callable(self, "klick")
	await drauf.call(knopf("Allein üben"))
	await warte(0.4)
	ok(s.phase == "dorf", "«Allein üben» führt ins Dorf")
	if ui._art == "hilfe":
		await drauf.call(knopf("Los geht"))
	ok(ui._art == "", "Willkommen lässt sich schliessen")
	s.dienst.spieler[1]["pos"] = Vector3(0, 0, 20)
	s.held.position = Vector3(0, 0, 20)
	s.yaw = 0.0
	var a: Vector3 = s.held.position
	if Net.touch:
		var m: Vector2 = ui._stick_ort()
		finger(F1, m, true)
		await zieh(F1, m, m + Vector2(0, 55))
		await warte(0.8)
		ok(s.held.position.z > a.z + 1.2, "Stick: gehen (%.1f m)" % (s.held.position.z - a.z))
		var y: float = s.yaw
		finger(F2, Vector2(900, 250), true)
		await zieh(F2, Vector2(900, 250), Vector2(700, 250))
		ok(absf(s.yaw - y) > 0.3, "mit zweitem Finger umsehen, während man geht")
		finger(F2, Vector2(700, 250), false)
		finger(F1, m + Vector2(0, 55), false)
		await warte(0.4)
		a = s.held.position
		await warte(0.4)
		ok(s.held.position.distance_to(a) < 0.1, "loslassen: bleibt stehen")
		var ab: float = s.abstand
		finger(F1, Vector2(600, 250), true)
		finger(F2, Vector2(700, 250), true)
		await zieh(F2, Vector2(700, 250), Vector2(850, 250))
		ok(s.abstand < ab - 0.3, "zwei Finger auseinander: näher heran")
		finger(F1, Vector2(600, 250), false)
		finger(F2, Vector2(850, 250), false)
		await warte(0.1)
	else:
		taste(KEY_S)
		await warte(0.8)
		taste(KEY_S, false)
		ok(s.held.position.z > a.z + 1.2, "S: rückwärts gehen (%.1f m)" % (s.held.position.z - a.z))
		for k in [[KEY_I, "tasche"], [KEY_K, "koennen"], [KEY_G, "geruechte"], [KEY_R, "rang"]]:
			await druck(k[0])
			ok(ui._art == k[1], "Taste %s öffnet %s" % [OS.get_keycode_string(k[0]), k[1]])
		await druck(KEY_ESCAPE)
		ok(ui._art == "", "Esc schliesst")
		await druck(KEY_ENTER)
		ok(ui.tippt(), "Enter: Chat")
		for z in "wasd":
			taste(z.to_upper().unicode_at(0) as Key, true, z.unicode_at(0))
			taste(z.to_upper().unicode_at(0) as Key, false)
		a = s.held.position
		await warte(0.3)
		ok(s.held.position.distance_to(a) < 0.1, "beim Tippen läuft die Figur nicht los")
		ui._chat_los("hallo")
		await warte(0.2)
		ok(s.held.blase == "hallo" and not ui.tippt(), "Gesagtes erscheint als Sprechblase")
		var y: float = s.yaw
		maus(Vector2(600, 300), true)
		for i in 6:
			var e := InputEventMouseMotion.new()
			e.position = punkt(Vector2(600 - i * 30, 300))
			e.relative = strecke(Vector2(-30, 0))
			Input.parse_input_event(e)
			await get_tree().process_frame
		maus(Vector2(450, 300), false)
		await warte(0.1)
		ok(absf(s.yaw - y) > 0.3, "Maus ziehen: umsehen")
	# für beide gleich: auf den Boden, auf Plätze und Leute tippen
	s.yaw = 0.0
	await warte(0.3)
	a = s.held.position
	await drauf.call(Vector2(820, 560))
	await warte(0.8)
	ok(s.held.position.distance_to(a) > 0.8, "auf den Boden tippen: geht dorthin")
	var r: Rect2 = ui._slot_feld()
	await drauf.call(r.position + Vector2(5 * 68 + 30, 30))
	ok(ui._art == "tasche", "Platz 6 öffnet die Tasche")
	await drauf.call(r.position + Vector2(30, 30))
	await warte(0.3)
	ok(not s._weg.is_empty(), "Platz 1 schickt die Figur zum nächsten Baum")
	s._weg.clear()
	for w in s.leute.values():
		if w.wer == "runa":
			var p: Vector3 = s.welt.schieben(w.position + Vector3(2.0, 0, 1.0), 0.4)
			s.dienst.spieler[1]["pos"] = p
			s.held.position = p
	await warte(0.5)
	ok(str(s.nahes.get("typ", "")) == "wesen", "neben Runa: Hinweis erscheint")
	if Net.touch:
		await tipp(ui._tat_ort())
	else:
		await druck(KEY_E)
	await warte(0.3)
	ok(ui._art in ["laden", "reden"], "ansprechen öffnet ein Fenster (%s)" % ui._art)
	print("FERTIG, Fehler: ", fehler)
	get_tree().quit(1 if fehler else 0)
