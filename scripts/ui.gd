extends CanvasLayer
## Menü, HUD (Uhr, Tagesplan, Verdacht, Punkte, Minikarte) und Feierabend-Auswertung.

@onready var game = $"../Game"
@onready var office = $"../Office"

var root: Control
var menu: Control
var hud: Control
var end_panel: Control

var clock_lbl: Label
var now_lbl: Label
var next_lbl: Label
var place_lbl: Label
var sus_bar: ProgressBar
var sus_lbl: Label
var points_lbl: Label
var carry_lbl: Label
var log_box: VBoxContainer
var prompt_lbl: Label
var hold_bar: ProgressBar
var banner_lbl: Label
var minimap: Control
var end_title: Label
var end_text: RichTextLabel
var _banner_t := 0.0


func _ready() -> void:
	root = Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var th := Theme.new()
	th.default_font_size = 20
	root.theme = th
	add_child(root)
	_build_menu()
	_build_hud()
	_build_end()
	game.phase_changed.connect(_refresh)
	game.banner.connect(_show_banner)
	game.log_added.connect(_add_log)
	_refresh()


# ---------- Bauhilfen ----------

func _panel(bg := Color(0.09, 0.08, 0.14, 0.85)) -> PanelContainer:
	var p := PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.set_corner_radius_all(16)
	sb.set_content_margin_all(14)
	sb.border_color = Color(0, 0, 0, 0.9)
	sb.set_border_width_all(3)
	p.add_theme_stylebox_override("panel", sb)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return p


func _label(text: String, size := 20, color := Color.WHITE) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	l.add_theme_constant_override("outline_size", 6)
	l.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.8))
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l


func _vbox(parent: Control, sep := 6) -> VBoxContainer:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", sep)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(v)
	return v


func _bar(color: Color, w := 260.0, h := 22.0) -> ProgressBar:
	var b := ProgressBar.new()
	b.custom_minimum_size = Vector2(w, h)
	b.show_percentage = false
	b.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var fill := StyleBoxFlat.new()
	fill.bg_color = color
	fill.set_corner_radius_all(8)
	b.add_theme_stylebox_override("fill", fill)
	var bg := StyleBoxFlat.new()
	bg.bg_color = Color(0, 0, 0, 0.5)
	bg.set_corner_radius_all(8)
	b.add_theme_stylebox_override("background", bg)
	return b


func _spacer(parent: Control, horizontal: bool) -> void:
	var s := Control.new()
	s.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if horizontal:
		s.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	else:
		s.size_flags_vertical = Control.SIZE_EXPAND_FILL
	parent.add_child(s)


# ---------- Menü ----------

func _build_menu() -> void:
	var c := CenterContainer.new()
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(c)
	menu = c
	var p := _panel()
	p.custom_minimum_size = Vector2(620, 0)
	c.add_child(p)
	var v := _vbox(p, 12)
	var t := _label("MUNCLER AG", 60, Color("ffd23f"))
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(t)
	var st := _label("Unauffällig Mist bauen", 28, Color("72efdd"))
	st.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(st)
	var d := RichTextLabel.new()
	d.bbcode_enabled = true
	d.fit_content = true
	d.custom_minimum_size = Vector2(580, 0)
	d.mouse_filter = Control.MOUSE_FILTER_IGNORE
	d.add_theme_font_size_override("normal_font_size", 17)
	d.add_theme_font_size_override("bold_font_size", 17)
	d.append_text("Du bist ein ganz normaler Angestellter der Muncler AG. [b]Ganz normal.[/b]\n\n"
		+ "• Halte dich an deinen [color=#ffd23f]Tagesplan[/color] (oben links), sonst fällst du auf.\n"
		+ "• Spiel heimlich Streiche: Furzkissen (Spind in der Garderobe), Salz in den Kaffee, "
		+ "Tacker in den Wackelpudding, Post-its, eine Überraschung auf dem Chefpult …\n"
		+ "• Streiche gehen los, wenn jemand reintappt. Bist du dann brav an deinem Platz: [color=#72efdd]Alibi ×2[/color].\n"
		+ "• Wenn dich jemand beim Vorbereiten, Rennen oder Springen sieht, steigt der [color=#ff4d6d]Verdacht[/color]. "
		+ "Besonders beim Chef (Krawatte, Brille, grau).\n\n"
		+ "[color=#bbbbdd]WASD gehen · Shift rennen · Maus schauen · Leertaste springen · E benutzen/sitzen · F halten: Streich · Esc Maus frei[/color]")
	v.add_child(d)
	var b := Button.new()
	b.text = "Arbeitstag beginnen"
	b.add_theme_font_size_override("font_size", 28)
	b.pressed.connect(func(): game.start_day(); b.release_focus())
	v.add_child(b)


# ---------- HUD ----------

func _build_hud() -> void:
	var m := MarginContainer.new()
	m.set_anchors_preset(Control.PRESET_FULL_RECT)
	m.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for side in ["left", "right", "top", "bottom"]:
		m.add_theme_constant_override("margin_" + side, 14)
	root.add_child(m)
	hud = m
	var v := _vbox(m)
	var top := HBoxContainer.new()
	top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(top)

	# links: Uhr und Tagesplan
	var left := _panel()
	left.custom_minimum_size = Vector2(380, 0)
	left.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	top.add_child(left)
	var lv := _vbox(left, 4)
	clock_lbl = _label("08:00", 40, Color("ffd23f"))
	lv.add_child(clock_lbl)
	now_lbl = _label("", 20, Color.WHITE)
	now_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	now_lbl.custom_minimum_size = Vector2(350, 0)
	lv.add_child(now_lbl)
	place_lbl = _label("", 18, Color("80ed99"))
	lv.add_child(place_lbl)
	next_lbl = _label("", 16, Color("bbbbdd"))
	lv.add_child(next_lbl)

	_spacer(top, true)

	# Mitte: Verdacht
	var mid := _panel()
	mid.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	top.add_child(mid)
	var mv := _vbox(mid, 4)
	sus_lbl = _label("VERDACHT", 18, Color("ffb3c1"))
	sus_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	mv.add_child(sus_lbl)
	sus_bar = _bar(Color("ff4d6d"), 320, 26)
	sus_bar.max_value = 100
	mv.add_child(sus_bar)

	_spacer(top, true)

	# rechts: Punkte, Tasche, Minikarte, Logbuch
	var right := _panel()
	right.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	top.add_child(right)
	var rv := _vbox(right, 4)
	points_lbl = _label("0 Punkte", 30, Color("72efdd"))
	points_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	rv.add_child(points_lbl)
	carry_lbl = _label("", 16, Color("ff8fab"))
	carry_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	rv.add_child(carry_lbl)
	minimap = Minimap.new()
	minimap.custom_minimum_size = Vector2(240, 170)
	minimap.game = game
	minimap.office = office
	rv.add_child(minimap)
	log_box = _vbox(rv, 2)

	_spacer(v, false)
	banner_lbl = _label("", 32, Color.WHITE)
	banner_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	banner_lbl.add_theme_constant_override("outline_size", 12)
	banner_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	v.add_child(banner_lbl)
	var gap := Control.new()
	gap.custom_minimum_size = Vector2(0, 90)
	gap.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(gap)
	prompt_lbl = _label("", 24, Color("fff3b0"))
	prompt_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(prompt_lbl)
	var hb := HBoxContainer.new()
	hb.alignment = BoxContainer.ALIGNMENT_CENTER
	hb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(hb)
	hold_bar = _bar(Color("ffd23f"), 300, 14)
	hold_bar.max_value = 1.0
	hb.add_child(hold_bar)
	var help := _label("WASD gehen · Shift rennen (auffällig) · Leertaste springen (auffällig) · E benutzen · F halten: Streich · Esc Maus frei",
		14, Color(1, 1, 1, 0.65))
	help.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(help)


func _show_banner(text: String, color: Color) -> void:
	banner_lbl.text = text
	banner_lbl.add_theme_color_override("font_color", color)
	banner_lbl.modulate.a = 1.0
	_banner_t = 3.5


func _add_log(text: String) -> void:
	var l := _label(text, 15, Color("e0e0ff"))
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	log_box.add_child(l)
	log_box.move_child(l, 0)
	while log_box.get_child_count() > 5:
		var last := log_box.get_child(log_box.get_child_count() - 1)
		log_box.remove_child(last)
		last.queue_free()


# ---------- Feierabend ----------

func _build_end() -> void:
	var c := CenterContainer.new()
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(c)
	end_panel = c
	var p := _panel()
	p.custom_minimum_size = Vector2(600, 0)
	c.add_child(p)
	var v := _vbox(p, 10)
	end_title = _label("", 56, Color("ffd23f"))
	end_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(end_title)
	end_text = RichTextLabel.new()
	end_text.bbcode_enabled = true
	end_text.fit_content = true
	end_text.custom_minimum_size = Vector2(560, 0)
	end_text.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(end_text)
	var b := Button.new()
	b.text = "Neuer Arbeitstag"
	b.add_theme_font_size_override("font_size", 26)
	b.pressed.connect(func(): _clear_log(); game.start_day(); b.release_focus())
	v.add_child(b)


func _clear_log() -> void:
	for ch in log_box.get_children():
		ch.queue_free()


func _fill_end() -> void:
	end_title.text = game.end_title
	end_title.add_theme_color_override("font_color", Color("ff4d6d") if game.end_title == "GEFEUERT!" else Color("ffd23f"))
	end_text.clear()
	end_text.append_text("%s\n\n[font_size=34][color=#72efdd]%d Punkte[/color][/font_size]\nTitel: [b]%s[/b]\n\n" % [game.end_reason, game.points, game.rank_title()])
	if game.pranks_done.is_empty():
		end_text.append_text("Keine Streiche. Sehr verdächtig unverdächtig.")
	for p in game.pranks_done:
		var extra := ""
		if p["alibi"]:
			extra += " · Alibi"
		if p["laughers"] > 0:
			extra += " · %d lachten" % p["laughers"]
		end_text.append_text("• %s → %s: [color=#72efdd]+%d[/color][color=#bbbbdd]%s[/color]\n" % [p["name"], p["victim"], p["pts"], extra])


# ---------- Ablauf ----------

func _refresh() -> void:
	var p: String = game.phase
	menu.visible = p == "menu"
	hud.visible = p == "day"
	end_panel.visible = p == "end"
	if p == "end":
		_fill_end()
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	elif p == "day":
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED


func _unhandled_input(event: InputEvent) -> void:
	if game.phase != "day":
		return
	if event is InputEventMouseButton and event.pressed and Input.mouse_mode != Input.MOUSE_MODE_CAPTURED:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
		get_viewport().set_input_as_handled()
	elif event.is_action_pressed("ui_cancel"):
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE


func _process(delta: float) -> void:
	if _banner_t > 0.0:
		_banner_t -= delta
		banner_lbl.modulate.a = clampf(_banner_t, 0.0, 1.0)
	if game.phase != "day":
		return
	var m := int(game.minute)
	clock_lbl.text = "%02d:%02d" % [m / 60, m % 60]
	var cur: Dictionary = game.current_entry(game.my_sched)
	now_lbl.text = "Jetzt: " + game.place_name(cur["kind"])
	var nxt: Dictionary = game.next_entry(game.my_sched)
	if nxt.is_empty():
		next_lbl.text = ""
	else:
		var nm := int(nxt["start"])
		next_lbl.text = "Danach %02d:%02d: %s" % [nm / 60, nm % 60, game.place_name(nxt["kind"])]
	if game.at_place:
		place_lbl.text = "Du bist am richtigen Ort."
		place_lbl.add_theme_color_override("font_color", Color("80ed99"))
	elif game.absent_t < game.ABSENCE_GRACE:
		place_lbl.text = "Nicht am Platz – noch %d s, bis es auffällt" % int(game.ABSENCE_GRACE - game.absent_t)
		place_lbl.add_theme_color_override("font_color", Color("ffd23f"))
	else:
		place_lbl.text = "Nicht am Platz – die Kollegen wundern sich!"
		place_lbl.add_theme_color_override("font_color", Color("ff4d6d"))
	sus_bar.value = game.suspicion
	if game.witnesses > 0:
		sus_lbl.text = "VERDACHT – %d %s dich!" % [game.witnesses, "sieht" if game.witnesses == 1 else "sehen"]
	elif game.boss_angry > 0.0:
		sus_lbl.text = "VERDACHT – der Chef sucht den Täter!"
	else:
		sus_lbl.text = "VERDACHT"
	points_lbl.text = "%d Punkte" % game.points
	match game.carrying:
		"cushion":
			carry_lbl.text = "In der Hand: Furzkissen"
		"stapler":
			carry_lbl.text = "In der Hand: Tacker"
		_:
			carry_lbl.text = ""
	prompt_lbl.text = game.prompt_text
	hold_bar.visible = game.hold_ratio > 0.0
	hold_bar.value = game.hold_ratio
	minimap.queue_redraw()


## Kleine Karte: Räume, dein Zielort (gelb), du (weiss), der Chef (rot)
class Minimap extends Control:
	var game
	var office

	func _to_map(x: float, z: float) -> Vector2:
		var s := size.x / 41.0
		return Vector2((x + 20.5) * s, (z + 14.5) * s)

	func _draw() -> void:
		if office == null or game == null or game.player == null:
			return
		var s := size.x / 41.0
		draw_rect(Rect2(Vector2.ZERO, Vector2(size.x, 29.0 * s)), Color(0, 0, 0, 0.45))
		var cur: Dictionary = game.current_entry(game.my_sched)
		var target_room := ""
		match cur["kind"]:
			"meetA":
				target_room = "Meetingraum A"
			"meetB":
				target_room = "Meetingraum B"
			"coffee", "snack", "chat":
				target_room = "Küche"
			"wc":
				target_room = "WC"
			"copy":
				target_room = "Kopierraum"
			"home":
				target_room = "Empfang"
		for r in office.ROOMS:
			var rect: Rect2 = office.ROOMS[r]
			var a := _to_map(rect.position.x, rect.position.y)
			var rr := Rect2(a, rect.size * s)
			var col: Color = office.ROOM_COLORS[r]
			col.a = 0.55
			draw_rect(rr.grow(-1.0), col)
			if r == target_room:
				draw_rect(rr.grow(-1.0), Color("ffd23f"), false, 3.0)
		if cur["kind"] == "desk":
			var dp: Vector3 = office.spots[game.my_desk_spot]["pos"]
			draw_circle(_to_map(dp.x, dp.z), 6.0, Color("ffd23f"))
		if game.boss and game.boss.visible:
			var b: Vector3 = game.boss.global_position
			draw_circle(_to_map(b.x, b.z), 5.0, Color("ff4d6d"))
		var p: Vector3 = game.player.global_position
		var pp := _to_map(p.x, p.z)
		draw_circle(pp, 5.5, Color.WHITE)
		var f := Vector2(-sin(game.player.face_yaw), -cos(game.player.face_yaw))
		draw_line(pp, pp + f * 11.0, Color.WHITE, 2.0)
