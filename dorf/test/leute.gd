extends Node3D
func _ready() -> void:
	Licht.aufbauen(self)
	var g := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(60, 60)
	g.mesh = pm
	var m := StandardMaterial3D.new()
	m.albedo_color = Color("b3a38f")
	g.material_override = m
	add_child(g)
	var l := [
		[{"haut": 3, "haar": 1, "stoff": 2, "frisur": "h_locken", "hut": ""}, "fish", "angel"],
		[{"haut": 1, "haar": 0, "stoff": 0, "frisur": "h_dutt", "hut": "", "bart": true, "rucksack": true}, "idle", ""],
		[{"haut": 1, "haar": 4, "stoff": Color("2b6278"), "frisur": "h_dutt", "hut": "", "art": "ritter"}, "idle", ""],
		[{"haut": 1, "haar": 2, "stoff": 0, "frisur": "glatze", "hut": "", "bart": true, "art": "schmied", "breit": 1.22}, "hammer", "hammer"],
		[{"haut": 0, "haar": 2, "stoff": 3, "frisur": "h_zopf", "hut": "", "elf": true, "umhang": true}, "walk", ""],
		[{"haut": 2, "haar": 0, "stoff": 1, "frisur": "h_bob", "hut": "kopftuch", "art": "kleid"}, "talk", ""],
		[{"haut": 0, "haar": 3, "stoff": 5, "frisur": "h_kurz", "hut": "strohhut", "schnauz": true}, "chop", "axt"],
		[{"haut": 1, "haar": 4, "stoff": Color("2b6278"), "frisur": "h_dutt", "hut": "helm", "art": "ritter"}, "run", ""]]
	for i in l.size():
		var f := Figur.new()
		add_child(f)
		f.position = Vector3((i - 3.5) * 1.15, 0, 0)
		f.rotation.y = PI + (3.5 - i) * 0.08 + (0.5 if i == 4 or i == 7 else 0.0)
		f.werkzeug = l[i][2]
		f.bauen(l[i][0])
		f.setze(l[i][1])
		f._mix = 1.0
	var c := Camera3D.new()
	c.fov = 34
	add_child(c)
	c.look_at_from_position(Vector3(0, 1.5, 8.5), Vector3(0, 0.95, 0))
	await get_tree().create_timer(0.9).timeout
	var im := get_viewport().get_texture().get_image()
	im.save_png(OS.get_environment("TMPDIR") + "/l.png")
	c.look_at_from_position(Vector3(-1.2, 1.6, 3.0), Vector3(-1.2, 1.35, 0))
	await get_tree().create_timer(0.3).timeout
	get_viewport().get_texture().get_image().save_png(OS.get_environment("TMPDIR") + "/l2.png")
	get_tree().quit()
