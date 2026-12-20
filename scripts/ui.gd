extends CanvasLayer
## Alles, was flach über dem Spiel liegt: Menü, Lobby, Anzeigen im Spiel
## (Uhr, Rolle, Beute-Balken, Tasche, Steckbriefe, Punkteliste, Minikarte) und die Auswertung bei Ladenschluss.
## Gleicher Look wie die Welt: weisse runde Tafeln, dunkler Rand, Bonbonfarben.
## Auf Handy und Tablet (Net.touch) ist alles schmaler und grösser gebaut, im Hoch- und im Querformat;
## beim Drehen des Geräts wird die Oberfläche neu aufgebaut. Am Computer bleibt alles wie gehabt.

@onready var game = $"../Game"
@onready var mall = $"../Mall"

const SETTINGS := "user://einstellungen.cfg"
const TouchScript := preload("res://scripts/touch.gd")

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
var role_lbl: Label
var hint_lbl: Label
var sub_lbl: Label
var chaos_bar: ProgressBar
var chaos_lbl: Label
var strike_lbl: Label
var tips_panel: Control
var tips_text: RichTextLabel
var score_text: RichTextLabel
var down_lbl: Label
var help_lbl: Label
var career_lbl: Label
var end_sub: Label
var end_career: RichTextLabel
var end_bar: ProgressBar
var end_count: Label
var _tips_t := 0.0
var _beute_shown := 0.0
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
var touch_layer: Control         # Daumen-Stick und Knöpfe (nur Handy/Tablet)
var pause_panel: Control
var pause_mute: Button
var _portrait := false
var _help_t := 0.0
var _days_seen := 0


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
	if Net.touch:
		_apply_scale()
		get_window().size_changed.connect(_on_resized)
	_build_all()
	game.phase_changed.connect(_refresh)
	game.banner.connect(_show_banner)
	game.log_added.connect(_add_log)
	game.roster_changed.connect(_fill_roster)
	game.roster_changed.connect(_fill_scores)
	game.tips_changed.connect(_fill_tips)
	game.net_message.connect(func(t): msg_lbl.text = t)
	Sfx.mute_changed.connect(func(m):
		mute_lbl.text = "[M] Ton ein" if m else "[M] Ton aus"
		if pause_mute != null and is_instance_valid(pause_mute):
			pause_mute.text = "Ton ein" if m else "Ton aus")
	_refresh()


func _build_all() -> void:
	_build_menu()
	_build_connecting()
	_build_lobby()
	_build_hud()
	if Net.touch:
		touch_layer = TouchScript.new()
		touch_layer.game = game
		root.add_child(touch_layer)
	_build_end()
	if Net.touch:
		_build_pause()


# ======================================================================
# Handy und Tablet
# ======================================================================

## Grösse der Oberfläche: Auf kleinen Bildschirmen muss alles grösser sein als am Computer.
## Gibt zurück, ob das Gerät gerade gedreht wurde.
func _apply_scale() -> bool:
	var s: Vector2i = get_window().size
	var p := s.y > s.x
	get_window().content_scale_size = Vector2i(540, 960) if p else Vector2i(960, 540)
	var changed := p != _portrait
	_portrait = p
	return changed


func _on_resized() -> void:
	if _apply_scale():
		_rebuild.call_deferred()


## Gerät gedreht: alles neu aufbauen (Eingaben bleiben erhalten)
func _rebuild() -> void:
	var keep := [name_edit.text, code_edit.text, msg_lbl.text]
	for ch in root.get_children():
		root.remove_child(ch)
		ch.queue_free()
	pause_mute = null
	_build_all()
	name_edit.text = keep[0]
	code_edit.text = keep[1]
	msg_lbl.text = keep[2]
	_refresh()


## Breite einer Tafel: am Computer wie angegeben, auf dem Handy schmaler
func _pw(desktop: float) -> float:
	if not Net.touch:
		return desktop
	return minf(desktop, 500.0 if _portrait else 450.0)


## Eine Tafel verkleinern, wenn sie nicht auf den Bildschirm passt
func _fit(c: Control) -> void:
	if c == null or not c.visible or c.get_child_count() == 0:
		return
	var need: Vector2 = (c.get_child(0) as Control).get_combined_minimum_size() + Vector2(20, 20)
	var s := minf(1.0, minf(root.size.x / need.x, root.size.y / need.y))
	c.pivot_offset = root.size * 0.5
	c.scale = Vector2(s, s)


## Im Browser auf dem Handy öffnet ein Textfeld die Eingabe des Geräts (dort gibt es keine Tastatur im Spiel)
func _touch_edit(e: LineEdit, title: String) -> void:
	if not (Net.touch and OS.has_feature("web")):
		return
	e.editable = false
	e.add_theme_stylebox_override("read_only", _box(Color("f1ebfb"), 16, 3, 3, 10))
	e.add_theme_color_override("font_uneditable_color", Look.INK)
	e.gui_input.connect(func(ev):
		if ev is InputEventMouseButton and not ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
			_ask.call_deferred(e, title))


func _ask(e: LineEdit, title: String) -> void:
	var r = JavaScriptBridge.eval("window.prompt(%s, %s)" % [JSON.stringify(title), JSON.stringify(e.text)])
	if r != null:
		e.text = str(r).strip_edges().left(e.max_length)
	get_viewport().gui_release_focus()


func _can_fullscreen() -> bool:
	if not OS.has_feature("web"):
		return false
	var r = JavaScriptBridge.eval("(document.fullscreenEnabled || document.webkitFullscreenEnabled) ? 1 : 0")
	return r != null and int(r) == 1


func _toggle_fullscreen() -> void:
	JavaScriptBridge.eval("(function(){var d=document,e=d.documentElement;"
		+ "if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}"
		+ "else{var p=(e.requestFullscreen||e.webkitRequestFullscreen).call(e);if(p&&p.catch)p.catch(function(){})}})()")


func _small_panel(bg := Look.WHITE) -> PanelContainer:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _box(bg, 16, 3, 5, 9))
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return p


## Kleines Menü während des Spiels (am Computer gibt es dafür Tasten)
func _build_pause() -> void:
	pause_panel = _center()
	var p := _panel()
	p.custom_minimum_size = Vector2(330, 0)
	pause_panel.add_child(p)
	var v := _vbox(p, 12)
	var t := _label("Menü", 28, Look.INK, true)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(t)
	var note := _label("Das Spiel läuft weiter!", 15, Color(Look.INK, 0.6))
	note.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(note)
	var go := _button("Weiter spielen", Look.PINK, 24)
	go.pressed.connect(func(): _show_pause(false))
	v.add_child(go)
	pause_mute = _button("Ton ein" if Sfx.muted else "Ton aus", Look.BLUE, 20)
	pause_mute.pressed.connect(func(): Sfx.toggle_mute())
	v.add_child(pause_mute)
	if _can_fullscreen():
		var fs := _button("Vollbild an/aus", Look.TEAL, 20)
		fs.pressed.connect(_toggle_fullscreen)
		v.add_child(fs)
	var back := _button("Zurück zum Hauptmenü", Look.YELLOW, 20)
	back.pressed.connect(func():
		_show_pause(false)
		game.leave())
	v.add_child(back)
	pause_panel.visible = false


func _show_pause(on: bool) -> void:
	pause_panel.visible = on
	touch_layer.enabled = not on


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
	var big := 84
	var small := 30
	if Net.touch:
		big = 58 if _portrait else 50
		small = 22 if _portrait else 19
	var t := _float("MUNCLER CENTER", big, Look.YELLOW)
	parent.add_child(t)
	var st := _float("unauffällig einkaufen", small, Look.WHITE)
	parent.add_child(st)


# ======================================================================
# Menü
# ======================================================================

func _build_menu() -> void:
	menu = _center()
	var t: bool = Net.touch
	var wide: bool = t and not _portrait      # Handy quer: Titel und Erklärung links, Knöpfe rechts
	var pw := _pw(640.0)
	var v: BoxContainer = _hbox(menu, 20) if wide else _vbox(menu, 4)
	var head: BoxContainer = v
	if wide:
		head = _vbox(v, 6)
		head.alignment = BoxContainer.ALIGNMENT_CENTER
	_title(head)
	if not wide:
		_spacer(v, false, 10)
	var p := _panel()
	p.custom_minimum_size = Vector2(pw, 0)
	v.add_child(p)
	var pv := _vbox(p, 10 if t else 12)
	var d := _rich(380.0 if wide else pw - 40.0, 16 if t else 18)
	d.append_text("[b]Langfinger[/b] stecken im Einkaufszentrum heimlich Ware ein, mogeln an der Kasse, "
		+ "entfernen Etiketten in der Kabine und bringen die Beute hinaus. [b]Aufpasser[/b] sehen Kassenzettel "
		+ "und volle Taschen, schauen durch die Kameras und machen Taschenkontrollen – aber wer drei Unschuldige "
		+ "kontrolliert, ist gefeuert. Die Rollen wechseln jede Runde.")
	if t:
		d.append_text("\n[color=#6b6280]Links ziehen: gehen (weit hinausziehen: rennen) · sonst ziehen: umsehen · "
			+ "Knöpfe rechts: benutzen, einstecken, kontrollieren[/color]")
	if wide:
		var dp := _panel()
		head.add_child(dp)
		dp.add_child(d)
	else:
		pv.add_child(d)
	var row := _hbox(pv)
	row.add_child(_label("Dein Name", 22, Look.INK, true))
	name_edit = _edit("Neuling", 14)
	name_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(name_edit)
	_touch_edit(name_edit, "Dein Name (höchstens 14 Zeichen)")
	var cfg := ConfigFile.new()
	if cfg.load(SETTINGS) == OK:
		name_edit.text = cfg.get_value("spieler", "name", "")

	career_lbl = _label("", 16, Look.PURPLE.darkened(0.35), true)
	career_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	pv.add_child(career_lbl)
	var invited := Net.invite_code()
	var online := _button("Online spielen" if invited == "" else "Ins Center %s eintreten" % invited, Look.PINK, 30)
	online.pressed.connect(func(): _save_name(); _clear_log(); game.play_online(name_edit.text, invited))
	pv.add_child(online)
	# Mit Freunden: eigenes Center eröffnen (gibt einen Link zum Teilen) oder mit Code eintreten
	var own := _button("Privates Center eröffnen", Look.PURPLE, 20)
	own.pressed.connect(func(): _save_name(); _clear_log(); game.play_online(name_edit.text, "", true))
	code_edit = _edit("Code", 8)
	code_edit.add_theme_font_size_override("font_size", 20)
	_touch_edit(code_edit, "Code des privaten Centers")
	var enter := _button("Eintreten", Look.YELLOW, 20)
	enter.pressed.connect(func():
		_save_name()
		if Net.clean_code(code_edit.text) == "":
			msg_lbl.text = "Gib den Code ein, den du bekommen hast."
		else:
			_clear_log()
			game.play_online(name_edit.text, code_edit.text))
	if t:
		pv.add_child(own)
		var crow := _hbox(pv)
		code_edit.placeholder_text = "Code eines Freundes"
		code_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		crow.add_child(code_edit)
		crow.add_child(enter)
	else:
		var prow := _hbox(pv)
		own.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		prow.add_child(own)
		code_edit.custom_minimum_size = Vector2(120, 0)
		prow.add_child(code_edit)
		prow.add_child(enter)
	var solo := _button("Allein üben", Look.BLUE, 24)
	solo.pressed.connect(func(): _save_name(); _clear_log(); game.play_solo(name_edit.text))
	if t and _can_fullscreen():
		var srow := _hbox(pv)
		solo.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		srow.add_child(solo)
		var fs := _button("Vollbild", Look.TEAL, 20)
		fs.pressed.connect(_toggle_fullscreen)
		srow.add_child(fs)
	else:
		pv.add_child(solo)
	if Net.can_host() and not t:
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
	if not t:
		var keys := _label("WASD gehen · Maus schauen · Shift rennen · E benutzen · F halten: einstecken, mogeln · R halten: Kontrolle · C Kameras · M Ton",
			15, Color(Look.INK, 0.6))
		keys.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		pv.add_child(keys)
	var note := _label("Für die Auswertung speichern wir Spitznamen und Spielereignisse – keine IP-Adressen.", 13, Color(Look.INK, 0.45))
	note.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	if t:
		note.autowrap_mode = TextServer.AUTOWRAP_WORD
		note.custom_minimum_size = Vector2(pw - 40.0, 0)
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
	var l := _label("Verbinde mit dem Center …", 30, Look.INK, true)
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
	var wide: bool = Net.touch and not _portrait
	var pw := _pw(520.0)
	var v: BoxContainer = _hbox(lobby, 20) if wide else _vbox(lobby, 4)
	var head: BoxContainer = v
	if wide:
		head = _vbox(v, 6)
		head.alignment = BoxContainer.ALIGNMENT_CENTER
	_title(head)
	if not wide:
		_spacer(v, false, 10)
	var p := _panel()
	p.custom_minimum_size = Vector2(pw, 0)
	v.add_child(p)
	var pv := _vbox(p, 12)
	lobby_title = _label("Wer ist heute im Center?", 28, Look.INK, true)
	lobby_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	pv.add_child(lobby_title)
	roster_box = _vbox(pv, 6)
	# Privates Center: Link zum Weitergeben
	var ip := PanelContainer.new()
	ip.add_theme_stylebox_override("panel", _box(Look.PURPLE.lightened(0.6), 14, 3, 3, 10))
	pv.add_child(ip)
	invite_box = ip
	var iv := _vbox(ip, 6)
	invite_lbl = _label("", 18, Look.INK, true)
	invite_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	if Net.touch:
		invite_lbl.add_theme_font_size_override("font_size", 16)
	iv.add_child(invite_lbl)
	# Auf dem Handy öffnet «teilen» das Teilen-Menü des Geräts (WhatsApp usw.), sonst wird kopiert
	var word := "Link teilen" if Net.touch else "Link kopieren"
	var copy := _button(word, Look.PURPLE, 18)
	copy.pressed.connect(func():
		var link := Net.invite_link(game.office_code)
		DisplayServer.clipboard_set(link)
		if OS.has_feature("web"):
			var js := "navigator.clipboard && navigator.clipboard.writeText(%s)" % JSON.stringify(link)
			if Net.touch:
				js = ("(function(){var l=%s;if(navigator.share){navigator.share({title:'Muncler Center',text:'Komm ins Muncler Center – wer klaut, wer passt auf?',url:l}).catch(function(){})}"
					+ "else if(navigator.clipboard){navigator.clipboard.writeText(l)}})()") % JSON.stringify(link)
			JavaScriptBridge.eval(js)
		copy.text = "Kopiert!"
		get_tree().create_timer(1.5).timeout.connect(func():
			if is_instance_valid(copy):
				copy.text = word))
	iv.add_child(copy)
	lobby_hint = _label("", 17, Color(Look.INK, 0.65))
	lobby_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lobby_hint.autowrap_mode = TextServer.AUTOWRAP_WORD
	lobby_hint.custom_minimum_size = Vector2(pw - 40.0, 0)
	pv.add_child(lobby_hint)
	lobby_start = _button("Einkaufstag starten", Look.PINK, 30)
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
	var soon: bool = game.public_office or game.lobby_soon
	lobby_start.visible = not soon
	lobby_title.text = "Gleich geht es los" if soon else "Wer ist heute im Center?"
	if game.office_code != "":
		invite_lbl.text = "Privates Center · Code %s\n%s" % [game.office_code, Net.invite_link(game.office_code)]
	if soon:
		lobby_hint.text = "Der nächste Einkaufstag beginnt in wenigen Sekunden …"
	elif n <= 1:
		lobby_hint.text = "Du bist allein hier: Dann spielt der Computer die andere Seite. Schick den Link an Freunde – ab zwei Spielern passt jede Runde jemand von euch auf."
		if Net.touch:
			lobby_hint.text = "Du bist allein hier. Schick den Link an Freunde – ab zwei Spielern passt jede Runde jemand von euch auf."
	else:
		lobby_hint.text = "%d Spieler bereit. Einer passt auf (ab sechs zwei), der Rest klaut – die Rollen wechseln jede Runde. Wer später kommt, steigt einfach ein." % n


# ======================================================================
# Anzeigen im Spiel
# ======================================================================

func _build_hud() -> void:
	if Net.touch:
		_build_hud_touch()
		return
	var m := MarginContainer.new()
	m.set_anchors_preset(Control.PRESET_FULL_RECT)
	m.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for side in ["left", "right", "top", "bottom"]:
		m.add_theme_constant_override("margin_" + side, 14)
	root.add_child(m)
	hud = m
	var v := _vbox(m)
	var top := _hbox(v)

	# links: Uhr, Rolle, Hinweis – darunter (nur beim Chef) die Steckbriefe
	var leftcol := _vbox(top, 8)
	leftcol.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	var left := _panel()
	left.custom_minimum_size = Vector2(370, 0)
	leftcol.add_child(left)
	var lv := _vbox(left, 2)
	clock_lbl = _label("08:00", 44, Look.INK, true)
	lv.add_child(clock_lbl)
	role_lbl = _label("", 22, Look.INK, true)
	role_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	role_lbl.custom_minimum_size = Vector2(336, 0)
	lv.add_child(role_lbl)
	hint_lbl = _label("", 17, Look.GREEN.darkened(0.35), true)
	hint_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	hint_lbl.custom_minimum_size = Vector2(336, 0)
	lv.add_child(hint_lbl)
	sub_lbl = _label("", 15, Color(Look.INK, 0.6))
	sub_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	sub_lbl.custom_minimum_size = Vector2(336, 0)
	lv.add_child(sub_lbl)
	var tp := _panel(Look.YELLOW.lightened(0.55))
	tp.custom_minimum_size = Vector2(370, 0)
	leftcol.add_child(tp)
	tips_panel = tp
	tips_text = _rich(336, 16)
	tp.add_child(tips_text)

	_spacer(top, true)

	# Mitte: Beute (das Ziel der Langfinger) und die Fehlkontrollen der Aufpasser
	var mid := _panel()
	mid.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	top.add_child(mid)
	var mv := _vbox(mid, 6)
	chaos_lbl = _label("BEUTE", 20, Look.INK, true)
	chaos_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	mv.add_child(chaos_lbl)
	chaos_bar = _bar(Look.PINK, 360, 30)
	chaos_bar.max_value = 1.0
	mv.add_child(chaos_bar)
	strike_lbl = _label("", 16, Color(Look.INK, 0.7), true)
	strike_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	mv.add_child(strike_lbl)

	_spacer(top, true)

	# rechts: Punkte, Tasche, Minikarte, Punkteliste, Logbuch
	var right := _panel()
	right.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	top.add_child(right)
	var rv := _vbox(right, 4)
	points_lbl = _label("0 Punkte", 32, Look.INK, true)
	points_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	rv.add_child(points_lbl)
	carry_lbl = _label("", 16, Look.INK, true)
	carry_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	carry_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	carry_lbl.custom_minimum_size = Vector2(246, 0)
	rv.add_child(carry_lbl)
	minimap = Minimap.new()
	minimap.custom_minimum_size = Vector2(246, 214)
	minimap.game = game
	minimap.mall = mall
	minimap.size_flags_horizontal = Control.SIZE_SHRINK_END
	rv.add_child(minimap)
	score_text = _rich(246, 15)
	rv.add_child(score_text)
	log_box = _vbox(rv, 2)
	mute_lbl = _label("[M] Ton aus", 14, Color(Look.INK, 0.5))
	mute_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	rv.add_child(mute_lbl)

	_spacer(v, false)
	down_lbl = _float("", 46, Look.RED)
	v.add_child(down_lbl)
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
	help_lbl = _float("", 15, Look.WHITE)
	v.add_child(help_lbl)


## Anzeigen auf Handy und Tablet: kleiner und anders verteilt, damit unten Platz für die Daumen bleibt.
## Hochformat: Beute-Balken über die ganze Breite, darunter links Uhr und Rolle, rechts Punkte und Karte.
## Querformat: links Uhr und Rolle, in der Mitte die Beute, rechts Punkte und Karte.
func _build_hud_touch() -> void:
	var m := MarginContainer.new()
	m.set_anchors_preset(Control.PRESET_FULL_RECT)
	m.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for side in ["left", "right", "top", "bottom"]:
		m.add_theme_constant_override("margin_" + side, 8)
	root.add_child(m)
	hud = m
	var v := _vbox(m, 6)
	var lw := 232.0 if _portrait else 262.0

	# Beute, Fehlkontrollen und die Punkteliste aller Spieler
	var cp := _small_panel()
	var cv := _vbox(cp, 3)
	chaos_lbl = _label("BEUTE", 15, Look.INK, true)
	chaos_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	cv.add_child(chaos_lbl)
	chaos_bar = _bar(Look.PINK, 220, 18)
	chaos_bar.max_value = 1.0
	cv.add_child(chaos_bar)
	strike_lbl = _label("", 12, Color(Look.INK, 0.7), true)
	strike_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	cv.add_child(strike_lbl)
	score_text = _rich(220, 12)
	cv.add_child(score_text)

	var leftcol: VBoxContainer
	var right := _small_panel()
	var mid: BoxContainer = v
	if _portrait:
		v.add_child(cp)
		var row := _hbox(v, 6)
		leftcol = _vbox(row, 6)
		_spacer(row, true)
		row.add_child(right)
	else:
		var row := _hbox(v, 8)
		leftcol = _vbox(row, 6)
		mid = _vbox(row, 6)
		mid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		cp.custom_minimum_size = Vector2(300, 0)
		cp.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		mid.add_child(cp)
		row.add_child(right)
	leftcol.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	right.size_flags_vertical = Control.SIZE_SHRINK_BEGIN

	# links: Uhr, Menü-Knopf, Rolle, Hinweis – darunter (nur Aufpasser) die Steckbriefe
	var left := _small_panel()
	left.custom_minimum_size = Vector2(lw, 0)
	leftcol.add_child(left)
	var lv := _vbox(left, 1)
	var crow := _hbox(lv, 6)
	clock_lbl = _label("08:00", 28, Look.INK, true)
	crow.add_child(clock_lbl)
	_spacer(crow, true)
	var mb := _button("Menü", Look.PURPLE.lightened(0.3), 13)
	mb.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	mb.pressed.connect(func(): _show_pause(true))
	crow.add_child(mb)
	role_lbl = _label("", 15, Look.INK, true)
	role_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	role_lbl.custom_minimum_size = Vector2(lw - 24.0, 0)
	lv.add_child(role_lbl)
	hint_lbl = _label("", 13, Look.GREEN.darkened(0.35), true)
	hint_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	hint_lbl.custom_minimum_size = Vector2(lw - 24.0, 0)
	lv.add_child(hint_lbl)
	sub_lbl = _label("", 12)
	sub_lbl.visible = false
	lv.add_child(sub_lbl)
	var tp := _small_panel(Look.YELLOW.lightened(0.55))
	tp.custom_minimum_size = Vector2(lw, 0)
	leftcol.add_child(tp)
	tips_panel = tp
	tips_text = _rich(lw - 24.0, 12)
	tp.add_child(tips_text)

	# rechts: Punkte, Tasche, Minikarte
	var rv := _vbox(right, 2)
	points_lbl = _label("0 Punkte", 19, Look.INK, true)
	points_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	rv.add_child(points_lbl)
	carry_lbl = _label("", 12, Look.INK, true)
	carry_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	carry_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	carry_lbl.custom_minimum_size = Vector2(150, 0)
	rv.add_child(carry_lbl)
	minimap = Minimap.new()
	minimap.custom_minimum_size = Vector2(150, 130)
	minimap.game = game
	minimap.mall = mall
	minimap.size_flags_horizontal = Control.SIZE_SHRINK_END
	rv.add_child(minimap)
	log_box = _vbox(rv, 2)
	log_box.visible = false
	mute_lbl = _label("", 12)
	mute_lbl.visible = false
	rv.add_child(mute_lbl)

	# Meldungen: unter den Tafeln, also über dem Bereich für die Daumen
	down_lbl = _float("", 32, Look.RED)
	mid.add_child(down_lbl)
	banner_lbl = _float("", 20)
	banner_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	mid.add_child(banner_lbl)
	_spacer(v, false)
	# Hinweise: im Hochformat über den Knöpfen, im Querformat unten in der Mitte zwischen den Daumen
	var tw := 320.0 if _portrait else 400.0
	prompt_lbl = _float("", 15, Look.YELLOW)
	prompt_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	prompt_lbl.custom_minimum_size = Vector2(tw, 0)
	prompt_lbl.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	v.add_child(prompt_lbl)
	help_lbl = _float("", 14, Look.WHITE)
	help_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	help_lbl.custom_minimum_size = Vector2(tw, 0)
	help_lbl.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	v.add_child(help_lbl)
	# unten bleibt frei: Dort liegen Daumen-Stick und Knöpfe (touch.gd)
	var gap := Control.new()
	gap.mouse_filter = Control.MOUSE_FILTER_IGNORE
	gap.custom_minimum_size = Vector2(0, 330.0 if _portrait else 26.0)
	v.add_child(gap)
	# am Computer vorhanden, hier nicht gebraucht
	click_lbl = _float("", 12)
	click_lbl.visible = false
	v.add_child(click_lbl)
	hold_bar = _bar(Look.YELLOW, 10, 4)
	hold_bar.visible = false
	v.add_child(hold_bar)


func _num(n: int) -> String:
	var s := str(absi(n))
	var out := ""
	while s.length() > 3:
		out = "'" + s.right(3) + out
		s = s.left(s.length() - 3)
	return ("-" if n < 0 else "") + s + out


func _role_tag(role) -> String:
	if role is String and role == "guard":
		return " (Aufpasser)"
	if role is String and role == "thief":
		return " (Langfinger)"
	return ""


## Punkteliste aller Spieler in diesem Center (gesamt, in Grün die Punkte von heute).
## Die Rolle sieht man nur bei der eigenen Seite.
func _fill_scores() -> void:
	if score_text == null:
		return
	score_text.clear()
	var list: Array = game.roster.duplicate()
	list.sort_custom(func(a, b): return a[2] > b[2])
	if Net.touch:
		# auf dem Handy: alle in einer Zeile
		var parts: Array = []
		for r in list:
			if r.size() < 5:
				continue
			var one := "%s%s [b]%s[/b]" % [r[1], _role_tag(r[4]), _num(r[2])]
			if r[0] == game.my_slot:
				one = "[bgcolor=#ffe99a] " + one + " [/bgcolor]"
			parts.append(one)
		score_text.append_text("[center]" + " · ".join(parts) + "[/center]")
		return
	for r in list:
		if r.size() < 5:
			continue
		var line := "%s%s  [b]%s[/b]" % [r[1], _role_tag(r[4]), _num(r[2])]
		if r[3] != 0:
			line += "  [color=#3f8f66]%s%d[/color]" % ["+" if r[3] > 0 else "", r[3]]
		if r[0] == game.my_slot:
			line = "[bgcolor=#ffe99a]" + line + " [/bgcolor]"
		score_text.append_text("[right]" + line + "[/right]\n")


## Steckbriefe: Was die Petzen dem Chef beschrieben haben
func _fill_tips() -> void:
	if tips_text == null:
		return
	tips_text.clear()
	tips_text.append_text("[b]STECKBRIEFE[/b]\n")
	if game.tips.is_empty():
		tips_text.append_text("[color=#6b6280]Noch kein Tipp. Wer jemanden beim Einstecken sieht, kommt zu dir gerannt – und die Kameras filmen mit.[/color]")
		return
	var shown := 0
	for tip in game.tips:
		shown += 1
		if Net.touch and shown > 2:
			break   # auf dem Handy nur die zwei neuesten
		var names: Array = []
		for a in tip["acc"]:
			names.append(game.ACC_NAMES[int(a) % game.ACC_NAMES.size()])
		var age := int((Time.get_ticks_msec() - tip["t"]) / 1000.0)
		tips_text.append_text("[bgcolor=#%s]      [/bgcolor][bgcolor=#%s]   [/bgcolor]  [b]%s[/b]\n[color=#6b6280]%s · %s · vor %d s[/color]\n" % [
			(tip["color"] as Color).to_html(false), (tip["acc_color"] as Color).to_html(false),
			" + ".join(names) if not names.is_empty() else "ohne Extras", tip["room"], tip["what"], age])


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
# Ladenschluss
# ======================================================================

func _build_end() -> void:
	end_panel = _center()
	var pw := 680.0
	if Net.touch:
		pw = 500.0 if _portrait else 620.0
	var p := _panel()
	p.custom_minimum_size = Vector2(pw, 0)
	end_panel.add_child(p)
	var v := _vbox(p, 8)
	end_title = _label("", 44 if Net.touch else 56, Look.INK, true)
	end_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(end_title)
	end_sub = _label("", 19, Color(Look.INK, 0.7), true)
	end_sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	end_sub.autowrap_mode = TextServer.AUTOWRAP_WORD
	end_sub.custom_minimum_size = Vector2(pw - 40.0, 0)
	v.add_child(end_sub)
	end_text = _rich(pw - 40.0, 17 if Net.touch else 19)
	v.add_child(end_text)
	end_career = _rich(pw - 40.0, 15 if Net.touch else 17)
	v.add_child(end_career)
	end_bar = _bar(Look.PURPLE, pw - 40.0, 16)
	end_bar.max_value = 1.0
	v.add_child(end_bar)
	end_count = _label("", 20, Look.PURPLE.darkened(0.3), true)
	end_count.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(end_count)
	end_again = _button("Nächster Einkaufstag", Look.PINK, 28)
	end_again.pressed.connect(func():
		_clear_log()
		game.play_solo(game.my_name))
	v.add_child(end_again)
	var back := _button("Zurück zum Menü", Look.YELLOW, 20)
	back.pressed.connect(func(): game.leave())
	v.add_child(back)


func _fill_end() -> void:
	var mine: Dictionary = game.my_result()
	var won: bool = mine.get("won", false)
	if game.end_winner == "":
		end_title.text = "LADENSCHLUSS!"
		end_title.add_theme_color_override("font_color", Look.INK)
	elif mine.is_empty():
		end_title.text = "DIE LANGFINGER GEWINNEN!" if game.end_winner == "thief" else "DIE AUFPASSER GEWINNEN!"
		end_title.add_theme_color_override("font_color", Look.INK)
	elif won:
		end_title.text = "GEWONNEN!"
		end_title.add_theme_color_override("font_color", Look.GREEN.darkened(0.4))
	else:
		end_title.text = "VERLOREN!"
		end_title.add_theme_color_override("font_color", Look.RED.darkened(0.15))
	var who := ""
	if game.end_winner == "thief":
		who = "Die Langfinger gewinnen: "
	elif game.end_winner == "guard":
		who = "Die Aufpasser gewinnen: "
	end_sub.text = "%s%s\nBeute %s von %s Fr." % [who, game.end_reason, _num(game.me["beute"]), _num(game.me["target"])]
	end_text.clear()
	# Die grosse Enthüllung und Auszeichnungen
	for a in game.awards:
		end_text.append_text("[color=#5d4f86]★[/color] %s\n" % a)
	end_text.append_text("\n")
	if game.results.size() > 1:
		var place := 1
		for r in game.results:
			var line := "%d.  [b]%s[/b]%s   +%s heute  [color=#7a6aa8]· gesamt %s[/color]" % [place, r["name"],
				" (Aufpasser)" if r["role"] == "guard" else " (Langfinger)", _num(r["points"]), _num(r["total"])]
			if r["downs"] > 0:
				line += "  [color=#c9707a]· %d× erwischt[/color]" % r["downs"]
			if r["slot"] == game.my_slot:
				line = "[bgcolor=#f0e2b6]" + line + "  ← du [/bgcolor]"
			end_text.append_text(line + "\n")
			place += 1
		end_text.append_text("\n")
	if mine.is_empty():
		end_text.append_text("Du bist erst zum Ladenschluss gekommen. Gleich geht es weiter.")
	else:
		end_text.append_text("[font_size=34][b]+%s Punkte[/b][/font_size]\nTitel des Tages: [b]%s[/b]\n" % [_num(mine["points"]), game.rank_title(mine)])
		if mine["role"] == "guard":
			end_text.append_text("Erwischt: [b]%d[/b] · Unschuldige kontrolliert: [b]%d[/b]\n" % [mine["hits"], mine["misses"]])
		else:
			if mine["steals"].is_empty():
				end_text.append_text("Nichts rausgebracht. Nächstes Mal klappt's!\n")
			for st in mine["steals"]:
				end_text.append_text("• %s: [b]+%s Fr.[/b]\n" % [st[0], _num(st[1])])
	_fill_career(end_career, end_bar)
	end_again.visible = game.solo
	end_count.visible = not game.solo


## Karriere-Zeile mit Fortschrittsbalken (im Menü und am Feierabend)
func _fill_career(text: RichTextLabel, bar: ProgressBar) -> void:
	var c: Dictionary = game.career()
	text.clear()
	var line := "Karriere: [b]%s[/b] · %s Punkte" % [c["title"], _num(c["points"])]
	if c["next"] > 0:
		line += "  [color=#7a6aa8]· noch %s bis «%s»[/color]" % [_num(c["next"] - c["points"]), c["next_title"]]
		bar.value = float(c["points"] - c["from"]) / float(c["next"] - c["from"])
	else:
		bar.value = 1.0
	text.append_text("[center]" + line + "[/center]")


# ======================================================================
# Ablauf
# ======================================================================

func _refresh() -> void:
	var p: String = game.phase
	if p == "day" and end_panel.visible:
		_clear_log()   # der nächste Tag beginnt von selbst
	menu.visible = p == "menu"
	connecting.visible = p == "connecting"
	lobby.visible = p == "lobby"
	hud.visible = p == "day"
	end_panel.visible = p == "end"
	get_viewport().gui_release_focus()
	if Net.touch:
		_show_pause(false)
	if p == "menu":
		var c: Dictionary = game.career()
		career_lbl.text = "Karriere: %s · %s Punkte" % [c["title"], _num(c["points"])] if c["days"] > 0 else ""
		career_lbl.visible = c["days"] > 0
	if p == "end":
		_fill_end()
	if p == "lobby":
		_fill_roster()
	if p == "day":
		_fill_scores()
		_fill_tips()
		_beute_shown = 0.0
		tips_panel.visible = game.my_role == "guard"
		if game.my_role == "guard":
			help_lbl.text = "WASD gehen · Shift rennen · R halten: Taschenkontrolle · C Kameras · F halten: Durchsage · Esc Maus frei"
		else:
			help_lbl.text = "WASD gehen · Shift rennen · E in den Korb, bezahlen, umziehen · F halten: einstecken, mogeln, Etiketten ab · Esc Maus frei"
		if Net.touch:
			_days_seen += 1
			_help_t = 16.0 if _days_seen <= 2 else 0.0
			help_lbl.text = "Links ziehen: gehen · weit hinausziehen: rennen · sonst ziehen: umsehen"
		else:
			Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	else:
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE


func _unhandled_input(event: InputEvent) -> void:
	if Net.dedicated or Net.touch or game.phase != "day":
		return
	if event is InputEventMouseButton and event.pressed and Input.mouse_mode != Input.MOUSE_MODE_CAPTURED:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
		get_viewport().set_input_as_handled()
	elif event.is_action_pressed("ui_cancel"):
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE


## Inhalt der Tasche als kurzer Text: bezahlt (✓), mit Etikett (!) oder einfach eingesteckt
func _bag_text(me: Dictionary) -> String:
	var parts: Array = []
	for e in me["bag"]:
		var info: Dictionary = mall.ITEMS.get(e[0], {"name": "Eigenes"})
		var nm: String = info["name"]
		if e[1]:
			parts.append(nm + " (bezahlt)")
		elif e[2]:
			parts.append(nm + " (Etikett!)")
		else:
			parts.append(nm)
	var basket: Array = []
	for k in me["basket"]:
		basket.append(mall.ITEMS.get(k, {"name": k})["name"])
	var out := ""
	out += "Tasche: " + (", ".join(parts) if not parts.is_empty() else "leer")
	if not basket.is_empty():
		out += "\nKorb: " + ", ".join(basket)
	if me["receipt"] > 0:
		out += "\nKassenzettel: %s Fr." % _num(me["receipt"])
	return out


func _process(delta: float) -> void:
	if _banner_t > 0.0:
		_banner_t -= delta
		banner_lbl.modulate.a = clampf(_banner_t, 0.0, 1.0)
	if Net.touch:
		for c in [menu, connecting, lobby, end_panel, pause_panel]:
			_fit(c)
	if game.phase == "end":
		end_count.text = "Nächster Einkaufstag in %d s – mit neuen Rollen …" % int(ceil(game.end_left))
		return
	if game.phase != "day":
		return
	var me: Dictionary = game.me
	var m := int(game.minute)
	var guard: bool = game.my_role == "guard"
	clock_lbl.text = "%02d:%02d" % [m / 60, m % 60]
	click_lbl.visible = Input.mouse_mode != Input.MOUSE_MODE_CAPTURED and not Net.touch

	# Beute-Balken (läuft weich hoch) und Fehlkontrollen
	var tg: float = maxf(1.0, me["target"])
	_beute_shown = lerpf(_beute_shown, me["beute"], 1.0 - exp(-6.0 * delta))
	chaos_bar.value = clampf(_beute_shown / tg, 0.0, 1.0)
	chaos_lbl.text = "BEUTE  %s / %s Fr." % [_num(me["beute"]), _num(int(tg))]
	var dots := ""
	for i in game.MAX_STRIKES:
		dots += "✗ " if i < me["strikes"] else "· "
	strike_lbl.text = "Unschuldige kontrolliert:  %s" % dots

	var warn := Look.RED.darkened(0.25)
	var calm := Look.GREEN.darkened(0.45)
	var player = game.player
	if guard:
		role_lbl.text = "AUFPASSER (in Zivil)"
		sub_lbl.text = "Volle Tasche, kleiner Kassenzettel? Nah heran und R halten: Taschenkontrolle. Drei Unschuldige, und ihr seid gefeuert."
		if player and player.cctv >= 0:
			hint_lbl.text = "%s – [C] nächste, gehen = zurück" % mall.camera_name(player.cctv) if not Net.touch else mall.camera_name(player.cctv)
			hint_lbl.add_theme_color_override("font_color", Look.BLUE.darkened(0.4))
		elif me["glace"] > 0.0:
			hint_lbl.text = "Durchsage läuft: noch %d s. Wer kauft jetzt noch ein?" % int(ceil(me["glace"]))
			hint_lbl.add_theme_color_override("font_color", warn)
		elif me["glace_in"] > 0.0:
			hint_lbl.text = "Durchsage wieder möglich in %d s" % int(ceil(me["glace_in"]))
			hint_lbl.add_theme_color_override("font_color", Color(Look.INK, 0.6))
		else:
			hint_lbl.text = "Durchsage bereit: Knopf HALTEN" if Net.touch else "[F halten] Durchsage: Gratis-Glace!"
			hint_lbl.add_theme_color_override("font_color", calm)
		carry_lbl.text = "" if Net.touch else "[C] Überwachungskameras"
	else:
		role_lbl.text = "LANGFINGER"
		sub_lbl.text = "Einstecken, wenn niemand hinsieht. Etiketten in der Kabine entfernen, dann hinaus. An der Kasse darf man mogeln."
		hint_lbl.add_theme_color_override("font_color", warn)
		if game.busted:
			hint_lbl.text = "Erwischt – gleich bist du zurück"
		elif me["alarm"] > 0.0:
			hint_lbl.text = "ALARM! Du bist markiert (%d s). Weg hier, Etiketten ab!" % int(ceil(me["alarm"]))
		elif me["stich"] > 0.0:
			hint_lbl.text = "STICHPROBE: an der Kasse stehen bleiben (%d s)" % int(ceil(me["stich"]))
			hint_lbl.add_theme_color_override("font_color", Look.ORANGE.darkened(0.3))
		elif me["witnesses"] > 0:
			hint_lbl.text = "%d %s dich – lass los, sonst wird gepetzt!" % [me["witnesses"], "sieht" if me["witnesses"] == 1 else "sehen"]
		elif me["petzen"].size() > 0:
			hint_lbl.text = "Petze unterwegs! Lenk sie ab (Knopf HALTEN)" if Net.touch else "Petze unterwegs zu den Aufpassern! Ablenken mit F"
		elif me["watched"]:
			hint_lbl.text = "Jemand beobachtet dich …"
			hint_lbl.add_theme_color_override("font_color", Look.ORANGE.darkened(0.3))
		elif me["glace"] > 0.0:
			hint_lbl.text = "Durchsage: Alle gehen zum Brunnen – fall nicht auf!"
			hint_lbl.add_theme_color_override("font_color", Look.ORANGE.darkened(0.3))
		else:
			hint_lbl.text = "Niemand schaut. Zugreifen!"
			hint_lbl.add_theme_color_override("font_color", calm)
		carry_lbl.text = _bag_text(me)
	down_lbl.visible = game.busted
	if game.busted:
		down_lbl.text = "ERWISCHT!\nzurück in %d s" % int(ceil(game.down_left))
	_tips_t -= delta
	if _tips_t <= 0.0 and guard:
		_tips_t = 1.0
		_fill_tips()

	points_lbl.text = "%s Punkte" % _num(me["points"])
	prompt_lbl.text = "" if game.busted else me["prompt"]
	hold_bar.visible = me["hold"] > 0.0 and not game.busted and not Net.touch
	if Net.touch:
		prompt_lbl.text = "" if game.busted else game.prompt_parts()[3]
		_help_t -= delta
		help_lbl.visible = _help_t > 0.0
	hold_bar.value = me["hold"]
	minimap.queue_redraw()


## Kleine Karte: Läden, Kameras (mit Blickrichtung) und du (weiss). Die eigene Seite ist grün,
## Herr Brunner in Uniform rot, Figuren mit Alarm blinken rot. Aufpasser sehen die Läden, aus denen ein Tipp kam.
class Minimap extends Control:
	var game
	var mall

	func _to_map(x: float, z: float) -> Vector2:
		var s := size.x / 42.0
		return Vector2((x + 21.0) * s, (z + 14.5) * s)

	func _dot(p: Vector3, color: Color, r := 4.5) -> void:
		draw_circle(_to_map(p.x, p.z), r + 2.0, Look.INK)
		draw_circle(_to_map(p.x, p.z), r, color)

	func _draw() -> void:
		if mall == null or game == null or game.player == null:
			return
		var s := size.x / 42.0
		draw_style_box(_bg(), Rect2(Vector2.ZERO, Vector2(size.x, 37.5 * s)))
		var guard: bool = game.my_role == "guard"
		var hot := {}
		if guard:
			for tip in game.tips:
				if Time.get_ticks_msec() - tip["t"] < 25000:
					hot[tip["room"]] = true
		for r in mall.ROOMS:
			var rect: Rect2 = mall.ROOMS[r]
			var rr := Rect2(_to_map(rect.position.x, rect.position.y), rect.size * s).grow(-1.5)
			draw_rect(rr, (mall.ROOM_LOOK[r][2] as Color).lightened(0.3))
			if hot.has(r):
				draw_rect(rr, Look.INK, false, 5.0)
				draw_rect(rr, Look.RED, false, 3.0)
		# Kameras mit Blickkegel
		for i in mall.CAMERAS.size():
			var c: Vector3 = mall.CAMERAS[i][0]
			var t: Vector3 = mall.CAMERAS[i][1]
			var d := Vector2(t.x - c.x, t.z - c.z).normalized()
			var a := _to_map(c.x, c.z)
			var reach: float = mall.CAM_RANGE * 0.55 * s
			var hl: bool = game.player.cctv == i
			draw_colored_polygon(PackedVector2Array([a, a + d.rotated(-mall.CAM_HALF) * reach, a + d.rotated(mall.CAM_HALF) * reach]),
				Color(Look.YELLOW if hl else Look.RED, 0.45 if hl else 0.22))
			draw_circle(a, 3.0, Look.RED)
		var blink := fmod(Time.get_ticks_msec() / 1000.0, 0.5) < 0.25
		for i in game.npc_nodes.size():
			var n = game.npc_nodes[i]
			if not n.present:
				continue
			if n.alarm and blink:
				_dot(n.position, Look.RED, 5.0)
			elif i == game.security_idx:
				_dot(n.position, Look.RED.darkened(0.2), 4.0)
			elif game.mates_npc.has(i):
				_dot(n.position, Look.GREEN, 3.5)
		for slot in game.puppets:
			var pp = game.puppets[slot]
			if not pp.present:
				continue
			if pp.alarm and blink:
				_dot(pp.position, Look.RED, 5.0)
			elif pp._tag != null and pp._tag.visible:
				_dot(pp.position, Look.GREEN, 4.0)
		if not game.busted:
			_dot(game.player.global_position, Color.WHITE)

	func _bg() -> StyleBoxFlat:
		var sb := StyleBoxFlat.new()
		sb.bg_color = Look.INK
		sb.set_corner_radius_all(8)
		return sb
