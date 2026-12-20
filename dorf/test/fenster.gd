extends Node
## Öffnet alle Fenster der Oberfläche nacheinander und speichert Bilder nach $TMPDIR/f_<name>.png.
##   godot --path . res://dorf/test/fenster.tscn
##   godot --path . --resolution 390x844 res://dorf/test/fenster.tscn -- --touch     (Bilder heissen dann fh_<name>.png)
var s
var ui

func _ready() -> void:
	s = load("res://muncler.tscn").instantiate()
	add_child(s)
	s.mein_name = "Test"
	ui = s.ui
	# echte Mausklicks sollen den Test nicht stören
	DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_MOUSE_PASSTHROUGH, true)
	await get_tree().create_timer(0.3).timeout
	for b in ui.find_children("*", "Button", true, false):
		if b.is_visible_in_tree() and b.text.begins_with("Allein üben"):
			b.pressed.emit()
	await get_tree().create_timer(0.8).timeout
	var k: Dictionary = s.dienst.spieler[1]["k"]
	k["gold"] = 240
	k["inv"].merge({"forelle": 3, "brett": 4, "bier": 2, "tomate": 5, "kaese": 1, "eisen": 3, "verkohlt": 2}, true)
	s.dienst._ich(s.dienst.spieler[1])
	await get_tree().create_timer(0.2).timeout
	var nach := {}
	for id in s.leute:
		nach[s.leute[id].art] = id
		nach[str(s.leute[id].wer)] = id
	var da: Array = s.ich["inv"].keys()
	var mein := {"ware": {da[0]: 1, da[1]: 2}, "gold": 35, "ok": true}
	var sein := {"ware": {"bier": 2, "brot": 1}, "gold": 0, "ok": false}
	var bilder := {
		"hilfe": func(): ui._oeffnen("hilfe"),
		"menue": func(): ui._oeffnen("menue"),
		"tasche": func(): ui._oeffnen("tasche"),
		"koennen": func(): ui._oeffnen("koennen"),
		"geruechte": func(): ui._oeffnen("geruechte"),
		"rang": func():
			ui._oeffnen("rang")
			ui.rang([["Bertha die Lange", 61, 1840], ["Test", 34, 240], ["Siegfried", 20, 95], ["Kunigunde vom Bach", 9, 12]], 4),
		"reden": func(): ui._oeffnen("reden", nach.get("bodo", s.leute.keys()[0])),
		"gehoert": func(): ui.geruecht("Wirt Bodo", "Runa zahlt bald doppelt so viel für Bretter!", "faul"),
		"anfrage": func(): ui.anfrage(2, "Kunigunde vom Bach"),
		"handel": func(): ui.handel("Kunigunde vom Bach", mein, sein),
		"brett": func(): ui._oeffnen("brett"),
		"zettel": func(): ui._oeffnen("zettel"),
		"stand": func(): ui._oeffnen("stand", 0),
		"werkstatt": func(): ui._oeffnen("werkstatt", ["koch", "Backofen"]),
		"bau": func(): ui._oeffnen("bau")}
	var vor := "fh_" if Net.touch else "f_"
	for n in bilder:
		bilder[n].call()
		for i in 4:
			await get_tree().process_frame
		RenderingServer.force_draw()                 # auch wenn das Fenster gerade verdeckt ist
		get_viewport().get_texture().get_image().save_png(OS.get_environment("TMPDIR") + "/%s%s.png" % [vor, n])
		# was über den Bildschirm hinausragt, kann niemand antippen
		var f: Rect2 = ui._fenster.get_global_rect()
		var b: Rect2 = get_viewport().get_visible_rect()
		print("%-10s %4d x %4d %s" % [n, int(f.size.x), int(f.size.y), ("" if b.grow(1).encloses(f) else "RAGT HINAUS") + ("" if ui._fenster.visible else "NICHT OFFEN")])
	get_tree().quit()
