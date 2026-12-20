extends Node3D
func _ready() -> void:
	var t0 := Time.get_ticks_msec()
	var sonne := Licht.aufbauen(self)
	var l := Landschaft.new()
	add_child(l)
	l.laden()
	if OS.get_environment("OHNE") == "":
		var s := Stimmung.new()
		add_child(s)
		s.aufbauen(l, Licht.sonne(sonne), l.rausch)
	print("Laden: ", Time.get_ticks_msec() - t0, " ms")
	for i in 14:
		var f := Figur.new()
		add_child(f)
		var o := Figur.zufall(i + 5)
		if i == 0:
			o = {"haut": 1, "haar": 0, "stoff": 0, "frisur": "h_dutt", "hut": "", "bart": true, "rucksack": true}
		f.bauen(o)
		f.position = Vector3(1.0, 0, 10.5) if i == 0 else l.welt.schieben(Vector3(randf_range(-11, 12), 0, randf_range(-11, 7)), 0.5)
		f.rotation.y = randf() * TAU if i else 0.15
		f.setze(["idle", "walk", "talk", "idle"][i % 4] if i else "walk")
	var c := Camera3D.new()
	c.fov = 62
	c.far = 420
	add_child(c)
	var k := [[Vector3(2.2, 2.7, 15.0), Vector3(0.6, 1.5, 4)], [Vector3(-38, 5.5, 37), Vector3(0, 1, 46)], [Vector3(2.5, 2.4, -38), Vector3(4, 2, -60)], [Vector3(-44, 4.5, 2), Vector3(-60, 1, -9)],
		[Vector3(28, 5.0, 20), Vector3(47, 2, -2)], [Vector3(-30, 42, 55), Vector3(0, 0, 0)], [Vector3(-27, 2.4, -6), Vector3(-34, 1.6, -13)], [Vector3(0, 2.5, -24), Vector3(0, 4.5, -34)], [Vector3(-4, 2.2, -62), Vector3(8, 2.6, -46)], [Vector3(-14, 2.2, 38.5), Vector3(6, 1.2, 47)]]
	for i in k.size():
		c.look_at_from_position(k[i][0], k[i][1])
		await get_tree().create_timer(0.35).timeout
		get_viewport().get_texture().get_image().save_png(OS.get_environment("TMPDIR") + "/r%d.png" % i)
		print(i, " fps ", Engine.get_frames_per_second(), " draws ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), " tris ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME))
	get_tree().quit()
