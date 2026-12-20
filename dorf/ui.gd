class_name Oberflaeche
extends Control
## Alles Flache: Titelbild, Anzeigen, Minikarte, Fenster, Chat und die Bedienung mit Maus oder Fingern.

const GRUND := Color(0.086, 0.133, 0.165, 0.93)
const RAND := Color("5d7480")
const GOLD := Color("ffcb4d")
const HELL := Color("f6ead0")
const MATT := Color("a9bac0")
const ROT := Color("e25b4a")
const GRUEN := Color("7fcf5f")
const PAPIER := Color("f3e4bf")
const TINTE := Color("4a3423")
const SLOTS := [["axt", "Nächster Baum"], ["angel", "Nächster Fischplatz"], ["hacke", "Nächster Felsen"], ["essen", "Essen"], ["tomate", "Werfen"], ["beutel", "Tasche"]]

var spiel
var zieht := 0.0                    # > 0: Spieler dreht gerade selbst an der Kamera (< 0: lange nicht)
var _schrift: Font
var _fett: Font
var _hud: Control
var _titel: Control
var _fenster: PanelContainer
var _inhalt: VBoxContainer
var _art := ""                      # welches Fenster offen ist
var _arg = null
var _name_feld: LineEdit
var _titel_text: Label
var _chat_box: VBoxContainer
var _chat_feld: LineEdit
var _meldungen: VBoxContainer
var _ausruf: Label
var _ausruf_t := 0.0
var _laden := []
var _handel := []
var _karte: ColorRect
var _marken := []
var _xp_zeilen := {}
var _schwung_t := 0.0
var _knoepfe: HBoxContainer
var _zettel_entwurf := {"typ": "preis", "wer": "kaethe", "ware": "brot", "hoch": true, "wo": 0, "text": ""}
var _angebot := {"ware": "", "n": 1, "preis": 10}
var _bild := {}
# Finger und Maus
var _finger := {}                   # Nummer → [Start, jetzt, Zeit, Rolle]
var _maus := []
var _stick_mitte := Vector2.ZERO


func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_IGNORE
	_schrift = _font(500)
	_fett = _font(650)
	_tasten()
	var t := Theme.new()
	t.default_font = _schrift
	t.default_font_size = 17
	t.set_color("font_color", "Label", HELL)
	for k in [["normal", Color("2c4250"), RAND], ["hover", Color("3a5868"), GOLD], ["pressed", Color("1d2e38"), GOLD], ["disabled", Color(0.14, 0.19, 0.22, 0.8), Color("3b4a52")]]:
		t.set_stylebox(k[0], "Button", _kasten(k[1], k[2], 8, 1.5, 10, 5))
	t.set_stylebox("focus", "Button", StyleBoxEmpty.new())
	t.set_color("font_color", "Button", HELL)
	t.set_color("font_hover_color", "Button", Color.WHITE)
	t.set_color("font_disabled_color", "Button", Color("6d7d84"))
	t.set_stylebox("normal", "LineEdit", _kasten(Color(0.05, 0.08, 0.1, 0.9), RAND, 8, 1.5, 10, 6))
	t.set_stylebox("focus", "LineEdit", _kasten(Color(0.05, 0.08, 0.1, 0.95), GOLD, 8, 1.5, 10, 6))
	t.set_color("font_color", "LineEdit", HELL)
	t.set_stylebox("panel", "PanelContainer", _kasten(GRUND, RAND, 12, 2, 14, 12))
	theme = t
	var rand := TextureRect.new()
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.62, 1.0])
	g.colors = PackedColorArray([Color(0.09, 0.05, 0.10, 0.0), Color(0.09, 0.05, 0.10, 0.0), Color(0.09, 0.05, 0.10, 0.42)])
	var gt := GradientTexture2D.new()
	gt.gradient = g
	gt.fill = GradientTexture2D.FILL_RADIAL
	gt.fill_from = Vector2(0.5, 0.5)
	gt.fill_to = Vector2(1.1, 1.0)
	rand.texture = gt
	rand.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	rand.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	rand.stretch_mode = TextureRect.STRETCH_SCALE
	rand.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(rand)
	_hud_bauen()
	_titel_bauen()
	titel("")


func _font(w: int) -> Font:
	var f := FontVariation.new()
	f.base_font = load("res://fonts/Fredoka.ttf")
	f.variation_opentype = {TextServerManager.get_primary_interface().name_to_tag("wght"): w}
	return f


func _kasten(f: Color, r: Color, ecke := 10, dick := 2.0, px := 12, py := 8) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = f
	s.border_color = r
	s.set_border_width_all(int(ceil(dick)))
	s.set_corner_radius_all(ecke)
	s.content_margin_left = px
	s.content_margin_right = px
	s.content_margin_top = py
	s.content_margin_bottom = py
	return s


func _tasten() -> void:
	for a in [["vor", [KEY_W, KEY_UP]], ["zurueck", [KEY_S, KEY_DOWN]], ["links", [KEY_A, KEY_LEFT]], ["rechts", [KEY_D, KEY_RIGHT]], ["rennen", [KEY_SHIFT]]]:
		if InputMap.has_action(a[0]):
			continue
		InputMap.add_action(a[0], 0.2)
		for k in a[1]:
			var e := InputEventKey.new()
			e.physical_keycode = k
			InputMap.action_add_event(a[0], e)


func _txt(s: String, gr := 17, farbe := HELL, fett := false) -> Label:
	var l := Label.new()
	l.text = s
	l.add_theme_font_size_override("font_size", gr)
	l.add_theme_color_override("font_color", farbe)
	if fett:
		l.add_theme_font_override("font", _fett)
	l.mouse_filter = MOUSE_FILTER_IGNORE
	return l


func _umbruch(s: String, gr := 16, farbe := HELL) -> Label:
	var l := _txt(s, gr, farbe)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.size_flags_horizontal = SIZE_EXPAND_FILL
	return l


func _knopf(s: String, tat: Callable, an := true, gold := false) -> Button:
	var b := Button.new()
	b.text = s
	b.disabled = not an
	b.focus_mode = FOCUS_NONE
	b.custom_minimum_size.y = 38
	if gold:
		b.add_theme_stylebox_override("normal", _kasten(Color("d9962f"), Color("ffdf8a"), 8, 2, 14, 6))
		b.add_theme_stylebox_override("hover", _kasten(Color("edae45"), Color("fff0c0"), 8, 2, 14, 6))
		b.add_theme_stylebox_override("pressed", _kasten(Color("b97a20"), Color("ffdf8a"), 8, 2, 14, 6))
		b.add_theme_color_override("font_color", Color("2d1d0a"))
		b.add_theme_color_override("font_hover_color", Color("2d1d0a"))
		b.add_theme_color_override("font_pressed_color", Color("2d1d0a"))
		b.add_theme_font_override("font", _fett)
	b.pressed.connect(func():
		Sfx.play("click", -6.0)
		tat.call())
	return b


func _symbol(n: String) -> Texture2D:
	if not _bild.has(n):
		var p := "res://dorf/bilder/%s.png" % n
		_bild[n] = load(p) if ResourceLoader.exists(p) else null
	return _bild[n]


func _ikone(n: String, gr := 40.0) -> TextureRect:
	var t := TextureRect.new()
	t.texture = _symbol(n)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	t.custom_minimum_size = Vector2(gr, gr)
	t.mouse_filter = MOUSE_FILTER_IGNORE
	return t


func _zeile(teile: Array, luecke := 8) -> HBoxContainer:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", luecke)
	for t in teile:
		h.add_child(t)
		if t is Control and not t is Button:
			t.size_flags_vertical = SIZE_SHRINK_CENTER
	return h


func _schmal() -> bool:
	return size.x < 760.0


# ======================================================================
# Titelbild
# ======================================================================

func _titel_bauen() -> void:
	_titel = Control.new()
	_titel.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	_titel.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(_titel)


func titel(text: String) -> void:
	_hud.visible = false
	_titel.visible = true
	for k in _titel.get_children():
		k.queue_free()
	var p := PanelContainer.new()
	_titel.add_child(p)
	var schmal := _schmal()
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 9)
	p.add_child(v)
	var t := _txt("MUNCLER", 58 if not schmal else 46, GOLD, true)
	t.add_theme_color_override("font_outline_color", Color("3b2412"))
	t.add_theme_constant_override("outline_size", 12)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(t)
	var u := _txt("Man munkelt in Munkelbach …", 18, HELL)
	u.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(u)
	_name_feld = LineEdit.new()
	_name_feld.placeholder_text = "Wie heisst du?"
	_name_feld.max_length = 14
	_name_feld.text = spiel.mein_name
	_name_feld.alignment = HORIZONTAL_ALIGNMENT_CENTER
	_name_feld.add_theme_font_size_override("font_size", 21)
	_name_feld.text_changed.connect(func(s): spiel.mein_name = s.strip_edges())
	_name_feld.text_submitted.connect(func(_s): _los())
	_tippfeld(_name_feld, "Wie heisst du?")
	v.add_child(_name_feld)
	var g := GridContainer.new()
	g.columns = 2
	g.add_theme_constant_override("h_separation", 8)
	g.add_theme_constant_override("v_separation", 6)
	for e in [["haut", "Haut", 5], ["haar", "Haarfarbe", 6], ["frisur", "Frisur", 6], ["stoff", "Kleidung", 8], ["hut", "Hut", 5], ["bart", "Bart", 2], ["art", "Schnitt", 2]]:
		var b := _knopf(e[1] + "  ›", func(): _aendern(e[0], e[2]))
		b.size_flags_horizontal = SIZE_EXPAND_FILL
		g.add_child(b)
	var wuerfel := _knopf("Zufall", func():
		for e in [["haut", 5], ["haar", 6], ["frisur", 6], ["stoff", 8], ["hut", 5]]:
			spiel.aussehen[e[0]] = randi() % e[1]
		spiel.aussehen["bart"] = randi() % 3 == 0
		spiel.aussehen["art"] = "kleid" if randi() % 3 == 0 else "tunika"
		spiel.puppe_neu())
	wuerfel.size_flags_horizontal = SIZE_EXPAND_FILL
	g.add_child(wuerfel)
	v.add_child(g)
	var los := _knopf("INS DORF", _los, true, true)
	los.add_theme_font_size_override("font_size", 24)
	los.custom_minimum_size.y = 54
	v.add_child(los)
	var unten := _zeile([_knopf("Allein üben", func():
		if _name_ok():
			spiel.allein()), _knopf("Ton: an" if not Sfx.muted else "Ton: aus", func():
		Sfx.toggle_mute()
		titel(""))])
	for k in unten.get_children():
		k.size_flags_horizontal = SIZE_EXPAND_FILL
	v.add_child(unten)
	_titel_text = _umbruch(text, 16, ROT.lightened(0.3))
	_titel_text.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_titel_text.custom_minimum_size.x = 340
	v.add_child(_titel_text)
	p.custom_minimum_size.x = 380 if not schmal else 400
	if schmal:
		p.set_anchors_and_offsets_preset(PRESET_CENTER_BOTTOM)
		p.grow_horizontal = GROW_DIRECTION_BOTH
		p.grow_vertical = GROW_DIRECTION_BEGIN
		p.offset_top = -18
		p.offset_bottom = -18
	else:
		p.set_anchors_and_offsets_preset(PRESET_CENTER_RIGHT)
		p.grow_horizontal = GROW_DIRECTION_BEGIN
		p.grow_vertical = GROW_DIRECTION_BOTH
		p.offset_right = -size.x * 0.07
		p.offset_left = p.offset_right


func _aendern(was: String, n: int) -> void:
	var a: Dictionary = spiel.aussehen
	if was == "bart":
		a["bart"] = not a.get("bart", false)
	elif was == "art":
		a["art"] = "kleid" if a.get("art", "tunika") == "tunika" else "tunika"
	else:
		a[was] = (int(a.get(was, 0)) + 1) % n
	spiel.puppe_neu()


func _name_ok() -> bool:
	if spiel.mein_name.length() < 2:
		_titel_text.text = "Gib dir zuerst einen Namen (mindestens 2 Zeichen)."
		_name_feld.grab_focus()
		return false
	return true


func _los() -> void:
	if spiel.phase == "titel" and _name_ok():
		_titel_text.text = "Das Tor wird geöffnet …"
		spiel.online()


## Handy im Browser: Dort kommt keine Tastatur für Godot-Felder, darum fragt der Browser selbst
func _tippfeld(f: LineEdit, frage: String) -> void:
	if not (Net.touch and OS.has_feature("web")):
		return
	f.editable = false
	f.gui_input.connect(func(e):
		if e is InputEventMouseButton and e.pressed or e is InputEventScreenTouch and e.pressed:
			var r = JavaScriptBridge.eval("window.prompt(%s, %s)" % [JSON.stringify(frage), JSON.stringify(f.text)])
			if r != null:
				f.text = str(r).left(f.max_length if f.max_length > 0 else 120)
				f.text_changed.emit(f.text)
				if f == _chat_feld:
					_chat_los(f.text))


# ======================================================================
# Anzeigen im Spiel
# ======================================================================

func _hud_bauen() -> void:
	_hud = Control.new()
	_hud.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	_hud.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(_hud)
	var zeichnung := Control.new()
	zeichnung.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	zeichnung.mouse_filter = MOUSE_FILTER_IGNORE
	zeichnung.draw.connect(_zeichnen.bind(zeichnung))
	zeichnung.name = "Zeichnung"
	_hud.add_child(zeichnung)
	_karte = ColorRect.new()
	_karte.size = Vector2(150, 150)
	_karte.mouse_filter = MOUSE_FILTER_IGNORE
	var sh := Shader.new()
	sh.code = """shader_type canvas_item;
uniform sampler2D karte : filter_linear;
uniform vec2 mitte;
uniform float weit = 0.24;
void fragment() {
	vec2 p = UV * 2.0 - 1.0;
	float r = length(p);
	COLOR = texture(karte, mitte + p * weit);
	COLOR.rgb = mix(COLOR.rgb, vec3(0.08, 0.12, 0.15), smoothstep(0.9, 0.92, r));
	COLOR.rgb = mix(COLOR.rgb, vec3(0.45, 0.55, 0.58), smoothstep(0.93, 0.945, r) * (1.0 - smoothstep(0.97, 0.985, r)));
	COLOR.a = 1.0 - smoothstep(0.985, 1.0, r);
}"""
	var m := ShaderMaterial.new()
	m.shader = sh
	m.set_shader_parameter("karte", _kartenbild())
	_karte.material = m
	_hud.add_child(_karte)
	var ks := Control.new()
	ks.mouse_filter = MOUSE_FILTER_IGNORE
	ks.draw.connect(_karte_zeichnen.bind(ks))
	ks.name = "Symbole"
	_karte.add_child(ks)
	_meldungen = VBoxContainer.new()
	_meldungen.mouse_filter = MOUSE_FILTER_IGNORE
	_meldungen.alignment = BoxContainer.ALIGNMENT_END
	_hud.add_child(_meldungen)
	_ausruf = _txt("", 26, GOLD, true)
	_ausruf.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_ausruf.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_ausruf.add_theme_color_override("font_outline_color", Color("2a1a0c"))
	_ausruf.add_theme_constant_override("outline_size", 10)
	_hud.add_child(_ausruf)
	_chat_box = VBoxContainer.new()
	_chat_box.mouse_filter = MOUSE_FILTER_IGNORE
	_chat_box.alignment = BoxContainer.ALIGNMENT_END
	_chat_box.add_theme_constant_override("separation", 1)
	_hud.add_child(_chat_box)
	_chat_feld = LineEdit.new()
	_chat_feld.placeholder_text = "Enter: etwas sagen" if not Net.touch else "Etwas sagen …"
	_chat_feld.max_length = 120
	_chat_feld.text_submitted.connect(_chat_los)
	_chat_feld.modulate.a = 0.85
	_tippfeld(_chat_feld, "Was sagst du?")
	_hud.add_child(_chat_feld)
	_knoepfe = HBoxContainer.new()
	_knoepfe.add_theme_constant_override("separation", 6)
	for k in [["Können", "koennen"], ["Gerüchte", "geruechte"], ["Rang", "rang"], ["Menü", "menue"]]:
		var b := _knopf(k[0], func(): umschalten(k[1]))
		b.add_theme_font_size_override("font_size", 15)
		b.custom_minimum_size.y = 34
		_knoepfe.add_child(b)
	_hud.add_child(_knoepfe)
	_fenster = PanelContainer.new()
	_fenster.visible = false
	_hud.add_child(_fenster)
	var sc := ScrollContainer.new()
	sc.name = "Rolle"
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_inhalt = VBoxContainer.new()
	_inhalt.size_flags_horizontal = SIZE_EXPAND_FILL
	_inhalt.add_theme_constant_override("separation", 8)
	sc.add_child(_inhalt)
	_fenster.add_child(sc)


func _kartenbild() -> ImageTexture:
	var n := 304
	var im := Image.create(n, n, false, Image.FORMAT_RGB8)
	for y in n:
		for x in n:
			var wx := (x + 0.5) / n * 152.0 - 76.0
			var wz := (y + 0.5) / n * 152.0 - 76.0
			var b := Welt.belag(wx, wz)
			var c := Color("77a046").lerp(Color("b99a6c"), b.g).lerp(Color("d3c6ae"), b.r)
			if Welt.fluss(wx, wz) < 1.1:
				c = Color("4aa3b0")
			elif (wz < -38 or wz > 58) and b.g < 0.2:
				c = c.darkened(0.12 + 0.12 * Welt.rauschen(wx * 4, wz * 4))
			im.set_pixel(x, y, c)
	for k in spiel.welt.kaesten:
		var h: Vector2 = k[1]
		if h.x * h.y < 1.3 and h.y > 0.0 or h.y == 0.0 and h.x < 1.2:
			continue
		var r := h.length()
		for i in range(int(-r * 2) - 1, int(r * 2) + 2):
			for j in range(int(-r * 2) - 1, int(r * 2) + 2):
				var d := Vector2(i * 0.5, j * 0.5)
				var q := Vector2(d.x * k[2] - d.y * k[3], d.x * k[3] + d.y * k[2])
				if h.y > 0.0 and absf(q.x) < h.x and absf(q.y) < h.y or h.y == 0.0 and d.length() < h.x:
					var px := Vector2i(int((k[0].x + d.x + 76) * 2), int((k[0].y + d.y + 76) * 2))
					if px.x >= 0 and px.y >= 0 and px.x < n and px.y < n:
						im.set_pixelv(px, Color("4aa3b0") if k[0].length() < 1.0 else (Color("a9573f") if h.y > 1.2 else Color("8d8478")))
	im.generate_mipmaps()
	return ImageTexture.create_from_image(im)


func im_dorf(neu: bool) -> void:
	_titel.visible = false
	_hud.visible = true
	for k in _chat_box.get_children():
		k.queue_free()
	_marken.clear()
	if neu and not Net.bot:
		_oeffnen("hilfe")


func alles_zu() -> void:
	_schliessen(false)


func tippt() -> bool:
	return _chat_feld.has_focus() or get_viewport().gui_get_focus_owner() is LineEdit


func _process(_d: float) -> void:
	if _titel.visible:
		return
	# Anordnung (Hoch- und Querformat)
	var s := size
	var schmal := _schmal()
	_karte.position = Vector2(s.x - 166, 14)
	_karte.size = Vector2(150, 150)
	_knoepfe.position = Vector2(s.x - _knoepfe.size.x - 14, 206)
	var breit := minf(330.0, s.x * (0.3 if not schmal else 0.62))
	var unten := s.y - (64 if not Net.touch else 230 if schmal else 200)
	if schmal:
		unten = s.y - (150 if not Net.touch else 300)
	_chat_feld.position = Vector2(14, unten + 14 if not Net.touch else unten + 8)
	_chat_feld.size = Vector2(breit, 36)
	_chat_box.position = Vector2(20, unten - 170)
	_chat_box.size = Vector2(breit, 176)
	_meldungen.position = Vector2(s.x * 0.5 - 220, s.y - 400)
	_meldungen.size = Vector2(440, 230)
	_ausruf.position = Vector2(s.x * 0.5 - minf(300, s.x * 0.45), 96 if not schmal else 250)
	_ausruf.size.x = minf(600, s.x * 0.9)
	_chat_box.visible = not (_fenster.visible and size.x < 1100.0)
	_chat_feld.visible = _chat_box.visible
	if _fenster.visible:
		var w := minf(560.0 if _art in ["laden", "handel", "brett"] else 470.0, s.x - 24)
		var sc: ScrollContainer = _fenster.get_child(0)
		var h := minf(_inhalt.get_combined_minimum_size().y + 4, s.y - (150 if not schmal else 220))
		sc.custom_minimum_size = Vector2(w - 28, h)
		_fenster.size = Vector2(w, h + 24)
		_fenster.position = Vector2((s.x - w) * 0.5, maxf(12, (s.y - h - 24) * 0.46))


func takt(delta: float) -> void:
	zieht -= delta
	_schwung_t = maxf(0.0, _schwung_t - delta)
	_ausruf_t -= delta
	_ausruf.modulate.a = clampf(_ausruf_t, 0.0, 1.0)
	for f in _xp_zeilen.keys():
		_xp_zeilen[f][1] -= delta
		if _xp_zeilen[f][1] <= 0.0:
			_xp_zeilen.erase(f)
	for m in _marken.duplicate():
		m[1] -= delta
		if m[1] <= 0.0:
			_marken.erase(m)
	_hud.get_node("Zeichnung").queue_redraw()
	_karte.get_node("Symbole").queue_redraw()
	var h: Vector3 = spiel.held.position
	(_karte.material as ShaderMaterial).set_shader_parameter("mitte", Vector2((h.x + 76) / 152.0, (h.z + 76) / 152.0))


func _t_mitte(c: Control, p: Vector2, s: String, gr: int, f: Color, fett := true, rand := 5) -> void:
	var fo := _fett if fett else _schrift
	var b := fo.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, gr).x
	var q := p - Vector2(b * 0.5, 0)
	if rand > 0:
		c.draw_string_outline(fo, q, s, HORIZONTAL_ALIGNMENT_LEFT, -1, gr, rand, Color(0.1, 0.07, 0.05, 0.85 * f.a))
	c.draw_string(fo, q, s, HORIZONTAL_ALIGNMENT_LEFT, -1, gr, f)


func _balken(c: Control, p: Vector2, b: float, k: float, f: Color, s: String) -> void:
	c.draw_style_box(_kasten(Color(0.05, 0.07, 0.09, 0.9), Color("3a4b54"), 5, 1.5, 0, 0), Rect2(p, Vector2(b, 20)))
	if k > 0.02:
		var sb := _kasten(f, f.lightened(0.25), 4, 1, 0, 0)
		c.draw_style_box(sb, Rect2(p + Vector2(2, 2), Vector2((b - 4) * k, 16)))
	_t_mitte(c, p + Vector2(b * 0.5, 15.5), s, 14, Color.WHITE, true, 4)


func _herz(c: Control, m: Vector2, r: float, f: Color) -> void:
	var pts := PackedVector2Array()
	for i in 24:
		var t := TAU * i / 24.0
		pts.append(m + Vector2(16 * pow(sin(t), 3), -(13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t))) * r / 16.0)
	c.draw_colored_polygon(pts, f)


func _zeichnen(c: Control) -> void:
	if spiel.held == null or spiel.ich.is_empty():
		return
	var ich: Dictionary = spiel.ich
	var kam: Camera3D = spiel.kamera
	# --- Namen und Sprechblasen über den Köpfen
	var l: Array = spiel.leute.values()
	l.sort_custom(func(a, b): return a.position.distance_squared_to(kam.position) > b.position.distance_squared_to(kam.position))
	for w in l:
		var ab: float = w.position.distance_to(kam.position)
		var kopf: Vector3 = w.position + Vector3(0, w.hoch(), 0)
		if ab > 34.0 or kam.is_position_behind(kopf):
			continue
		var p := kam.unproject_position(kopf)
		if not Rect2(Vector2(-150, -80), size + Vector2(300, 260)).has_point(p):
			continue
		var a := clampf((34.0 - ab) / 8.0, 0.0, 1.0)
		if w != spiel.held and w.art not in ["schwein", "huhn", "ente"] and ab < 24.0:
			var f := Color("9fe3ff") if w.art == "spieler" else GOLD if w.art == "haendler" else HELL
			_t_mitte(c, p, w.nm, 16 if ab < 14.0 else 13, Color(f, a * clampf((24.0 - ab) / 8.0, 0.0, 1.0)))
			if w.amt != "" and ab < 13.0:
				_t_mitte(c, p - Vector2(0, 17), w.amt, 12, Color(MATT, a), false, 4)
				p.y -= 14
		if w.blase_t > 0.0:
			_blase(c, p - Vector2(0, 24), w.blase, minf(a, w.blase_t * 2.0))
	# --- oben links: Ansehen, Ausdauer, Gold
	c.draw_style_box(_kasten(GRUND, RAND, 10, 2, 0, 0), Rect2(14, 14, 290, 92))
	_herz(c, Vector2(36, 33), 11, ROT)
	_balken(c, Vector2(56, 23), 236, ich["ansehen"] / 100.0, Color("c9382f"), "Ansehen %d" % ich["ansehen"])
	c.draw_colored_polygon(PackedVector2Array([Vector2(39, 47), Vector2(28, 62), Vector2(35, 62), Vector2(32, 73), Vector2(44, 57), Vector2(37, 57)]), GOLD)
	_balken(c, Vector2(56, 50), 236, spiel.ausdauer / 100.0, Color("58ab3d"), "Ausdauer")
	c.draw_texture_rect(_symbol("muenze"), Rect2(22, 73, 30, 30), false)
	c.draw_string(_fett, Vector2(58, 96), "%d Gold" % ich["gold"], HORIZONTAL_ALIGNMENT_LEFT, -1, 18, GOLD)
	var voll := Daten.voll({"inv": ich["inv"]})
	var platz := Daten.platz({"tasche": ich["tasche"]})
	c.draw_string(_schrift, Vector2(190, 96), "Tasche %d/%d" % [voll, platz], HORIZONTAL_ALIGNMENT_LEFT, -1, 15, ROT.lightened(0.2) if voll >= platz else MATT)
	# --- Auftrag
	var au: Array = ich["auftrag"]
	if au.size() > 3 and not (_fenster.visible and size.x < 1100.0):
		var kopf := "Einstieg %d von %d" % [au[5], au[6]] if au[6] > 0 else "Auftrag"
		var br := 290.0
		var hh := _schrift.get_multiline_string_size(au[0], HORIZONTAL_ALIGNMENT_LEFT, br - 24, 15).y
		c.draw_style_box(_kasten(Color(GRUND, 0.8), Color(GOLD, 0.5), 10, 1.5, 0, 0), Rect2(14, 114, br, hh + 54))
		c.draw_string(_fett, Vector2(26, 133), kopf, HORIZONTAL_ALIGNMENT_LEFT, -1, 14, GOLD)
		c.draw_multiline_string(_schrift, Vector2(26, 151), au[0], HORIZONTAL_ALIGNMENT_LEFT, br - 24, 15, -1, HELL)
		c.draw_string(_fett, Vector2(26, 114 + hh + 44), "%d / %d" % [au[1], au[2]], HORIZONTAL_ALIGNMENT_LEFT, -1, 15, GRUEN)
		c.draw_string(_schrift, Vector2(100, 114 + hh + 44), "Lohn: %d Gold" % au[3], HORIZONTAL_ALIGNMENT_LEFT, -1, 14, MATT)
	# --- Erfahrung, die gerade dazukommt
	var y := 248.0 if not _schmal() else 252.0
	for f in _xp_zeilen:
		var xp := float(ich["xp"].get(f, 0))
		var s := Daten.stufe(xp)
		var von := Daten.xp_fuer(s)
		var bis := Daten.xp_fuer(s + 1)
		var a2 := clampf(_xp_zeilen[f][1], 0.0, 1.0)
		c.draw_style_box(_kasten(Color(GRUND, 0.85 * a2), Color(RAND, a2), 8, 1.5, 0, 0), Rect2(size.x - 216, y, 202, 40))
		c.draw_string(_fett, Vector2(size.x - 206, y + 17), "%s %d" % [Daten.FAEHIG[f][0], s], HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color(HELL, a2))
		c.draw_string(_fett, Vector2(size.x - 64, y + 17), "+%d" % _xp_zeilen[f][0], HORIZONTAL_ALIGNMENT_RIGHT, 42, 14, Color(GRUEN, a2))
		c.draw_rect(Rect2(size.x - 206, y + 25, 182, 7), Color(0, 0, 0, 0.6 * a2))
		c.draw_rect(Rect2(size.x - 206, y + 25, 182 * clampf((xp - von) / (bis - von), 0, 1), 7), Color(GOLD, a2))
		y += 46
	# --- Schnellplätze
	var r := _slot_feld()
	for i in SLOTS.size():
		var q := Rect2(r.position + Vector2(i * 68, 0), Vector2(62, 62))
		var zahl := ""
		var bild: String = SLOTS[i][0]
		var da := true
		match i:
			0, 1, 2:
				zahl = "I".repeat(int(ich["wz"].get(bild, 1))).replace("IIII", "IV")
			3:
				bild = bestes_essen()
				da = bild != ""
				zahl = str(int(ich["inv"].get(bild, 0))) if da else ""
				if not da:
					bild = "brot"
			4:
				da = int(ich["inv"].get("tomate", 0)) + int(ich["inv"].get("verkohlt", 0)) > 0
				bild = "tomate" if int(ich["inv"].get("tomate", 0)) > 0 or not da else "verkohlt"
				zahl = str(int(ich["inv"].get(bild, 0))) if da else ""
			5:
				zahl = "%d/%d" % [voll, platz]
		var aktiv: bool = spiel.arbeit != "" and i < 3 and spiel.held.figur.werkzeug == SLOTS[i][0]
		c.draw_style_box(_kasten(GRUND, GOLD if aktiv or i == 5 and _art == "tasche" else RAND, 9, 2, 0, 0), q)
		if _symbol(bild):
			c.draw_texture_rect(_symbol(bild), Rect2(q.position + Vector2(8, 5), Vector2(46, 46)), false, Color(1, 1, 1, 1.0 if da else 0.25))
		_t_mitte(c, q.position + Vector2(50, 57) if not Net.touch else q.position + Vector2(44, 57), zahl, 13, GOLD, true, 4)
		if not Net.touch:
			_t_mitte(c, q.position + Vector2(10, 16), str(i + 1), 12, MATT, true, 3)
	# --- Hinweis, was E gerade tut
	if not spiel.nahes.is_empty() and not _fenster.visible:
		var n: Dictionary = spiel.nahes
		var p3: Vector3 = n["pos"] + Vector3(0, n["hoch"], 0)
		if n["typ"] == "wesen" and spiel.leute.has(n["id"]):
			p3 = spiel.leute[n["id"]].position + Vector3(0, n["hoch"] * 0.6, 0)
		if not kam.is_position_behind(p3):
			var p := kam.unproject_position(p3)
			p.x = clampf(p.x, 130, size.x - 130)
			p.y = clampf(p.y, 150, size.y - 190)
			var t: String = n["text"]
			var sperr := ""
			if n.has("stufe") and Daten.stufe(float(ich["xp"].get(n["stufe"][0], 0))) < n["stufe"][1]:
				sperr = "ab %s %d" % [Daten.FAEHIG[n["stufe"][0]][0], n["stufe"][1]]
			var br := _fett.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x + (52 if not Net.touch else 28)
			c.draw_style_box(_kasten(GRUND, GOLD if sperr == "" else RAND, 9, 2, 0, 0), Rect2(p - Vector2(br * 0.5, 17), Vector2(br, 34)))
			if not Net.touch:
				c.draw_style_box(_kasten(GOLD, Color("fff0c0"), 5, 1, 0, 0), Rect2(p - Vector2(br * 0.5 - 8, 11), Vector2(23, 22)))
				_t_mitte(c, p + Vector2(-br * 0.5 + 19.5, 6), "E", 16, Color("2d1d0a"), true, 0)
			c.draw_string(_fett, p + Vector2(-br * 0.5 + (38 if not Net.touch else 14), 6), t, HORIZONTAL_ALIGNMENT_LEFT, -1, 16, HELL)
			if sperr != "":
				_t_mitte(c, p + Vector2(0, 34), sperr, 14, ROT.lightened(0.25))
	# --- Takt beim Arbeiten: im goldenen Bereich klicken
	if spiel.arbeit != "":
		var m := kam.unproject_position(spiel.held.position + Vector3(0, 2.5, 0))
		var k: float = 1.0 - spiel.arbeit_t / spiel.arbeit_d
		c.draw_arc(m, 25, 0, TAU, 40, Color(0.06, 0.09, 0.11, 0.75), 11, true)
		if not spiel.arbeit.begins_with("~"):
			c.draw_arc(m, 25, -PI / 2 + TAU * 0.64, -PI / 2 + TAU * 0.97, 16, Color("a8741c"), 8, true)
		c.draw_arc(m, 25, -PI / 2, -PI / 2 + TAU * k, 40, GRUEN if k < 0.64 or spiel.arbeit.begins_with("~") else GOLD, 5, true)
		if spiel.geschwungen:
			_t_mitte(c, m + Vector2(0, 6), "Gut!" if _schwung_t > 0.0 else "…", 15, GOLD)
		elif not spiel.arbeit.begins_with("~") and k > 0.64:
			_t_mitte(c, m + Vector2(0, 6), "Jetzt!", 14, Color.WHITE)
	if spiel.am_pranger > 0.0:
		_t_mitte(c, Vector2(size.x * 0.5, size.y * 0.3), "Am Pranger! Noch %d Sekunden" % int(ceil(spiel.am_pranger)), 26, ROT.lightened(0.25), true, 9)
		_t_mitte(c, Vector2(size.x * 0.5, size.y * 0.3 + 28), "Duck dich vor den Tomaten. Geht nicht? Eben.", 17, HELL)
	if spiel.fest:
		_t_mitte(c, Vector2(size.x * 0.5, 40), "DORFFEST: doppelte Erfahrung!", 20, GOLD, true, 8)
	# --- Daumen-Stick
	if Net.touch:
		var h := _stick_ort()
		var aktiv := false
		for f in _finger.values():
			if f[3] == "stick":
				aktiv = true
				h = f[0]
				c.draw_circle(h, 62, Color(0.08, 0.12, 0.15, 0.45))
				c.draw_circle(h + (f[1] - f[0]).limit_length(62), 28, Color(GOLD, 0.8))
		if not aktiv:
			c.draw_circle(h, 62, Color(0.08, 0.12, 0.15, 0.32))
			c.draw_circle(h, 28, Color(HELL, 0.35))
		var t := _tat_ort()
		if not spiel.nahes.is_empty() or spiel.arbeit != "":
			c.draw_circle(t, 43, Color(0.08, 0.12, 0.15, 0.85))
			c.draw_circle(t, 38, GOLD)
			_t_mitte(c, t + Vector2(0, 6), "JETZT" if spiel.arbeit != "" else "TU ES", 17, Color("2d1d0a"), true, 0)


func _blase(c: Control, p: Vector2, s: String, a: float) -> void:
	var br := minf(230.0, _schrift.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, 15).x + 2)
	var h := _schrift.get_multiline_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, br, 15).y
	var r := Rect2(p - Vector2(br * 0.5 + 10, h + 12), Vector2(br + 20, h + 12))
	c.draw_style_box(_kasten(Color(0.99, 0.96, 0.88, 0.96 * a), Color(0.42, 0.3, 0.2, a), 10, 2, 0, 0), r)
	c.draw_colored_polygon(PackedVector2Array([p + Vector2(-7, -1), p + Vector2(7, -1), p + Vector2(0, 8)]), Color(0.99, 0.96, 0.88, 0.96 * a))
	c.draw_multiline_string(_schrift, r.position + Vector2(10, 19), s, HORIZONTAL_ALIGNMENT_LEFT, br, 15, -1, Color(TINTE, a))


func _karte_zeichnen(c: Control) -> void:
	if spiel.held == null:
		return
	var m := _karte.size * 0.5
	var h: Vector3 = spiel.held.position
	var mass := m.x / (0.24 * 152.0)
	var punkt := func(x: float, z: float, rand := false) -> Vector2:
		var d := Vector2(x - h.x, z - h.z) * mass
		return m + (d.limit_length(m.x * 0.86) if rand else d)
	for w in spiel.leute.values():
		var p: Vector2 = punkt.call(w.position.x, w.position.z)
		if w != spiel.held and p.distance_to(m) < m.x * 0.88:
			var f := Color("5cc8ff") if w.art == "spieler" else GOLD if w.art == "haendler" else Color("ff9d90") if w.art == "schwein" else Color(1, 1, 1, 0.75)
			c.draw_circle(p, 3.6 if w.art in ["spieler", "haendler"] else 2.2, Color(0, 0, 0, 0.6))
			c.draw_circle(p, 2.7 if w.art in ["spieler", "haendler"] else 1.6, f)
	for e in [["bier", 16.6, -4.0], ["zettel", 6.5, -5.0], ["axt", 2.0, -44.0], ["angel", -10.0, 44.0], ["hacke", -55.0, -5.0], ["brett", -33.0, 14.0], ["weizen", 40.0, 8.0], ["hammer", -32.0, -13.0]]:
		var p: Vector2 = punkt.call(e[1], e[2])
		if p.distance_to(m) < m.x * 0.84 and _symbol(e[0]):
			c.draw_texture_rect(_symbol(e[0]), Rect2(p - Vector2(9, 9), Vector2(18, 18)), false)
	var au: Array = spiel.ich.get("auftrag", [])
	if au.size() > 4 and au[4] is Vector2:
		c.draw_circle(punkt.call(au[4].x, au[4].y, true), 5.5, Color("3b2412"))
		c.draw_circle(punkt.call(au[4].x, au[4].y, true), 4.0, GOLD)
	for k in _marken:
		var p: Vector2 = punkt.call(k[0].x, k[0].z, true)
		c.draw_circle(p, 5.0 + 2.0 * sin(Time.get_ticks_msec() * 0.008), ROT)
	var r: float = -spiel.held.rotation.y
	var pf := PackedVector2Array()
	for q in [Vector2(0, -9), Vector2(6, 7), Vector2(0, 3.5), Vector2(-6, 7)]:
		pf.append(m + q.rotated(r))
	c.draw_colored_polygon(pf, Color("2d7fd0"))
	pf.append(pf[0])
	c.draw_polyline(pf, Color.WHITE, 1.6, true)
	_t_mitte(c, Vector2(m.x, 12), "N", 14, HELL)
	var ort := Welt.ort(h)
	var br := _fett.get_string_size(ort, HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x + 24
	c.draw_style_box(_kasten(GRUND, RAND, 8, 1.5, 0, 0), Rect2(m.x - br * 0.5, 151, br, 28))
	_t_mitte(c, Vector2(m.x, 171), ort, 16, HELL, true, 0)


func _slot_feld() -> Rect2:
	var b := 6 * 68.0 - 6
	return Rect2((size.x - b) * 0.5, size.y - 74, b, 62)


func _stick_ort() -> Vector2:
	return Vector2(96, size.y - (112 if not _schmal() else 168))


func _tat_ort() -> Vector2:
	return Vector2(size.x - 76, size.y - (112 if not _schmal() else 168))


func bestes_essen() -> String:
	var best := ""
	for w in spiel.ich.get("inv", {}):
		if Daten.WAREN[w][3] >= 15 and w != "bier" and (best == "" or Daten.WAREN[w][3] < Daten.WAREN[best][3]):
			best = w
	return best


func slot(i: int) -> void:
	match i:
		0, 1, 2:
			_schliessen()
			spiel.naechstes(SLOTS[i][0])
		3:
			var w := bestes_essen()
			if w != "":
				spiel.tu("iss", [w])
			else:
				meldung("Du hast nichts Richtiges zu essen.", "nein")
		4:
			var best = null
			var bd := 14.0
			for w in spiel.leute.values():
				if w == spiel.held or w.art not in ["spieler", "dorf", "haendler"]:
					continue
				var d: float = w.position.distance_to(spiel.held.position) - (12.0 if w.pose == "pranger" else 0.0)
				if d < bd:
					bd = d
					best = w
			if best:
				spiel.tu("wirf", [best.id])
		5:
			umschalten("tasche")


# ======================================================================
# Maus, Tasten, Finger
# ======================================================================

func _unhandled_input(e: InputEvent) -> void:
	if not _hud.visible or spiel.held == null:
		return
	if e is InputEventKey and e.pressed and not e.echo:
		if tippt():
			if e.keycode == KEY_ESCAPE:
				_chat_feld.release_focus()
			return
		match e.physical_keycode:
			KEY_E:
				if _fenster.visible:
					_schliessen()
				else:
					spiel.benutzen()
			KEY_SPACE:
				spiel.schwung()
			KEY_ENTER, KEY_KP_ENTER:
				_chat_feld.grab_focus()
			KEY_ESCAPE:
				if _fenster.visible:
					_schliessen()
				else:
					_oeffnen("menue")
			KEY_I, KEY_T:
				umschalten("tasche")
			KEY_K:
				umschalten("koennen")
			KEY_G:
				umschalten("geruechte")
			KEY_R:
				umschalten("rang")
			KEY_M:
				Sfx.toggle_mute()
			KEY_F:
				spiel.winken()
			KEY_1, KEY_2, KEY_3, KEY_4, KEY_5, KEY_6:
				slot(e.physical_keycode - KEY_1)
			_:
				return
		get_viewport().set_input_as_handled()
		return
	if Net.touch:
		_finger_ein(e)
		return
	if e is InputEventMouseButton:
		if e.button_index == MOUSE_BUTTON_WHEEL_UP and e.pressed:
			spiel.abstand = clampf(spiel.abstand - 0.5, 2.2, 11.0)
		elif e.button_index == MOUSE_BUTTON_WHEEL_DOWN and e.pressed:
			spiel.abstand = clampf(spiel.abstand + 0.5, 2.2, 11.0)
		elif e.button_index in [MOUSE_BUTTON_LEFT, MOUSE_BUTTON_RIGHT]:
			if e.pressed:
				_chat_feld.release_focus()
				_maus = [e.position, e.button_index, false]
			elif _maus.size() and _maus[1] == e.button_index:
				if not _maus[2] and e.button_index == MOUSE_BUTTON_LEFT:
					_tipp(e.position)
				_maus = []
	elif e is InputEventMagnifyGesture:
		spiel.abstand = clampf(spiel.abstand / e.factor, 2.2, 11.0)
	elif e is InputEventMouseMotion and _maus.size():
		if _maus[2] or e.position.distance_to(_maus[0]) > 7.0:
			_maus[2] = true
			spiel.drehen(e.relative)
			zieht = 1.5


func _tipp(p: Vector2) -> void:
	var r := _slot_feld()
	if r.has_point(p):
		slot(clampi(int((p.x - r.position.x) / 68.0), 0, 5))
	elif _fenster.visible:
		_schliessen()
	else:
		spiel.antippen(p)


func _finger_ein(e: InputEvent) -> void:
	if e is InputEventScreenTouch:
		if e.pressed:
			var rolle := "blick"
			if _tat_ort().distance_to(e.position) < 52 and (not spiel.nahes.is_empty() or spiel.arbeit != ""):
				rolle = "tat"
				if spiel.arbeit != "" and not spiel.arbeit.begins_with("~"):
					spiel.schwung()
				else:
					spiel.benutzen()
			elif e.position.distance_to(_stick_ort()) < 120:
				rolle = "stick"
			_finger[e.index] = [e.position, e.position, Time.get_ticks_msec(), rolle]
		elif _finger.has(e.index):
			var f: Array = _finger[e.index]
			_finger.erase(e.index)
			if f[3] == "stick":
				spiel.daumen = Vector2.ZERO
			elif f[3] == "blick" and f[0].distance_to(f[1]) < 14 and Time.get_ticks_msec() - f[2] < 400:
				_tipp(e.position)
	elif e is InputEventScreenDrag and _finger.has(e.index):
		var f: Array = _finger[e.index]
		var vor: Vector2 = f[1]
		f[1] = e.position
		if f[3] == "stick":
			var d: Vector2 = (f[1] - f[0]) / 62.0
			spiel.daumen = d.limit_length(1.0) if d.length() > 0.18 else Vector2.ZERO
			spiel.daumen_renn = d.length() > 1.25
		elif f[3] == "blick":
			var andere := _finger.values().filter(func(x): return x[3] == "blick" and x != f)
			if andere.size():
				var o: Vector2 = andere[0][1]
				spiel.abstand = clampf(spiel.abstand * vor.distance_to(o) / maxf(20.0, f[1].distance_to(o)), 2.2, 11.0)
			else:
				spiel.drehen((f[1] - vor) * 1.3)
				zieht = 1.5


func _notification(was: int) -> void:
	if was == NOTIFICATION_WM_WINDOW_FOCUS_OUT or was == NOTIFICATION_APPLICATION_FOCUS_OUT:
		_finger.clear()
		_maus = []
		if spiel:
			spiel.daumen = Vector2.ZERO


# ======================================================================
# Kurze Nachrichten
# ======================================================================

func meldung(s: String, art := "info") -> void:
	var l := _umbruch(s, 18, {"nein": ROT.lightened(0.3), "gold": GOLD, "gut": GRUEN.lightened(0.15)}.get(art, HELL))
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.add_theme_font_override("font", _fett)
	l.add_theme_color_override("font_outline_color", Color(0.08, 0.06, 0.04, 0.9))
	l.add_theme_constant_override("outline_size", 7)
	_meldungen.add_child(l)
	if _meldungen.get_child_count() > 5:
		_meldungen.get_child(0).queue_free()
	var t := l.create_tween()
	t.tween_interval(3.2 + s.length() * 0.02)
	t.tween_property(l, "modulate:a", 0.0, 0.6)
	t.tween_callback(l.queue_free)


func fund(w: String, n: int, gut: bool) -> void:
	meldung("+%s%s" % [Daten.ware(w, n), "  (Guter Schwung!)" if gut else ""], "gut" if w != "verkohlt" else "nein")


func ausruf(s: String) -> void:
	_ausruf.text = s
	_ausruf_t = 7.0


func geschafft(gold: int, alles: bool) -> void:
	ausruf("Geschafft! +%d Gold" % gold if not alles else "Du kennst jetzt das Dorf! Ab hier machst du, was du willst. Neue Aufträge gibt es laufend.")


func stufe(f: String, n: int) -> void:
	var neu: Array = []
	for a in Daten.ARTEN.values():
		if a[0] == f and a[1] == n:
			neu.append(a[8])
	for r in Daten.REZEPTE:
		if r[4] == f and r[5] == n:
			neu.append(Daten.WAREN[r[1]][0])
	ausruf("%s Stufe %d!%s" % [Daten.FAEHIG[f][0], n, "\nNeu: " + ", ".join(neu) if neu.size() else ""])


func xp(f: String, n: float) -> void:
	_xp_zeilen[f] = [int(n) + (_xp_zeilen[f][0] if _xp_zeilen.has(f) else 0), 4.0]


func schwung_gut() -> void:
	_schwung_t = 0.6


func marke(p: Vector3) -> void:
	_marken.append([p, 60.0])


func chat(wer: String, s: String, art: String) -> void:
	var l := _umbruch((wer + ": " if wer != "" else "") + s, 15, {"spieler": Color.WHITE, "ausruf": GOLD}.get(art, MATT))
	l.add_theme_color_override("font_outline_color", Color(0.05, 0.05, 0.05, 0.85))
	l.add_theme_constant_override("outline_size", 5)
	_chat_box.add_child(l)
	while _chat_box.get_child_count() > 7:
		var k := _chat_box.get_child(0)
		_chat_box.remove_child(k)
		k.queue_free()
	var t := l.create_tween()
	t.tween_interval(25.0)
	t.tween_property(l, "modulate:a", 0.0, 1.5)
	t.tween_callback(l.queue_free)


func _chat_los(s: String) -> void:
	if s.strip_edges() != "":
		spiel.tu("chat", [s.left(120)])
	_chat_feld.clear()
	_chat_feld.release_focus()


func pranger(sek: float) -> void:
	if sek > 0.0:
		_schliessen()


# ======================================================================
# Fenster
# ======================================================================

func umschalten(a: String) -> void:
	if _art == a:
		_schliessen()
	else:
		_oeffnen(a)
		if a == "rang":
			spiel.tu("rang")


func _schliessen(melden := true) -> void:
	if melden and _art == "handel" and _handel.size():
		spiel.tu("handelweg")
	_handel = []
	_art = ""
	_fenster.visible = false
	get_viewport().gui_release_focus()


func _oeffnen(a: String, arg = null) -> void:
	if _art == "handel" and a != "handel" and _handel.size():
		spiel.tu("handelweg")
		_handel = []
	var gleich := _art == a
	_art = a
	_arg = arg
	_fenster.visible = true
	for k in _inhalt.get_children():
		_inhalt.remove_child(k)
		k.queue_free()
	if not gleich:
		(_fenster.get_child(0) as ScrollContainer).scroll_vertical = 0
	call("_f_" + a)


func _kopf(s: String, unter := "") -> void:
	var t := _txt(s, 24, GOLD, true)
	t.size_flags_horizontal = SIZE_EXPAND_FILL
	t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	var x := _knopf(" × ", func(): _schliessen())
	x.add_theme_font_size_override("font_size", 20)
	_inhalt.add_child(_zeile([t, x]))
	if unter != "":
		_inhalt.add_child(_umbruch(unter, 15, MATT))


func ich_neu() -> void:
	if _art in ["tasche", "werkstatt", "stand", "bau", "koennen", "geruechte"]:
		_oeffnen(_art, _arg)


func staende_neu() -> void:
	if _art == "stand":
		_oeffnen("stand", _arg)


func brett_neu() -> void:
	if _art == "brett":
		_oeffnen("brett")


func bau_neu() -> void:
	if _art == "bau":
		_oeffnen("bau")


func _f_hilfe() -> void:
	_kopf("Willkommen in Munkelbach!")
	_inhalt.add_child(_umbruch("Ein Dorf voller Händler, Schweine und Gerüchte. Sammle, koche, schmiede, handle mit anderen und munkle dich nach oben. Alle hier sind echte Leute – ausser denen, die es nicht sind.", 17))
	var z := [["Laufen", "W A S D oder auf den Boden klicken, Shift rennt"], ["Umsehen", "Maus ziehen, Rad zoomt"], ["Etwas tun", "E oder direkt anklicken"], ["Schwung", "Beim Arbeiten klicken, wenn «Jetzt!» steht"], ["Reden", "Enter, winken mit F"]]
	if Net.touch:
		z = [["Laufen", "Stick links oder auf den Boden tippen"], ["Umsehen", "Über den Bildschirm ziehen"], ["Etwas tun", "Goldener Knopf oder direkt antippen"], ["Schwung", "Beim Arbeiten tippen, wenn «Jetzt!» steht"], ["Tempo", "Stick weit hinausziehen = rennen"]]
	for e in z:
		var a := _txt(e[0], 16, GOLD, true)
		a.custom_minimum_size.x = 92
		_inhalt.add_child(_zeile([a, _umbruch(e[1], 16)]))
	_inhalt.add_child(_umbruch("Oben links steht, was du als Nächstes tun kannst. Der goldene Punkt auf der Karte zeigt, wo.", 16, MATT))
	_inhalt.add_child(_knopf("Los geht's!", func(): _schliessen(), true, true))


func _f_menue() -> void:
	_kopf("Menü")
	_inhalt.add_child(_knopf("Ton: aus" if Sfx.muted else "Ton: an", func():
		Sfx.toggle_mute()
		_oeffnen("menue")))
	_inhalt.add_child(_knopf("Wie geht das alles?", func(): _oeffnen("hilfe")))
	_inhalt.add_child(_knopf("Winken", func():
		_schliessen()
		spiel.winken()))
	_inhalt.add_child(_knopf("Dorf verlassen", func(): spiel.verlassen()))
	_inhalt.add_child(_umbruch("Dein Spielstand wird automatisch gespeichert und gehört zu diesem Gerät.", 14, MATT))


func _f_tasche() -> void:
	var ich: Dictionary = spiel.ich
	_kopf("Tasche  %d/%d" % [Daten.voll({"inv": ich["inv"]}), Daten.platz({"tasche": ich["tasche"]})], "Antippen zum Essen. Grössere Taschen hat Meister Quack.")
	var g := GridContainer.new()
	g.columns = 5 if not _schmal() else 4
	g.add_theme_constant_override("h_separation", 6)
	g.add_theme_constant_override("v_separation", 6)
	for w in Daten.WAREN:
		if ich["inv"].has(w):
			g.add_child(_warenfeld(w, int(ich["inv"][w]), func():
				if Daten.WAREN[w][3] > 0:
					spiel.tu("iss", [w])
				else:
					meldung(Daten.WAREN[w][4])))
	if g.get_child_count() == 0:
		_inhalt.add_child(_umbruch("Gähnende Leere. Und ein Krümel."))
	_inhalt.add_child(g)


func _warenfeld(w: String, n: int, tat: Callable) -> Button:
	var b := _knopf("", tat)
	b.custom_minimum_size = Vector2(80, 88)
	b.tooltip_text = "%s\n%s" % [Daten.WAREN[w][0], Daten.WAREN[w][4]]
	var i := _ikone(w, 50)
	i.position = Vector2(15, 4)
	i.size = Vector2(50, 50)
	b.add_child(i)
	var l := _txt(Daten.WAREN[w][0], 12)
	# lange Namen etwas kleiner, damit sie ins Feld passen
	var gr := 12
	while gr > 8 and l.get_theme_font("font").get_string_size(l.text, HORIZONTAL_ALIGNMENT_LEFT, -1, gr).x > 74.0:
		gr -= 1
	l.add_theme_font_size_override("font_size", gr)
	l.clip_text = true
	l.position = Vector2(2, 66)
	l.size = Vector2(76, 16)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	b.add_child(l)
	var z := _txt(str(n), 16, GOLD, true)
	z.position = Vector2(50, 44)
	z.size = Vector2(26, 20)
	z.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	z.add_theme_color_override("font_outline_color", Color(0.06, 0.06, 0.06))
	z.add_theme_constant_override("outline_size", 5)
	b.add_child(z)
	return b


func _f_koennen() -> void:
	var ich: Dictionary = spiel.ich
	_kopf("Können", "Übung macht schneller und schaltet Neues frei.")
	for f in Daten.FAEHIG:
		var xp := float(ich["xp"].get(f, 0))
		var s := Daten.stufe(xp)
		var von := Daten.xp_fuer(s)
		var bis := Daten.xp_fuer(s + 1)
		var v := VBoxContainer.new()
		v.size_flags_horizontal = SIZE_EXPAND_FILL
		v.add_theme_constant_override("separation", 2)
		var naechst := ""
		var ab := 99
		for a in Daten.ARTEN.values():
			if a[0] == f and a[1] > s and a[1] < ab:
				ab = a[1]
				naechst = a[8]
		for r in Daten.REZEPTE:
			if r[4] == f and r[5] > s and r[5] < ab:
				ab = r[5]
				naechst = Daten.WAREN[r[1]][0]
		v.add_child(_txt("%s  %d" % [Daten.FAEHIG[f][0], s], 17, HELL, true))
		var p := ProgressBar.new()
		p.show_percentage = false
		p.custom_minimum_size.y = 10
		p.max_value = maxf(1, bis - von)
		p.value = xp - von
		p.add_theme_stylebox_override("background", _kasten(Color(0, 0, 0, 0.5), Color("3a4b54"), 4, 1, 0, 0))
		p.add_theme_stylebox_override("fill", _kasten(GOLD, GOLD, 4, 0, 0, 0))
		v.add_child(p)
		if naechst != "":
			v.add_child(_txt("Ab Stufe %d: %s" % [ab, naechst], 13, MATT))
		_inhalt.add_child(_zeile([_ikone(Daten.FAEHIG[f][1], 44), v], 12))


func _f_geruechte() -> void:
	_kopf("Man munkelt …", "Was du im Dorf aufgeschnappt hast. Nicht alles davon stimmt.")
	var l: Array = spiel.ich.get("kennt", [])
	if l.is_empty():
		_inhalt.add_child(_umbruch("Noch nichts. Sprich Leute im Dorf an und belausche sie."))
	for g in l:
		_inhalt.add_child(_papier("«%s»" % g["text"], "von %s%s" % [g["von"], _gefuehl(g["gefuehl"])]))


func _gefuehl(g: String) -> String:
	return {"echt": "   ·   Bauchgefühl: klingt echt", "faul": "   ·   Bauchgefühl: da ist was faul"}.get(g, "")


func _papier(s: String, unter := "", rest: Array = []) -> PanelContainer:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _kasten(PAPIER, Color("b08d5b"), 4, 1.5, 12, 8))
	var v := VBoxContainer.new()
	v.add_child(_umbruch(s, 17, TINTE))
	if unter != "":
		v.add_child(_umbruch(unter, 13, Color("8a6a48")))
	for r in rest:
		v.add_child(r)
	p.add_child(v)
	return p


func _f_rang() -> void:
	_kopf("Die Tüchtigsten", "Zusammengezählte Stufen aller Fähigkeiten.")
	if _arg == null:
		_inhalt.add_child(_umbruch("Einen Moment …"))
		return
	_inhalt.add_child(_umbruch("Gerade im Dorf: %d" % _arg[1], 15, GRUEN))
	var g := GridContainer.new()
	g.columns = 4
	g.add_theme_constant_override("h_separation", 18)
	for t in ["", "Name", "Stufen", "Gold"]:
		g.add_child(_txt(t, 14, MATT))
	var i := 1
	for z in _arg[0]:
		var f := GOLD if z[0] == spiel.mein_name else HELL
		g.add_child(_txt("%d." % i, 16, f))
		var n := _txt(str(z[0]), 16, f, true)
		n.size_flags_horizontal = SIZE_EXPAND_FILL
		g.add_child(n)
		g.add_child(_txt(str(z[1]), 16, f))
		g.add_child(_txt(str(z[2]), 16, f))
		i += 1
	_inhalt.add_child(g)


func rang(l: Array, n: int) -> void:
	if _art == "rang":
		_oeffnen("rang", [l, n])


# ---------- Reden ----------

func reden(w: Wesen) -> void:
	if w.art == "haendler":
		spiel.tu("laden", [w.wer])
	else:
		_oeffnen("reden", w.id)


func _f_reden() -> void:
	var w: Wesen = spiel.leute.get(_arg)
	if w == null:
		_schliessen()
		return
	var zu := func(cmd: String, a: Array):
		_schliessen()
		spiel.tu(cmd, a)
	_kopf(w.nm, w.amt)
	if w.art == "spieler":
		_inhalt.add_child(_knopf("Handeln", zu.bind("handeln", [w.id]), true, true))
		_inhalt.add_child(_knopf("Tomate werfen", zu.bind("wirf", [w.id])))
		return
	_inhalt.add_child(_knopf("Belauschen: Was munkelt man?", zu.bind("lausch", [w.id]), true, true))
	if w.art == "troll":
		_inhalt.add_child(_umbruch("«Grummel hat Hunger. Grummel hat immer Hunger.»", 16, MATT))
		var da := false
		for x in spiel.ich["inv"]:
			if Daten.WAREN[x][3] > 0:
				da = true
				_inhalt.add_child(_zeile([_ikone(x, 34), _knopf("%s geben" % Daten.WAREN[x][0], func(): spiel.tu("fuettern", [x]))]))
		if not da:
			_inhalt.add_child(_umbruch("Du hast nichts Essbares dabei."))
		return
	_inhalt.add_child(_knopf("Beklauen (riskant!)", zu.bind("klau", [w.id])))
	_inhalt.add_child(_knopf("Tomate werfen", zu.bind("wirf", [w.id])))


func geruecht(wer: String, s: String, gef: String) -> void:
	_oeffnen("gehoert", [wer, s, gef])


func _f_gehoert() -> void:
	_kopf("Psst …", "%s flüstert dir ins Ohr:" % _arg[0])
	_inhalt.add_child(_papier("«%s»" % _arg[1]))
	_inhalt.add_child(_umbruch({"echt": "Dein Bauchgefühl: Das klingt echt.", "faul": "Dein Bauchgefühl: Da ist etwas faul."}.get(_arg[2], "Ob das stimmt? Schwer zu sagen."), 16, GOLD if _arg[2] != "" else MATT))
	_inhalt.add_child(_umbruch("Nutze es selbst, häng es ans Brett oder sag es weiter.", 14, MATT))
	_inhalt.add_child(_knopf("Merken", func(): _schliessen(), true, true))


# ---------- Händler ----------

func laden(wer: String, kauft: Dictionary, gibt: Dictionary) -> void:
	_laden = [wer, kauft, gibt]
	_oeffnen("laden")


func _f_laden() -> void:
	var wer: String = _laden[0]
	var h: Dictionary = Daten.HAENDLER[wer]
	var ich: Dictionary = spiel.ich
	_kopf("%s, %s" % [h["name"], h["amt"]], "«%s»" % h["sagt"][int(Time.get_ticks_msec() / 60000) % 4])
	var id := 0
	for w in spiel.leute.values():
		if w.wer == wer:
			id = w.id
	_inhalt.add_child(_knopf("Was munkelt man denn so?", func(): spiel.tu("lausch", [id])))
	var hat := false
	for w in Daten.WAREN:
		if not _laden[1].has(w) or not ich["inv"].has(w):
			continue
		if not hat:
			_inhalt.add_child(_txt("Verkaufen", 18, GOLD, true))
		hat = true
		var n := int(ich["inv"][w])
		var pr: Array = _laden[1][w]
		var t := _umbruch("%s\n%d Gold%s" % [Daten.ware(w, n), pr[0], "  ▲" if pr[1] > 0 else "  ▼" if pr[1] < 0 else ""], 15, GRUEN.lightened(0.2) if pr[1] > 0 else ROT.lightened(0.3) if pr[1] < 0 else HELL)
		_inhalt.add_child(_zeile([_ikone(w), t, _knopf("1", func(): spiel.tu("verkauf", [wer, w, 1])), _knopf("5", func(): spiel.tu("verkauf", [wer, w, 5]), n >= 5), _knopf("Alle", func(): spiel.tu("verkauf", [wer, w, n]))]))
	if not hat:
		var l: Array = []
		for w in _laden[1]:
			l.append(Daten.WAREN[w][0])
		_inhalt.add_child(_umbruch("Kauft dir ab: %s." % (", ".join(l) if not h.has("alles") else "einfach alles, aber billig"), 15, MATT))
	_inhalt.add_child(_txt("Kaufen", 18, GOLD, true))
	for w in _laden[2]:
		var pr: int = _laden[2][w]
		var t := _umbruch("%s\n%d Gold" % [Daten.WAREN[w][0], pr], 15)
		_inhalt.add_child(_zeile([_ikone(w), t, _knopf("1", func(): spiel.tu("kauf", [wer, w, 1]), ich["gold"] >= pr), _knopf("5", func(): spiel.tu("kauf", [wer, w, 5]), ich["gold"] >= pr * 5)]))
	if h.get("werkzeug", false):
		_inhalt.add_child(_txt("Besseres Werkzeug", 18, GOLD, true))
		for w in Daten.WERKZEUG:
			var g := int(ich["wz"].get(w, 1)) + 1
			if g > 4:
				_inhalt.add_child(_zeile([_ikone(w), _umbruch("%s: besser geht es nicht." % Daten.WERKZEUG[w][0], 15, MATT)]))
				continue
			var pr: int = Daten.WERKZEUG[w][1][g]
			_inhalt.add_child(_zeile([_ikone(w), _umbruch("%s %s\n%d Gold" % [Daten.GUETE[g], Daten.WERKZEUG[w][0], pr], 15), _knopf("Kaufen", func(): spiel.tu("werkzeug", [w]), ich["gold"] >= pr)]))
	if h.get("kram", false):
		var g := int(ich["tasche"]) + 1
		if g < Daten.TASCHE.size():
			_inhalt.add_child(_zeile([_ikone("beutel"), _umbruch("Grössere Tasche (+12 Plätze)\n%d Gold" % Daten.TASCHE[g], 15), _knopf("Kaufen", func(): spiel.tu("tasche"), ich["gold"] >= Daten.TASCHE[g])]))


# ---------- Werkstatt ----------

func werkstatt(art: String, nm: String) -> void:
	_oeffnen("werkstatt", [art, nm])


func _f_werkstatt() -> void:
	var ich: Dictionary = spiel.ich
	_kopf(_arg[1])
	for i in Daten.REZEPTE.size():
		var r: Array = Daten.REZEPTE[i]
		if r[0] != _arg[0]:
			continue
		var s := Daten.stufe(float(ich["xp"].get(r[4], 0)))
		var geht := 99
		var zut: Array = []
		for z in r[3]:
			geht = mini(geht, int(ich["inv"].get(z, 0)) / int(r[3][z]))
			zut.append("%s (%d da)" % [Daten.ware(z, r[3][z]), int(ich["inv"].get(z, 0))])
		var text := "%s\n%s" % [Daten.WAREN[r[1]][0], ", ".join(zut)]
		if s < r[5]:
			text = "%s\nab %s Stufe %d" % [Daten.WAREN[r[1]][0], Daten.FAEHIG[r[4]][0], r[5]]
		var mach := func(n: int):
			_schliessen()
			spiel.tu("mach", [i, n])
		_inhalt.add_child(_zeile([_ikone(r[1], 46), _umbruch(text, 15, HELL if s >= r[5] else MATT), _knopf("1", mach.bind(1), s >= r[5] and geht > 0), _knopf("Alle", mach.bind(geht), s >= r[5] and geht > 1, true)]))


# ---------- Anschlagbrett ----------

func brett_auf() -> void:
	_oeffnen("brett")


func _f_brett() -> void:
	_kopf("Anschlagbrett", "Stimmt es oder ist es Quatsch? Wer richtig liegt, wird belohnt, sobald die Wahrheit ans Licht kommt.")
	_inhalt.add_child(_knopf("Eigenen Zettel schreiben", func(): _oeffnen("zettel"), true, true))
	if spiel.brett.is_empty():
		_inhalt.add_child(_umbruch("Das Brett ist leer. Verdächtig."))
	for z in spiel.brett:
		var unter := "%s   ·   %d glauben es, %d nicht" % [z["von"], z["ja"], z["nein"]]
		var rest: Array = []
		if z["ende"] != "":
			rest.append(_txt({"STIMMT": "✔ Es hat gestimmt!", "GELOGEN": "✘ Gelogen und erwischt!", "ERFUNDEN": "✘ Frei erfunden – und alle fielen darauf herein."}[z["ende"]], 16, Color("3f7a2c") if z["ende"] == "STIMMT" else Color("b03226"), true))
		else:
			if z["typ"] != "text":
				unter += "   ·   Auflösung in %d:%02d" % [z["rest"] / 60, z["rest"] % 60]
			if z["von"] == spiel.mein_name:
				if z["typ"] == "text":
					rest.append(_knopf("Abreissen", func(): spiel.tu("abreissen", [z["nr"]])))
			else:
				rest.append(_zeile([_knopf("Stimmt!" if z["typ"] != "text" else "Gefällt mir", func(): spiel.tu("stimme", [z["nr"], true])), _knopf("Quatsch!", func(): spiel.tu("stimme", [z["nr"], false]))]))
		_inhalt.add_child(_papier(z["text"], unter, rest))


func _wahl(texte: Array, i: int, tat: Callable) -> Button:
	var b := _knopf("%s  ›" % texte[i], func(): tat.call((i + 1) % texte.size()))
	b.size_flags_horizontal = SIZE_EXPAND_FILL
	return b


func _f_zettel() -> void:
	var e := _zettel_entwurf
	_kopf("Zettel schreiben", "Ob er stimmt, musst du niemandem sagen.")
	var neu := func(k: String, v):
		e[k] = v
		if k == "wer":
			e["ware"] = Daten.HAENDLER[v]["kauft"].keys()[0]
		_oeffnen("zettel")
	var typen := ["preis", "schatz", "text"]
	var zl := _zeile([])
	for i in 3:
		var b := _knopf(["Preis-Gerücht", "Schatz-Gerücht", "Freier Text"][i], neu.bind("typ", typen[i]), true, e["typ"] == typen[i])
		b.size_flags_horizontal = SIZE_EXPAND_FILL
		zl.add_child(b)
	_inhalt.add_child(zl)
	match e["typ"]:
		"preis":
			var hs := ["kaethe", "hagen", "bodo", "runa"]
			_inhalt.add_child(_wahl(hs.map(func(x): return Daten.HAENDLER[x]["name"]), hs.find(e["wer"]), func(i): neu.call("wer", hs[i])))
			var ws: Array = Daten.HAENDLER[e["wer"]]["kauft"].keys()
			_inhalt.add_child(_wahl(ws.map(func(x): return Daten.WAREN[x][1]), maxi(0, ws.find(e["ware"])), func(i): neu.call("ware", ws[i])))
			_inhalt.add_child(_wahl(["zahlt bald das Doppelte", "zahlt bald kaum noch etwas"], 0 if e["hoch"] else 1, func(i): neu.call("hoch", i == 0)))
			_inhalt.add_child(_papier(Daten.geruecht_text(e)))
			_inhalt.add_child(_umbruch("Stimmt es, bekommst du Gold und Ansehen. Ist es erfunden und das Dorf glaubt dir, ändert sich der Preis trotzdem für kurze Zeit. Fliegt die Lüge auf: Pranger!", 14, MATT))
		"schatz":
			var os := Welt.VERSTECKE.map(func(x): return x[0])
			_inhalt.add_child(_wahl(os, int(e["wo"]), func(i): neu.call("wo", i)))
			_inhalt.add_child(_papier(Daten.geruecht_text(e)))
			_inhalt.add_child(_umbruch("Schick die Leute auf Schatzsuche. Oder in die Irre.", 14, MATT))
		_:
			var f := LineEdit.new()
			f.placeholder_text = "Was willst du loswerden?"
			f.max_length = 120
			f.text = e["text"]
			f.text_changed.connect(func(s): e["text"] = s)
			_tippfeld(f, "Was steht auf dem Zettel?")
			_inhalt.add_child(f)
			_inhalt.add_child(_umbruch("Alle können das lesen. Bleib freundlich und schreib nichts Privates.", 14, MATT))
	_inhalt.add_child(_knopf("Anschlagen", func():
		spiel.tu("zettel", [e.duplicate()])
		_oeffnen("brett"), true, true))


# ---------- Stände ----------

func stand(i: int) -> void:
	_oeffnen("stand", i)


func _f_stand() -> void:
	var i: int = _arg
	var s: Dictionary = spiel.staende[i] if i < spiel.staende.size() else {}
	var ich: Dictionary = spiel.ich
	if s.is_empty():
		_kopf("Freier Marktstand", "Miete ihn für %d Gold. Deine Waren verkaufen sich auch, wenn du nicht da bist: an andere Spieler und an die Dorfbewohner." % Daten.MIETE)
		_inhalt.add_child(_knopf("Für %d Gold mieten" % Daten.MIETE, func(): spiel.tu("miete", [i]), ich["gold"] >= Daten.MIETE, true))
		return
	if s["name"] != spiel.mein_name:
		_kopf("Stand von %s" % s["name"])
		if s["waren"].is_empty():
			_inhalt.add_child(_umbruch("Ausverkauft!"))
		for j in s["waren"].size():
			var w: Array = s["waren"][j]
			_inhalt.add_child(_zeile([_ikone(w[0]), _umbruch("%s\n%d Gold pro Stück" % [Daten.ware(w[0], int(w[1])), w[2]], 15), _knopf("1", func(): spiel.tu("standkauf", [i, j, 1, w[0], w[2]]), ich["gold"] >= w[2]), _knopf("Alle", func(): spiel.tu("standkauf", [i, j, int(w[1]), w[0], w[2]]), ich["gold"] >= w[2])]))
		return
	_kopf("Dein Stand", "Faire Preise verkaufen sich schneller.")
	for j in s["waren"].size():
		var w: Array = s["waren"][j]
		_inhalt.add_child(_zeile([_ikone(w[0]), _umbruch("%s für je %d Gold" % [Daten.ware(w[0], int(w[1])), w[2]], 15), _knopf("Zurücknehmen", func(): spiel.tu("abraeumen", [j]))]))
	if s["waren"].size() < 6 and not ich["inv"].is_empty():
		_inhalt.add_child(_txt("Etwas anbieten", 18, GOLD, true))
		if not ich["inv"].has(_angebot["ware"]):
			_angebot = {"ware": ich["inv"].keys()[0], "n": 1, "preis": 0}
		var w: String = _angebot["ware"]
		var da := int(ich["inv"][w])
		if _angebot["preis"] == 0:
			_angebot["preis"] = int(round(Daten.WAREN[w][2] * 1.15))
		_angebot["n"] = clampi(_angebot["n"], 1, da)
		var zl := HFlowContainer.new()
		for x in ich["inv"]:
			var b := _warenfeld(x, int(ich["inv"][x]), func():
				_angebot = {"ware": x, "n": int(ich["inv"][x]), "preis": 0}
				_oeffnen("stand", i))
			if x == w:
				b.add_theme_stylebox_override("normal", _kasten(Color("3a5868"), GOLD, 8, 2, 10, 5))
			zl.add_child(b)
		_inhalt.add_child(zl)
		_inhalt.add_child(_zaehler("Anzahl", _angebot["n"], 1, da, func(v):
			_angebot["n"] = v
			_oeffnen("stand", i)))
		_inhalt.add_child(_zaehler("Preis pro Stück", _angebot["preis"], 1, 9999, func(v):
			_angebot["preis"] = v
			_oeffnen("stand", i)))
		_inhalt.add_child(_umbruch("Händler zahlen dafür etwa %d Gold." % Daten.WAREN[w][2], 14, MATT))
		_inhalt.add_child(_knopf("In den Stand legen", func():
			var a := _angebot
			_angebot = {"ware": "", "n": 1, "preis": 0}
			spiel.tu("anbieten", [a["ware"], a["n"], a["preis"]]), true, true))
	_inhalt.add_child(_knopf("Stand aufgeben", func(): spiel.tu("abraeumen", [-1]), s["waren"].is_empty()))


func _zaehler(s: String, v: int, von: int, bis: int, tat: Callable) -> HBoxContainer:
	var l := _txt(s, 16)
	l.size_flags_horizontal = SIZE_EXPAND_FILL
	var z := _txt(str(v), 19, GOLD, true)
	z.custom_minimum_size.x = 56
	z.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var neu := func(d: int): tat.call(clampi(v + d, von, bis))
	return _zeile([l, _knopf("−10", neu.bind(-10)), _knopf("−1", neu.bind(-1)), z, _knopf("+1", neu.bind(1)), _knopf("+10", neu.bind(10))], 5)


# ---------- Handel von Hand zu Hand ----------

func anfrage(id: int, nm: String) -> void:
	_oeffnen("anfrage", [id, nm])


func _f_anfrage() -> void:
	_kopf("%s möchte mit dir handeln" % _arg[1])
	_inhalt.add_child(_knopf("Handeln", func():
		var id: int = _arg[0]
		_schliessen()
		spiel.tu("handeln", [id]), true, true))
	_inhalt.add_child(_knopf("Lieber nicht", func(): _schliessen()))


func handel(nm: String, mein: Dictionary, sein: Dictionary) -> void:
	if nm == "":
		_handel = []
		if _art == "handel":
			_schliessen(false)
		return
	_handel = [nm, mein, sein]
	_oeffnen("handel")


func _f_handel() -> void:
	var mein: Dictionary = _handel[1]
	var sein: Dictionary = _handel[2]
	var ich: Dictionary = spiel.ich
	_kopf("Handel mit %s" % _handel[0])
	var bieten := func(ware: Dictionary, gold: int): spiel.tu("bieten", [ware, gold])
	_inhalt.add_child(_txt("Du gibst" + ("   ✔ einverstanden" if mein["ok"] else ""), 18, GOLD, true))
	var f := HFlowContainer.new()
	for w in mein["ware"]:
		f.add_child(_warenfeld(w, int(mein["ware"][w]), func():
			var n: Dictionary = mein["ware"].duplicate()
			n[w] = int(n[w]) - 1
			bieten.call(n, int(mein["gold"]))))
	_inhalt.add_child(f)
	_inhalt.add_child(_zaehler("Gold", int(mein["gold"]), 0, int(ich["gold"]), func(v): bieten.call(mein["ware"], v)))
	_inhalt.add_child(_txt("%s gibt" % _handel[0] + ("   ✔ einverstanden" if sein["ok"] else ""), 18, GOLD, true))
	var f2 := HFlowContainer.new()
	for w in sein["ware"]:
		f2.add_child(_warenfeld(w, int(sein["ware"][w]), func(): meldung(Daten.WAREN[w][4])))
	_inhalt.add_child(f2)
	_inhalt.add_child(_txt("%d Gold" % int(sein["gold"]), 17, HELL))
	_inhalt.add_child(_zeile([_knopf("Einverstanden", func(): spiel.tu("einverstanden"), not mein["ok"], true), _knopf("Abbrechen", func(): _schliessen())]))
	_inhalt.add_child(_txt("Deine Tasche (antippen legt 1 dazu)", 15, MATT))
	var t := HFlowContainer.new()
	for w in ich["inv"]:
		var frei := int(ich["inv"][w]) - int(mein["ware"].get(w, 0))
		if frei > 0:
			t.add_child(_warenfeld(w, frei, func():
				var n: Dictionary = mein["ware"].duplicate()
				n[w] = int(n.get(w, 0)) + 1
				bieten.call(n, int(mein["gold"]))))
	_inhalt.add_child(t)


# ---------- Hausbau ----------

func bau_auf() -> void:
	_oeffnen("bau")


func _f_bau() -> void:
	var b: Dictionary = spiel.bau
	var st: Array = Daten.BAU[int(b["stufe"])]
	_kopf("Wir bauen ein Haus", "Alle im Dorf helfen mit. Bisher fertig: %d. Ist das Haus fertig, gibt es ein Fest mit doppelter Erfahrung." % int(b["fertig"]))
	_inhalt.add_child(_txt("Schritt %d von %d: %s" % [int(b["stufe"]) + 1, Daten.BAU.size(), st[0]], 18, GOLD, true))
	for w in st[1]:
		var hat := int(b["lager"].get(w, 0))
		var soll := int(st[1][w])
		var mein := int(spiel.ich["inv"].get(w, 0))
		_inhalt.add_child(_zeile([_ikone(w), _umbruch("%s  %d/%d\nDu hast %d" % [Daten.WAREN[w][1], hat, soll, mein], 15, GRUEN if hat >= soll else HELL), _knopf("Bringen", func(): spiel.tu("bau", [w, mein]), mein > 0 and hat < soll, true)]))
	_inhalt.add_child(_umbruch("Für jedes Material gibt es Gold, Handwerk-Erfahrung und Ansehen.", 14, MATT))


# ---------- nur zum Testen ----------

func zum_testen(n: String) -> void:
	match n:
		"stand":
			_oeffnen("stand", 0)
		"werkstatt":
			_oeffnen("werkstatt", ["koch", "Backofen"])
		"laden":
			spiel.tu("laden", ["bodo"])
		_:
			_oeffnen(n)
