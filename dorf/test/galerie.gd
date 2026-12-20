extends Node3D
func _ready() -> void:
	Licht.aufbauen(self)
	var g := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(200, 200)
	g.mesh = pm
	var m := StandardMaterial3D.new()
	m.albedo_texture = load("res://dorf/texturen/pflaster.png")
	m.normal_enabled = true
	m.normal_texture = load("res://dorf/texturen/pflaster_n.png")
	m.uv1_scale = Vector3(60, 60, 60)
	g.material_override = m
	add_child(g)
	for x in [["taverne", 11, -6, -60], ["haus_a", -3, -15, 10], ["haus_b", -13, -10, 50], ["torturm", 3, -24, 0], ["brunnen", 1, -1, 0], ["stand_gelb", -7, 0, 60], ["ware_kaese", -7, 0, 60],
		["linde", -12, -2, 0], ["fass", -5.4, 3, 0], ["korb_apfel", -4.4, 3.2, 0], ["pranger", 5, 4, -40], ["brett", 7.3, 1.5, -70], ["baum_a", 1, -17, 0], ["muehle", 25, -22, -30], ["tanne", 20, -14, 0], ["laterne", -2.2, 2, 0], ["schmiede", -20, -2, 70]]:
		var i := MeshInstance3D.new()
		i.mesh = load("res://dorf/modelle/%s.res" % x[0])
		i.position = Vector3(x[1], 0, x[2])
		i.rotation_degrees.y = x[3]
		add_child(i)
	var c := Camera3D.new()
	c.fov = 60
	add_child(c)
	c.look_at_from_position(Vector3(-1, 3.2, 12), Vector3(0.5, 2.6, 0))
	await get_tree().create_timer(1.0).timeout
	get_viewport().get_texture().get_image().save_png(OS.get_environment("TMPDIR") + "/g.png")
	get_tree().quit()
