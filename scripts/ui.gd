extends CanvasLayer
## Menüs und Anzeigen, alles im Code gebaut.
## Phasen: menu (Verbinden), lobby (Warten), show (Sendung läuft), results (Auswertung).

@onready var game = $"../Game"
@onready var studio = $"../Studio"

var root: Control
var menu: Control
var lobby: Control
var hud: Control
var res_panel: Control
var chat: Control

var name_edit: LineEdit
var addr_edit: LineEdit
var status_lbl: Label
var lobby_list: RichTextLabel
var start_btn: Button
var lobby_wait: Label

var timer_lbl: Label
var quote_bar: ProgressBar
var quote_lbl: Label
var recipe_lbl: RichTextLabel
var hint_lbl: Label
var prompt_lbl: Label
var banner_lbl: Label
var tv_cam: Camera3D
var tv_title: Label
var tv_next: Label
var help_lbl: Label

var res_title: Label
var res_stars: Label
var res_text: RichTextLabel

var chat_log: RichTextLabel
var chat_edit: LineEdit
var _banner_t := 0.0


func _ready() -> void:
	if Net.dedicated:
		return
	root = Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var th := Theme.new()
	th.default_font_size = 20
	root.theme = th
	add_child(root)
	_build_menu()
	_build_lobby()
	_build_hud()
	_build_results()
	_build_chat()
	game.phase_changed.connect(_refresh)
	game.players_changed.connect(_refresh_lobby)
	game.status.connect(func(t): status_lbl.text = t)
	game.chat_received.connect(func(t): chat_log.append_text(t + "\n"))
	game.banner.connect(_show_banner)
	game.results.connect(_show_results)
	_refresh()


# ---------- Bauhilfen ----------

func _panel(bg := Color(0.09, 0.07, 0.14, 0.88)) -> PanelContainer:
	var p := PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.set_corner_radius_all(18)
	sb.set_content_margin_all(16)
	sb.border_color = Color(0, 0, 0, 0.9)
	sb.set_border_width_all(3)
	p.add_theme_stylebox_override("panel", sb)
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


func _fullrect(margin := 16) -> MarginContainer:
	var m := MarginContainer.new()
	m.set_anchors_preset(Control.PRESET_FULL_RECT)
	m.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for side in ["left", "right", "top", "bottom"]:
		m.add_theme_constant_override("margin_" + side, margin)
	root.add_child(m)
	return m


func _vbox(parent: Control, sep := 8) -> VBoxContainer:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", sep)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(v)
	return v


func _rich(min_size: Vector2) -> RichTextLabel:
	var r := RichTextLabel.new()
	r.bbcode_enabled = true
	r.fit_content = false
	r.scroll_following = true
	r.custom_minimum_size = min_size
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return r


# ---------- Menü ----------

func _build_menu() -> void:
	var c := CenterContainer.new()
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(c)
	menu = c
	var p := _panel()
	p.custom_minimum_size = Vector2(520, 0)
	c.add_child(p)
	var v := _vbox(p, 12)
	var t := _label("MUNCLER", 72, Color("ffd23f"))
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(t)
	var st := _label("LIVE AUF SENDUNG", 30, Color("ff4d6d"))
	st.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(st)
	var d := _label("Eine Kochshow, bei der nur zählt, was die Kamera sieht.\nHinter der Kamera darf es brennen.", 18, Color("e0e0ff"))
	d.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(d)
	v.add_child(_label("Dein Name", 16, Color("bbbbdd")))
	name_edit = LineEdit.new()
	name_edit.text = game.NAMES.pick_random()
	name_edit.max_length = 16
	v.add_child(name_edit)
	v.add_child(_label("Server", 16, Color("bbbbdd")))
	addr_edit = LineEdit.new()
	addr_edit.text = Net.default_url()
	v.add_child(addr_edit)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	v.add_child(h)
	var b1 := Button.new()
	b1.text = "Verbinden"
	b1.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b1.pressed.connect(func(): game.join(addr_edit.text.strip_edges(), name_edit.text))
	h.add_child(b1)
	if not OS.has_feature("web"):
		var b2 := Button.new()
		b2.text = "Selber hosten"
		b2.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b2.pressed.connect(func(): game.host_local(name_edit.text))
		h.add_child(b2)
	status_lbl = _label("", 16, Color("ffb3c1"))
	status_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	v.add_child(status_lbl)


# ---------- Lobby ----------

func _build_lobby() -> void:
	var m := _fullrect()
	lobby = m
	var v := _vbox(m)
	var p := _panel()
	p.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	p.custom_minimum_size = Vector2(460, 0)
	v.add_child(p)
	var inner := _vbox(p, 8)
	var t := _label("STUDIO – PROBE", 34, Color("ffd23f"))
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	inner.add_child(t)
	inner.add_child(_label("Rennt herum, werft Sachen, übt schon mal.", 16, Color("e0e0ff")))
	lobby_list = _rich(Vector2(420, 110))
	inner.add_child(lobby_list)
	start_btn = Button.new()
	start_btn.text = "Sendung starten!"
	start_btn.add_theme_font_size_override("font_size", 24)
	start_btn.pressed.connect(func(): game.request_start(); start_btn.release_focus())
	inner.add_child(start_btn)
	lobby_wait = _label("", 16, Color("bbbbdd"))
	inner.add_child(lobby_wait)


func _refresh_lobby() -> void:
	if lobby_list == null:
		return
	lobby_list.clear()
	var ids: Array = game.players.keys()
	ids.sort()
	for id in ids:
		var info: Dictionary = game.players[id]
		var col: String = Look.player_color(info["color"]).lightened(0.2).to_html(false)
		var extra := ""
		if id == game.leader:
			extra = "  (Regie)"
		if id == game.me():
			extra += "  ← du"
		lobby_list.append_text("[color=#%s]●[/color] %s %s – %s\n" % [col, game.esc(info["name"]), extra, Blob.HAT_NAMES[int(info["hat"]) % Blob.HAT_COUNT]])
	var is_leader: bool = game.leader == game.me()
	start_btn.visible = is_leader
	lobby_wait.text = "" if is_leader else "Warte, bis die Regie die Sendung startet …"


# ---------- HUD ----------

func _build_hud() -> void:
	var m := _fullrect(14)
	hud = m
	var v := _vbox(m)
	var top := HBoxContainer.new()
	top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(top)

	# links: Rezept und Zeit
	var left := _panel()
	left.mouse_filter = Control.MOUSE_FILTER_IGNORE
	left.custom_minimum_size = Vector2(340, 0)
	top.add_child(left)
	var lv := _vbox(left, 6)
	timer_lbl = _label("", 26, Color("ffd23f"))
	lv.add_child(timer_lbl)
	recipe_lbl = _rich(Vector2(310, 0))
	recipe_lbl.fit_content = true
	recipe_lbl.scroll_active = false
	lv.add_child(recipe_lbl)
	hint_lbl = _label("", 17, Color("ffb3c1"))
	hint_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	hint_lbl.custom_minimum_size = Vector2(310, 0)
	lv.add_child(hint_lbl)

	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	top.add_child(spacer)

	# Mitte: Einschaltquote
	var mid := _panel()
	mid.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mid.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	top.add_child(mid)
	var mv := _vbox(mid, 4)
	quote_lbl = _label("EINSCHALTQUOTE", 18, Color("caf0f8"))
	quote_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	mv.add_child(quote_lbl)
	quote_bar = ProgressBar.new()
	quote_bar.custom_minimum_size = Vector2(300, 26)
	quote_bar.show_percentage = false
	quote_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var fill := StyleBoxFlat.new()
	fill.bg_color = Color("72efdd")
	fill.set_corner_radius_all(8)
	quote_bar.add_theme_stylebox_override("fill", fill)
	var bg := StyleBoxFlat.new()
	bg.bg_color = Color(0, 0, 0, 0.5)
	bg.set_corner_radius_all(8)
	quote_bar.add_theme_stylebox_override("background", bg)
	mv.add_child(quote_bar)

	var spacer2 := Control.new()
	spacer2.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	spacer2.mouse_filter = Control.MOUSE_FILTER_IGNORE
	top.add_child(spacer2)

	# rechts: Live-Bild der TV-Kamera
	var right := _panel(Color(0.05, 0.03, 0.06, 0.92))
	right.mouse_filter = Control.MOUSE_FILTER_IGNORE
	top.add_child(right)
	var rv := _vbox(right, 4)
	tv_title = _label("", 18, Color("ff4d6d"))
	rv.add_child(tv_title)
	var svc := SubViewportContainer.new()
	svc.stretch = true
	svc.custom_minimum_size = Vector2(384, 216)
	svc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	rv.add_child(svc)
	var sv := SubViewport.new()
	sv.size = Vector2i(384, 216)
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	svc.add_child(sv)
	tv_cam = Camera3D.new()
	tv_cam.current = true
	sv.add_child(tv_cam)
	tv_next = _label("", 16, Color("e0e0ff"))
	rv.add_child(tv_next)

	# Mitte: Banner
	var sp := Control.new()
	sp.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sp.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(sp)
	banner_lbl = _label("", 34, Color.WHITE)
	banner_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	banner_lbl.add_theme_constant_override("outline_size", 12)
	v.add_child(banner_lbl)
	var sp2 := Control.new()
	sp2.custom_minimum_size = Vector2(0, 120)
	sp2.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(sp2)
	prompt_lbl = _label("", 22, Color("fff3b0"))
	prompt_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(prompt_lbl)
	help_lbl = _label("WASD laufen · Maus schauen · Leertaste springen\nE nehmen/ablegen · F/Klick werfen · Q naschen\nEnter Chat · Esc Maus frei",
		14, Color(1, 1, 1, 0.7))
	help_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	v.add_child(help_lbl)


func _show_banner(text: String, color: Color) -> void:
	banner_lbl.text = text
	banner_lbl.add_theme_color_override("font_color", color)
	banner_lbl.modulate.a = 1.0
	_banner_t = 3.0


# ---------- Auswertung ----------

func _build_results() -> void:
	var c := CenterContainer.new()
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(c)
	res_panel = c
	var p := _panel()
	p.custom_minimum_size = Vector2(560, 0)
	c.add_child(p)
	var v := _vbox(p, 10)
	res_title = _label("SENDESCHLUSS!", 48, Color("ffd23f"))
	res_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(res_title)
	res_stars = _label("", 30, Color("ffd23f"))
	res_stars.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(res_stars)
	res_text = _rich(Vector2(520, 220))
	v.add_child(res_text)
	var w := _label("Gleich geht's zurück ins Studio …", 16, Color("bbbbdd"))
	w.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(w)


func _show_results(data: Dictionary) -> void:
	var stars: int = data["stars"]
	res_stars.text = ["Abgesetzt! 0 von 3 Sternen", "1 von 3 Sternen", "2 von 3 Sternen", "3 von 3 Sternen – Kult!"][stars]
	res_text.clear()
	res_text.append_text("Durchschnittliche Einschaltquote: [b]%d%%[/b]\nGerichte serviert: [b]%d[/b]\n\n" % [int(data["avg"]), data["dishes"]])
	var top_snack := ""
	var top_n := 0
	for r in data["rows"]:
		var col: String = Look.player_color(r["color"]).lightened(0.2).to_html(false)
		res_text.append_text("[color=#%s]%s[/color]: %d genascht, %d× erwischt\n" % [col, game.esc(r["name"]), r["snacks"], r["caught"]])
		if r["snacks"] > top_n:
			top_n = r["snacks"]
			top_snack = r["name"]
	if top_n > 0:
		res_text.append_text("\n[color=#ffb703]Oberfresser: %s (%d Happen)[/color]" % [game.esc(top_snack), top_n])


# ---------- Chat ----------

func _build_chat() -> void:
	var m := _fullrect(14)
	chat = m
	var v := _vbox(m)
	var sp := Control.new()
	sp.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sp.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(sp)
	var p := _panel(Color(0.05, 0.04, 0.08, 0.6))
	p.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(p)
	var inner := _vbox(p, 4)
	chat_log = _rich(Vector2(380, 120))
	chat_log.add_theme_font_size_override("normal_font_size", 16)
	inner.add_child(chat_log)
	chat_edit = LineEdit.new()
	chat_edit.placeholder_text = "Enter: Chat schreiben"
	chat_edit.custom_minimum_size = Vector2(380, 0)
	chat_edit.max_length = 200
	chat_edit.text_submitted.connect(_on_chat)
	inner.add_child(chat_edit)


func _on_chat(text: String) -> void:
	if text.strip_edges() != "":
		game.send_chat(text)
	chat_edit.text = ""
	chat_edit.release_focus()
	if game.phase in ["lobby", "show"]:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED


# ---------- Ablauf ----------

func _refresh() -> void:
	var p: String = game.phase
	menu.visible = p == "menu"
	lobby.visible = p == "lobby"
	hud.visible = p in ["lobby", "show"]
	res_panel.visible = p == "results"
	chat.visible = p != "menu"
	if p == "menu" or p == "results":
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	_refresh_lobby()


func _unhandled_input(event: InputEvent) -> void:
	if Net.dedicated or game.phase == "menu":
		return
	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		if Input.mouse_mode != Input.MOUSE_MODE_CAPTURED:
			Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
			get_viewport().set_input_as_handled()
	elif event.is_action_pressed("ui_cancel"):
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	elif event is InputEventKey and event.pressed and event.keycode == KEY_ENTER and not chat_edit.has_focus():
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
		chat_edit.grab_focus()
		get_viewport().set_input_as_handled()


func _process(delta: float) -> void:
	if Net.dedicated or root == null:
		return
	var showing: bool = game.phase == "show"
	# Live-Bild
	var cam: Array = studio.cam_transform(game.prev_shot, game.shot, game.pan_t)
	tv_cam.global_transform = (cam[0] as Transform3D).translated_local(Vector3(0, 0, -0.8))
	tv_cam.fov = cam[1]
	tv_title.text = ("● LIVE – " if showing else "PROBE – ") + game.shot_name(game.shot)
	if game.next_in < 3.5:
		tv_next.text = "Kamera schwenkt gleich zu: %s (%d)" % [game.shot_name(game.next_shot), int(ceil(game.next_in))]
		tv_next.add_theme_color_override("font_color", Color("ffd23f"))
	else:
		tv_next.text = "Danach: %s" % game.shot_name(game.next_shot)
		tv_next.add_theme_color_override("font_color", Color("e0e0ff"))

	quote_bar.get_parent().get_parent().visible = showing
	timer_lbl.get_parent().get_parent().visible = showing
	if showing:
		var t := int(ceil(game.time_left))
		timer_lbl.text = "Sendezeit %d:%02d" % [t / 60, t % 60]
		quote_bar.value = game.quote
		quote_lbl.text = "EINSCHALTQUOTE %d%%" % int(game.quote)
		_update_recipe()
		_update_hints()
	prompt_lbl.text = game.prompt_text

	if _banner_t > 0.0:
		_banner_t -= delta
		banner_lbl.modulate.a = clampf(_banner_t, 0.0, 1.0)


func _update_recipe() -> void:
	var r: Dictionary = game.recipe_info()
	var need: Array = r["needs"].duplicate()
	var txt := "[b]Rezept: %s[/b]\n" % r["name"]
	var got: Array = []
	for k in game.pot_items:
		need.erase(k)
		got.append("[color=#80ed99]%s ✓[/color]" % Items.label(k))
	for k in need:
		got.append(Items.label(k))
	txt += ", ".join(got) + "\n"
	match game.pot_state:
		"cooking":
			txt += "[color=#ffd23f]Kocht … %d%%[/color]" % int(game.pot_progress * 100.0)
		"ready":
			txt += "[color=#ff7b00]Fertig! Auf die Servierplatte – wenn die Kamera hinschaut![/color]"
		_:
			txt += "Zutaten aus dem Backstage in den Topf!"
	recipe_lbl.clear()
	recipe_lbl.append_text(txt)


func _update_hints() -> void:
	var h: Array = game.hints
	var lines: Array = []
	if h.has("fire"):
		lines.append("Feuer im Bild! Löschen!")
	if h.has("mess"):
		lines.append("Unordnung im Bild!")
	if h.has("nohost"):
		lines.append("Niemand moderiert! Stell dich aufs rote X.")
	if h.has("host"):
		lines.append("Moderation läuft – sehr gut.")
	hint_lbl.text = "\n".join(lines)
