extends Node
## Macht aus den Gegenständen (i_*.res) kleine Bilder für die Oberfläche: dorf/bilder/*.png
##   godot --path . res://dorf/test/ikonen.tscn
func _ready() -> void:
	DirAccess.make_dir_recursive_absolute("res://dorf/bilder")
	var v := SubViewport.new()
	v.size = Vector2i(256, 256)
	v.transparent_bg = true
	v.own_world_3d = true
	v.msaa_3d = Viewport.MSAA_4X
	v.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(v)
	var e := WorldEnvironment.new()
	e.environment = Environment.new()
	e.environment.background_mode = Environment.BG_COLOR
	e.environment.background_color = Color(0, 0, 0, 0)
	e.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.environment.ambient_light_color = Color("dfe6ff")
	e.environment.ambient_light_energy = 0.65
	v.add_child(e)
	var l := DirectionalLight3D.new()
	l.rotation_degrees = Vector3(-45, 35, 0)
	l.light_energy = 1.1
	v.add_child(l)
	var c := Camera3D.new()
	c.projection = Camera3D.PROJECTION_ORTHOGONAL
	v.add_child(c)
	var m := MeshInstance3D.new()
	v.add_child(m)
	for f in DirAccess.get_files_at("res://dorf/modelle"):
		if not f.begins_with("i_"):
			continue
		m.mesh = load("res://dorf/modelle/" + f)
		for i in m.mesh.get_surface_count():
			var sm := m.mesh.surface_get_material(i)
			m.set_surface_override_material(i, load("res://dorf/material/matt.tres") if sm and sm.resource_path.ends_with("metall.tres") else null)
		var b := Basis(Vector3.UP, 0.6)
		if f in ["i_axt.res", "i_hacke.res", "i_hammer.res", "i_schwert.res", "i_angel.res"]:
			b = Basis(Vector3.BACK, -0.75) * Basis(Vector3.UP, PI / 2 + 0.3) * Basis.IDENTITY.scaled(Vector3(2.2, 1, 1.5 if f != "i_angel.res" else 1.0))
		elif f in ["i_zettel.res", "i_hufeisen.res"]:
			b = Basis(Vector3.BACK, 0.12)
		m.basis = b
		var a: AABB = m.transform * m.mesh.get_aabb()
		var bl := Vector3(0, 0.5, 1).normalized()
		c.look_at_from_position(a.get_center() + bl * 4.0, a.get_center())
		c.size = maxf(a.size.x, a.size.y * 0.9 + a.size.z * 0.45) * 1.06
		await get_tree().process_frame
		await get_tree().process_frame
		await RenderingServer.frame_post_draw
		var im := v.get_texture().get_image()
		im.convert(Image.FORMAT_RGBA8)
		im.resize(96, 96, Image.INTERPOLATE_LANCZOS)
		im.save_png("res://dorf/bilder/%s.png" % f.trim_prefix("i_").trim_suffix(".res"))
	print("Bilder fertig")
	get_tree().quit()
