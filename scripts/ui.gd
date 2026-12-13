extends CanvasLayer
## Alles, was flach über dem Spiel liegt: Menü, Lobby, Anzeigen im Spiel
## (Uhr, Tagesplan, Verdacht, Punkte, Minikarte) und die Rangliste am Feierabend.
## Gleicher Look wie die Welt: weisse runde Tafeln, dunkler Rand, Bonbonfarben.

@onready var game = $"../Game"
@onready var office = $"../Office"

const SETTINGS := "user://einstellungen.cfg"

var root: Control
var menu: Control
var connecting: Control
var lobby: Control
var hud: Control
var end_panel: Control

var name_edit: LineEdit
var url_edit: LineEdit
var msg_lbl: Label
var roster_box: VBoxContainer
var lobby_hint: Label
var lobby_title: Label
var lobby_start: Button
var invite_box: Control
var invite_lbl: Label
var code_edit: LineEdit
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
var click_lbl: Label
var mute_lbl: Label
var minimap: Control
var end_title: Label
var end_text: RichTextLabel
var end_again: Button
var _banner_t := 0.0


func _ready() -> void:
	if Net.dedicated:
		set_process(false)
		return
	root = Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var th := Theme.new()
	th.default_font = Look.font(false)
	th.default_font_size = 20
	root.theme = th
	add_child(root)
	_build_menu()
	_build_connecting()
	_build_lobby()
	_build_hud()
	_build_end()
	game.phase_changed.connect(_refresh)
	game.banner.connect(_show_banner)
	game.log_added.connect(_add_log)
	game.roster_changed.connect(_fill_roster)
	game.net_message.connect(func(t): msg_lbl.text = t)
	Sfx.mute_changed.connect(func(m): mute_lbl.text = "[M] Ton ein" if m else "[M] Ton aus")
	_refresh()


# ======================================================================
# Bauteile
# ======================================================================

func _box(bg: Color, radius := 22, border := 3, bottom := 7, margin := 16) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.set_corner_radius_all(radius)
	sb.set_content_margin_all(margin)
	sb.border_color = Look.INK
	sb.set_border_width_all(border)
	sb.border_width_bottom = bottom
	sb.anti_aliasing = true
	return sb


func _panel(bg := Look.WHITE) -> PanelContainer:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _box(bg))
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return p


## Schrift auf einer Tafel (dunkel, ohne Rand)
func _label(text: String, size := 20, color := Look.INK, bold := false) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_override("font", Look.font(bold))
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l


## Schrift direkt über dem Spiel (hell, mit dunklem Rand)
func _float(text: String, size := 24, color := Look.WHITE) -> Label:
	var l := _label(text, size, color, true)
	l.add_theme_constant_override("outline_size", int(size * 0.38))
	l.add_theme_color_override("font_outline_color", Look.INK)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	return l


func _button(text: String, color: Color, size := 26) -> Button:
	var b := Button.new()
	b.text = text
	b.add_theme_font_override("font", Look.font(true))
	b.add_theme_font_size_override("font_size", size)
	for c in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]:
		b.add_theme_color_override(c, Look.INK)
	b.add_theme_stylebox_override("normal", _box(color, 18, 3, 7, 12))
	b.add_theme_stylebox_override("hover", _box(color.lightened(0.25), 18, 3, 7, 12))
	var pressed := _box(color.darkened(0.08), 18, 3, 3, 12)
	pressed.content_margin_top = 16
	pressed.content_margin_bottom = 8
	pressed.expand_margin_top = -4
	b.add_theme_stylebox_override("pressed", pressed)
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	b.focus_mode = Control.FOCUS_NONE
	b.pressed.connect(func(): Sfx.play("click"))
	return b


func _edit(placeholder: String, max_len: int) -> LineEdit:
	var e := LineEdit.new()
	e.placeholder_text = placeholder
	e.max_length = max_len
	e.add_theme_font_override("font", Look.font(false))
	e.add_theme_font_size_override("font_size", 24)
	e.add_theme_color_override("font_color", Look.INK)
	e.add_theme_color_override("font_placeholder_color", Color(Look.INK, 0.4))
	e.add_theme_color_override("caret_color", Look.INK)
	e.add_theme_stylebox_override("normal", _box(Color("f1ebfb"), 16, 3, 3, 10))
	e.add_theme_stylebox_override("focus", _box(Color("fff6cf"), 16, 3, 3, 10))
	return e


func _vbox(parent: Control, sep := 6) -> VBoxContainer:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", sep)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(v)
	return v


func _hbox(parent: Control, sep := 10) -> HBoxContainer:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", sep)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(h)
	return h


func _bar(color: Color, w := 260.0, h := 22.0) -> ProgressBar:
	var b := ProgressBar.new()
	b.custom_minimum_size = Vector2(w, h)
	b.show_percentage = false
	b.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var fill := StyleBoxFlat.new()
	fill.bg_color = color
	fill.set_corner_radius_all(int(h / 2))
	fill.border_color = Look.INK
	fill.set_border_width_all(3)
	b.add_theme_stylebox_override("fill", fill)
	var bg := StyleBoxFlat.new()
	bg.bg_color = Color("e6def5")
	bg.set_corner_radius_all(int(h / 2))
	bg.border_color = Look.INK
	bg.set_border_width_all(3)
	b.add_theme_stylebox_override("background", bg)
	return b


func _spacer(parent: Control, horizontal: bool, min_size := 0.0) -> void:
	var s := Control.new()
	s.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if horizontal:
		s.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		s.custom_minimum_size.x = min_size
	else:
		s.size_flags_vertical = Control.SIZE_EXPAND_FILL
		s.custom_minimum_size.y = min_size
	parent.add_child(s)


func _rich(width: float, size := 18) -> RichTextLabel:
	var d := RichTextLabel.new()
	d.bbcode_enabled = true
	d.fit_content = true
	d.custom_minimum_size = Vector2(width, 0)
	d.mouse_filter = Control.MOUSE_FILTER_IGNORE
	d.add_theme_font_override("normal_font", Look.font(false))
	d.add_theme_font_override("bold_font", Look.font(true))
	d.add_theme_font_size_override("normal_font_size", size)
	d.add_theme_font_size_override("bold_font_size", size)
	d.add_theme_color_override("default_color", Look.INK)
	return d


func _center() -> CenterContainer:
	var c := CenterContainer.new()
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(c)
	return c


func _title(parent: Control) -> void:
	var t := _float("MUNCLER AG", 84, Look.YELLOW)
	parent.add_child(t)
	var st := _float("unauffällig Mist bauen", 30, Look.WHITE)
	parent.add_child(st)


# ======================================================================
# Menü
# ======================================================================

func _build_menu() -> void:
	menu = _center()
	var v := _vbox(menu, 4)
	_title(v)
	_spacer(v, false, 10)
	var p := _panel()
	p.custom_minimum_size = Vector2(640, 0)
	v.add_child(p)
	var pv := _vbox(p, 12)
	var d := _rich(600, 18)
	d.append_text("Du bist ein ganz normaler Angestellter. [b]Ganz normal.[/b] Halte dich an deinen "
		+ "Tagesplan, spiel heimlich Streiche und lass dich nicht erwischen. Alle Figuren sehen gleich aus: "
		+ "Wer ist Kollege, wer ein Mitspieler? [b]Verpetze[/b] die anderen, bevor sie dich verpetzen.")
	pv.add_child(d)
	var row := _hbox(pv)
	row.add_child(_label("Dein Name", 22, Look.INK, true))
	name_edit = _edit("Neuling", 14)
	name_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(name_edit)
	var cfg := ConfigFile.new()
	if cfg.load(SETTINGS) == OK:
		name_edit.text = cfg.get_value("spieler", "name", "")

	var invited := Net.invite_code()
	var online := _button("Online spielen" if invited == "" else "Ins Büro %s eintreten" % invited, Look.PINK, 30)
	online.pressed.connect(func(): _save_name(); _clear_log(); game.play_online(name_edit.text, invited))
	pv.add_child(online)
	# Mit Freunden: eigenes Büro eröffnen (gibt einen Link zum Teilen) oder mit Code eintreten
	var prow := _hbox(pv)
	var own := _button("Privates Büro eröffnen", Look.PURPLE, 20)
	own.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	own.pressed.connect(func(): _save_name(); _clear_log(); game.play_online(name_edit.text, "", true))
	prow.add_child(own)
	code_edit = _edit("Code", 8)
	code_edit.custom_minimum_size = Vector2(120, 0)
	code_edit.add_theme_font_size_override("font_size", 20)
	prow.add_child(code_edit)
	var enter := _button("Eintreten", Look.YELLOW, 20)
	enter.pressed.connect(func():
		_save_name()
		if Net.clean_code(code_edit.text) == "":
			msg_lbl.text = "Gib den Code ein, den du bekommen hast."
		else:
			_clear_log()
			game.play_online(name_edit.text, code_edit.text))
	prow.add_child(enter)
	var solo := _button("Allein üben", Look.BLUE, 24)
	solo.pressed.connect(func(): _save_name(); _clear_log(); game.play_solo(name_edit.text))
	pv.add_child(solo)
	if Net.can_host():
		var row2 := _hbox(pv)
		var host := _button("Selber hosten", Look.GREEN, 20)
		host.pressed.connect(func(): _save_name(); game.host_game(name_edit.text))
		row2.add_child(host)
		url_edit = _edit("ws://localhost:9080", 80)
		url_edit.text = Net.default_url()
		url_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		url_edit.add_theme_font_size_override("font_size", 18)
		row2.add_child(url_edit)
		var join := _button("Beitreten", Look.YELLOW, 20)
		join.pressed.connect(func(): _save_name(); game.join_game(url_edit.text, name_edit.text))
		row2.add_child(join)
	msg_lbl = _label("", 18, Look.RED.darkened(0.25), true)
	msg_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	msg_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	pv.add_child(msg_lbl)
	var keys := _label("WASD gehen · Maus schauen · Shift rennen · Leertaste springen · E benutzen · F Streich · R verpetzen · M Ton",
		15, Color(Look.INK, 0.6))
	keys.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	pv.add_child(keys)
	var note := _label("Für die Auswertung speichern wir Spitznamen und Spielereignisse – keine IP-Adressen.", 13, Color(Look.INK, 0.45))
	note.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	pv.add_child(note)


func _save_name() -> void:
	msg_lbl.text = ""
	var cfg := ConfigFile.new()
	cfg.set_value("spieler", "name", name_edit.text)
	cfg.save(SETTINGS)


func _build_connecting() -> void:
	connecting = _center()
	var p := _panel()
	connecting.add_child(p)
	var v := _vbox(p, 14)
	var l := _label("Verbinde mit dem Büro …", 30, Look.INK, true)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(l)
	var b := _button("Abbrechen", Look.YELLOW, 22)
	b.pressed.connect(func(): game.leave())
	v.add_child(b)


# ======================================================================
# Lobby
# ======================================================================

func _build_lobby() -> void:
	lobby = _center()
	var v := _vbox(lobby, 4)
	_title(v)
	_spacer(v, false, 10)
	var p := _panel()
	p.custom_minimum_size = Vector2(520, 0)
	v.add_child(p)
	var pv := _vbox(p, 12)
	lobby_title = _label("Wer ist heute im Büro?", 28, Look.INK, true)
	lobby_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	pv.add_child(lobby_title)
	roster_box = _vbox(pv, 6)
	# Privates Büro: Link zum Weitergeben
	var ip := PanelContainer.new()
	ip.add_theme_stylebox_override("panel", _box(Look.PURPLE.lightened(0.6), 14, 3, 3, 10))
	pv.add_child(ip)
	invite_box = ip
	var iv := _vbox(ip, 6)
	invite_lbl = _label("", 18, Look.INK, true)
	invite_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	iv.add_child(invite_lbl)
	var copy := _button("Link kopieren", Look.PURPLE, 18)
	copy.pressed.connect(func():
		var link := Net.invite_link(game.office_code)
		DisplayServer.clipboard_set(link)
		if OS.has_feature("web"):
			JavaScriptBridge.eval("navigator.clipboard && navigator.clipboard.writeText(%s)" % JSON.stringify(link))
		copy.text = "Kopiert!"
		get_tree().create_timer(1.5).timeout.connect(func(): copy.text = "Link kopieren"))
	iv.add_child(copy)
	lobby_hint = _label("", 17, Color(Look.INK, 0.65))
	lobby_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lobby_hint.autowrap_mode = TextServer.AUTOWRAP_WORD
	lobby_hint.custom_minimum_size = Vector2(480, 0)
	pv.add_child(lobby_hint)
	lobby_start = _button("Arbeitstag starten", Look.PINK, 30)
	lobby_start.pressed.connect(func(): _clear_log(); game.request_start())
	pv.add_child(lobby_start)
	var back := _button("Zurück", Look.YELLOW, 20)
	back.pressed.connect(func(): game.leave())
	pv.add_child(back)


func _fill_roster() -> void:
	for ch in roster_box.get_children():
		ch.queue_free()
	var i := 0
	for r in game.roster:
		var row := PanelContainer.new()
		row.add_theme_stylebox_override("panel", _box(Look.CANDY[i % Look.CANDY.size()].lightened(0.55), 14, 3, 3, 8))
		roster_box.add_child(row)
		var txt: String = r[1] + ("  (du)" if r[0] == game.my_slot else "")
		var l := _label(txt, 22, Look.INK, true)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		row.add_child(l)
		i += 1
	var n: int = game.roster.size()
	invite_box.visible = game.office_code != ""
	lobby_start.visible = not game.public_office
	lobby_title.text = "Gleich geht es los" if game.public_office else "Wer ist heute im Büro?"
	if game.office_code != "":
		invite_lbl.text = "Privates Büro · Code %s\n%s" % [game.office_code, Net.invite_link(game.office_code)]
	if game.public_office:
		lobby_hint.text = "Der nächste Arbeitstag beginnt in wenigen Sekunden …"
	elif n <= 1:
		lobby_hint.text = "Du bist allein hier. Schick den Link an Freunde – oder öffne die Seite in einem zweiten Fenster."
	else:
		lobby_hint.text = "%d Spieler bereit. Wer später kommt, steigt einfach mitten im Tag ein." % n


# ======================================================================
# Anzeigen im Spiel
# ======================================================================

func _build_hud() -> void:
	var m := MarginContainer.new()
	m.set_anchors_preset(Control.PRESET_FULL_RECT)
	m.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for side in ["left", "right", "top", "bottom"]:
		m.add_theme_constant_override("margin_" + side, 14)
	root.add_child(m)
	hud = m
	var v := _vbox(m)
	var top := _hbox(v)

	# links: Uhr und Tagesplan
	var left := _panel()
	left.custom_minimum_size = Vector2(370, 0)
	left.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	top.add_child(left)
	var lv := _vbox(left, 2)
	clock_lbl = _label("08:00", 44, Look.INK, true)
	lv.add_child(clock_lbl)
	now_lbl = _label("", 21, Look.INK, true)
	now_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	now_lbl.custom_minimum_size = Vector2(336, 0)
	lv.add_child(now_lbl)
	place_lbl = _label("", 17, Look.GREEN.darkened(0.35), true)
	place_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	place_lbl.custom_minimum_size = Vector2(336, 0)
	lv.add_child(place_lbl)
	next_lbl = _label("", 16, Color(Look.INK, 0.6))
	lv.add_child(next_lbl)

	_spacer(top, true)

	# Mitte: Verdacht
	var mid := _panel()
	mid.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	top.add_child(mid)
	var mv := _vbox(mid, 6)
	sus_lbl = _label("VERDACHT", 18, Look.INK, true)
	sus_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	mv.add_child(sus_lbl)
	sus_bar = _bar(Look.RED, 320, 28)
	sus_bar.max_value = 100
	mv.add_child(sus_bar)

	_spacer(top, true)

	# rechts: Punkte, Tasche, Minikarte, Logbuch
	var right := _panel()
	right.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	top.add_child(right)
	var rv := _vbox(right, 4)
	points_lbl = _label("0 Punkte", 32, Look.INK, true)
	points_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	rv.add_child(points_lbl)
	carry_lbl = _label("", 17, Look.PINK.darkened(0.2), true)
	carry_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	rv.add_child(carry_lbl)
	minimap = Minimap.new()
	minimap.custom_minimum_size = Vector2(246, 174)
	minimap.game = game
	minimap.office = office
	minimap.size_flags_horizontal = Control.SIZE_SHRINK_END
	rv.add_child(minimap)
	log_box = _vbox(rv, 2)
	mute_lbl = _label("[M] Ton aus", 14, Color(Look.INK, 0.5))
	mute_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	rv.add_child(mute_lbl)

	_spacer(v, false)
	banner_lbl = _float("", 34)
	banner_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	v.add_child(banner_lbl)
	_spacer(v, false, 70)
	click_lbl = _float("Klick ins Spiel, um dich umzusehen", 20, Look.YELLOW)
	v.add_child(click_lbl)
	prompt_lbl = _float("", 25, Look.YELLOW)
	v.add_child(prompt_lbl)
	var hb := _hbox(v)
	hb.alignment = BoxContainer.ALIGNMENT_CENTER
	hold_bar = _bar(Look.YELLOW, 300, 20)
	hold_bar.max_value = 1.0
	hb.add_child(hold_bar)
	var help := _float("WASD gehen · Shift rennen (auffällig) · Leertaste springen (auffällig) · E benutzen · F halten: Streich · R halten: verpetzen · Esc Maus frei",
		15, Look.WHITE)
	v.add_child(help)


func _show_banner(text: String, color: Color) -> void:
	banner_lbl.text = text
	banner_lbl.add_theme_color_override("font_color", color.lightened(0.2))
	banner_lbl.modulate.a = 1.0
	_banner_t = 4.0


func _add_log(text: String) -> void:
	var l := _label(text, 15, Color(Look.INK, 0.8))
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	l.autowrap_mode = TextServer.AUTOWRAP_WORD
	l.custom_minimum_size = Vector2(246, 0)
	log_box.add_child(l)
	log_box.move_child(l, 0)
	while log_box.get_child_count() > 5:
		var last := log_box.get_child(log_box.get_child_count() - 1)
		log_box.remove_child(last)
		last.queue_free()


func _clear_log() -> void:
	for ch in log_box.get_children():
		ch.queue_free()


# ======================================================================
# Feierabend
# ======================================================================

func _build_end() -> void:
	end_panel = _center()
	var p := _panel()
	p.custom_minimum_size = Vector2(640, 0)
	end_panel.add_child(p)
	var v := _vbox(p, 10)
	end_title = _label("", 56, Look.INK, true)
	end_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(end_title)
	end_text = _rich(600, 19)
	v.add_child(end_text)
	end_again = _button("Neuer Arbeitstag", Look.PINK, 28)
	end_again.pressed.connect(func():
		_clear_log()
		if game.solo:
			game.play_solo(game.my_name)
		else:
			game.request_start())
	v.add_child(end_again)
	var back := _button("Zurück zum Menü", Look.YELLOW, 20)
	back.pressed.connect(func(): game.leave())
	v.add_child(back)


func _fill_end() -> void:
	var mine: Dictionary = game.my_result()
	var was_fired: bool = mine.get("fired", false)
	end_title.text = "GEFEUERT!" if was_fired else "FEIERABEND!"
	end_title.add_theme_color_override("font_color", Look.RED.darkened(0.15) if was_fired else Look.INK)
	end_text.clear()
	if game.results.size() > 1:
		var place := 1
		for r in game.results:
			var line := "%d.  [b]%s[/b]   %d Punkte" % [place, r["name"], r["points"]]
			if r["fired"]:
				line += "  [color=#d9485f](gefeuert)[/color]"
			if r["reports"] > 0:
				line += "  [color=#7a6aa8]· %d× richtig verpetzt[/color]" % r["reports"]
			if r["slot"] == game.my_slot:
				line = "[bgcolor=#ffe99a]" + line + "  ← du [/bgcolor]"
			end_text.append_text(line + "\n")
			place += 1
		end_text.append_text("\n")
	if mine.is_empty():
		end_text.append_text("Du hast diesmal nur zugeschaut.")
		return
	end_text.append_text("[font_size=34][b]%d Punkte[/b][/font_size]\nTitel: [b]%s[/b]\n\n" % [mine["points"], game.rank_title(mine)])
	if mine["pranks"].is_empty():
		end_text.append_text("Keine Streiche. Sehr verdächtig unverdächtig.")
	for p in mine["pranks"]:
		var extra := ""
		if p[2]:
			extra += " · Alibi"
		if p[3] > 0:
			extra += " · %d lachten" % p[3]
		end_text.append_text("• %s → %s: [b]+%d[/b][color=#7a6aa8]%s[/color]\n" % [p[0], p[4], p[1], extra])
	if game.public_office:
		end_text.append_text("\n[color=#7a6aa8]Der nächste Arbeitstag beginnt in %d Sekunden.[/color]" % int(game.end_wait))
	elif not game.solo:
		end_text.append_text("\n[color=#7a6aa8]In %d Sekunden geht es zurück in die Lobby.[/color]" % int(game.end_wait))


# ======================================================================
# Ablauf
# ======================================================================

func _refresh() -> void:
	var p: String = game.phase
	if p == "day" and end_panel.visible:
		_clear_log()   # öffentliches Büro: der nächste Tag beginnt von selbst
	menu.visible = p == "menu"
	connecting.visible = p == "connecting"
	lobby.visible = p == "lobby"
	hud.visible = p == "day"
	end_panel.visible = p == "end"
	get_viewport().gui_release_focus()
	if p == "end":
		_fill_end()
		end_again.visible = not game.public_office
	if p == "lobby":
		_fill_roster()
	if p == "day" and not game.fired:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	elif p != "day":
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE


func _unhandled_input(event: InputEvent) -> void:
	if Net.dedicated or game.phase != "day":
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
	var me: Dictionary = game.me
	var m := int(game.minute)
	clock_lbl.text = "%02d:%02d" % [m / 60, m % 60]
	click_lbl.visible = Input.mouse_mode != Input.MOUSE_MODE_CAPTURED
	if game.fired:
		now_lbl.text = "Gefeuert – du schaust nur noch zu"
		place_lbl.text = ""
		next_lbl.text = ""
		prompt_lbl.text = ""
		hold_bar.visible = false
		minimap.queue_redraw()
		return
	var cur: Dictionary = game.current_entry(game.my_sched)
	now_lbl.text = "Jetzt: " + game.place_name(cur["kind"])
	var nxt: Dictionary = game.next_entry(game.my_sched)
	if nxt.is_empty():
		next_lbl.text = ""
	else:
		var nm := int(nxt["start"])
		next_lbl.text = "Danach %02d:%02d: %s" % [nm / 60, nm % 60, game.place_name(nxt["kind"])]
	if me["at_place"]:
		place_lbl.text = "Du bist am richtigen Ort."
		place_lbl.add_theme_color_override("font_color", Look.GREEN.darkened(0.4))
	elif me["absent_t"] < game.ABSENCE_GRACE:
		place_lbl.text = "Nicht am Platz – noch %d s, bis es auffällt" % int(game.ABSENCE_GRACE - me["absent_t"])
		place_lbl.add_theme_color_override("font_color", Look.ORANGE.darkened(0.25))
	else:
		place_lbl.text = "Nicht am Platz – die Kollegen wundern sich!"
		place_lbl.add_theme_color_override("font_color", Look.RED.darkened(0.2))
	sus_bar.value = me["suspicion"]
	if me["witnesses"] > 0:
		sus_lbl.text = "VERDACHT – %d %s dich!" % [me["witnesses"], "sieht" if me["witnesses"] == 1 else "sehen"]
	elif game.boss_angry > 0.0:
		sus_lbl.text = "VERDACHT – der Chef sucht den Täter!"
	else:
		sus_lbl.text = "VERDACHT"
	points_lbl.text = "%d Punkte" % me["points"]
	carry_lbl.text = ["", "In der Hand: Furzkissen", "In der Hand: Tacker"][me["carrying"]]
	prompt_lbl.text = me["prompt"]
	hold_bar.visible = me["hold"] > 0.0
	hold_bar.value = me["hold"]
	minimap.queue_redraw()


## Kleine Karte: Räume, dein Zielort (gelb umrandet), du (weiss), der Chef (rot).
## Mitspieler sind absichtlich nicht drauf.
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
		draw_style_box(_bg(), Rect2(Vector2.ZERO, Vector2(size.x, 29.0 * s)))
		var cur: Dictionary = game.current_entry(game.my_sched)
		var target_room: String = game.target_room(cur["kind"])
		for r in office.ROOMS:
			var rect: Rect2 = office.ROOMS[r]
			var rr := Rect2(_to_map(rect.position.x, rect.position.y), rect.size * s).grow(-1.5)
			draw_rect(rr, (office.ROOM_LOOK[r][2] as Color).lightened(0.35))
			if r == target_room and not game.fired:
				draw_rect(rr, Look.INK, false, 5.0)
				draw_rect(rr, Look.YELLOW, false, 3.0)
		if cur["kind"] == "desk" and game.my_desk_spot >= 0 and not game.fired:
			var dp: Vector3 = office.spots[game.my_desk_spot]["pos"]
			draw_circle(_to_map(dp.x, dp.z), 7.5, Look.INK)
			draw_circle(_to_map(dp.x, dp.z), 5.5, Look.YELLOW)
		var boss = game.boss_node()
		if boss != null and boss.present:
			draw_circle(_to_map(boss.position.x, boss.position.z), 6.5, Look.INK)
			draw_circle(_to_map(boss.position.x, boss.position.z), 4.5, Look.RED)
		if not game.fired:
			var p: Vector3 = game.player.global_position
			draw_circle(_to_map(p.x, p.z), 6.5, Look.INK)
			draw_circle(_to_map(p.x, p.z), 4.5, Color.WHITE)

	func _bg() -> StyleBoxFlat:
		var sb := StyleBoxFlat.new()
		sb.bg_color = Look.INK
		sb.set_corner_radius_all(8)
		return sb
