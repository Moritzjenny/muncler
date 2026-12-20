extends Node3D
## Misst, wie schnell das Bild gerechnet wird (ohne Bildschirm-Takt), an vier Orten, mit und ohne Stimmung:
##   godot --path . --disable-vsync res://dorf/test/tempo.tscn
func _ready() -> void:
	var sonne := Licht.aufbauen(self)
	var l := Landschaft.new()
	add_child(l)
	l.laden()
	var s := Stimmung.new()
	add_child(s)
	s.aufbauen(l, Licht.sonne(sonne), l.rausch)
	var c := Camera3D.new()
	c.fov = 62
	c.far = 420
	add_child(c)
	for k in [["Markt", Vector3(2.2, 2.7, 15.0), Vector3(0.6, 1.5, 4)], ["Wald", Vector3(2.5, 2.4, -38), Vector3(4, 2, -60)], ["Wald gegen die Sonne", Vector3(-4, 2.2, -62), Vector3(8, 2.6, -46)], ["Bach", Vector3(-14, 2.2, 38.5), Vector3(6, 1.2, 47)]]:
		c.look_at_from_position(k[1], k[2])
		var z := []
		for an in [true, false]:
			s.visible = an
			for i in 20:
				await get_tree().process_frame
			var t := Time.get_ticks_usec()
			for i in 120:
				await get_tree().process_frame
			z.append((Time.get_ticks_usec() - t) / 120000.0)
		print("%s: %.2f ms pro Bild, ohne Stimmung %.2f ms" % [k[0], z[0], z[1]])
	get_tree().quit()
