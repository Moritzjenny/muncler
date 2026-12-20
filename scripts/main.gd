extends Node3D
## Startpunkt: Tasten belegen, Himmel und Licht aufbauen, Wolken, Menü-Kamera.
## Zum Testen (nach "--" auf der Kommandozeile):
##   --shot=bild.png        nach ein paar Sekunden ein Bildschirmfoto speichern und beenden
##                          (enthält der Name "day", wird vorher ein Arbeitstag gestartet)
##   --shotwait=12          so viele Sekunden bis zum Foto warten
##   --view=x,y,z,tx,ty,tz  feste Kamera am Ort x,y,z mit Blick auf tx,ty,tz
##   --scale3d=0.5          3D-Welt gröber rechnen (auf dem Handy passiert das von selbst)
##   --rotate               zusammen mit --shot: Fenster auf halber Wartezeit drehen (Hoch-/Querformat)
##   --noui                 ohne Menü und Anzeigen (nur die 3D-Welt, für Bildschirmfotos)
##   --at=x,z,grad          zusammen mit --shot=…day…: eigene Figur dorthin stellen
## Enthält der Name des Fotos "lobby", wird ein Center gehostet (Warteraum).

@onready var game = $Game

var _menu_cam: Camera3D
var _menu_t := 0.6
var _clouds: Array = []
var _fixed_view := false


func _ready() -> void:
	_setup_input()
	if Net.dedicated:
		return
	_setup_world()
	_menu_cam = Camera3D.new()
	_menu_cam.fov = 50.0
	add_child(_menu_cam)
	_menu_cam.current = true
	if Net.touch:
		# Handys haben sehr viele Bildpunkte: Die 3D-Welt wird etwas gröber gerechnet (die Schrift nicht),
		# sonst ruckelt es. Ziel: etwa anderthalb Bildpunkte pro Punkt der Webseite.
		get_viewport().scaling_3d_scale = clampf(1.5 / maxf(DisplayServer.screen_get_scale(), 1.0), 0.5, 1.0)
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--scale3d="):   # zum Ausprobieren: 3D-Welt gröber rechnen (1 = volle Schärfe)
			get_viewport().scaling_3d_scale = float(a.substr(10))
	Sfx.music(true)
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--view="):
			var v := a.substr(7).split_floats(",")
			if v.size() == 6:
				_fixed_view = true
				_menu_cam.look_at_from_position(Vector3(v[0], v[1], v[2]), Vector3(v[3], v[4], v[5]), Vector3.UP)
	if OS.get_cmdline_user_args().has("--noui"):
		$UI.visible = false
	if Net.shot_path != "":
		_shot()


func _shot() -> void:
	if "day" in Net.shot_path and not Net.bot:
		await get_tree().create_timer(1.0).timeout
		game.play_solo("Foto")
		for a in OS.get_cmdline_user_args():
			if a.begins_with("--at="):   # zum Ausprobieren: --at=x,z,Blickrichtung (Grad)
				var v := a.substr(5).split_floats(",")
				game.player.teleport(Vector3(v[0], 0.1, v[1]), deg_to_rad(v[2]))
	elif "lobby" in Net.shot_path:
		await get_tree().create_timer(1.0).timeout
		game.host_game("Foto")
	var wait := 4.0
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--shotwait="):
			wait = float(a.substr(11))
	if OS.get_cmdline_user_args().has("--rotate"):
		await get_tree().create_timer(wait * 0.5).timeout
		var ws := get_window().size
		get_window().size = Vector2i(ws.y, ws.x)
		print("Fenster gedreht: ", get_window().size)
		wait *= 0.5
	await get_tree().create_timer(wait).timeout
	if _fixed_view:
		_menu_cam.current = true
	elif game.player:
		game.player.cam_pitch = -0.32
	await get_tree().create_timer(0.3).timeout
	get_viewport().get_texture().get_image().save_png(Net.shot_path)
	print("Bild gespeichert: ", Net.shot_path, "  (Phase: ", game.phase, ")")
	get_tree().quit()


func _key(action: String, keys: Array) -> void:
	if not InputMap.has_action(action):
		InputMap.add_action(action)
	for k in keys:
		var e := InputEventKey.new()
		e.physical_keycode = k
		InputMap.action_add_event(action, e)


func _setup_input() -> void:
	_key("forward", [KEY_W, KEY_UP])
	_key("back", [KEY_S, KEY_DOWN])
	_key("left", [KEY_A, KEY_LEFT])
	_key("right", [KEY_D, KEY_RIGHT])
	_key("jump", [KEY_SPACE])
	_key("sprint", [KEY_SHIFT])
	_key("use", [KEY_E])
	_key("prank", [KEY_F])
	_key("report", [KEY_R])
	_key("cams", [KEY_C, KEY_Q])
	_key("mute", [KEY_M])


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("mute"):
		Sfx.toggle_mute()


func _setup_world() -> void:
	# Pastellhimmel rundherum: Das Center schwebt als Insel in den Wolken
	var sky_mat := ProceduralSkyMaterial.new()
	sky_mat.sky_top_color = Color("bcdcf3")
	sky_mat.sky_horizon_color = Color("f5eef4")
	sky_mat.sky_curve = 0.12
	sky_mat.ground_horizon_color = Color("f5eef4")
	sky_mat.ground_bottom_color = Color("ddd6ee")
	sky_mat.ground_curve = 0.08
	sky_mat.sun_angle_max = 0.0
	var sky := Sky.new()
	sky.sky_material = sky_mat
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("f6f8ff")
	env.ambient_light_energy = 0.57
	env.ambient_light_sky_contribution = 0.0
	env.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED
	env.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-58, 32, 0)
	# Achtung: Dieser Renderer zählt Schattenlicht nicht linear dazu, darum so ein kleiner Wert
	sun.light_energy = 0.035
	sun.light_color = Color("ffffff")
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.55
	sun.directional_shadow_max_distance = 60.0
	add_child(sun)
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--light="):   # zum Ausprobieren: --light=Umgebung,Sonne
			var v := a.substr(8).split_floats(",")
			env.ambient_light_energy = v[0]
			sun.light_energy = v[1]
	# Wolken: ein paar weisse Kugelhaufen, die langsam vorbeiziehen
	var cloud_mat := StandardMaterial3D.new()
	cloud_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	cloud_mat.albedo_color = Color(1, 1, 1)
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	for i in 16:
		var c := Node3D.new()
		var ang := rng.randf() * TAU
		var dist := rng.randf_range(34.0, 70.0)
		c.position = Vector3(cos(ang) * dist * 1.3, rng.randf_range(-12.0, 3.0), sin(ang) * dist)
		var w := rng.randf_range(3.0, 6.5)
		for k in 5:
			var mi := MeshInstance3D.new()
			mi.mesh = Look.sphere(1.0)
			mi.material_override = cloud_mat
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			var r := w * rng.randf_range(0.35, 0.6) * (1.0 - absf(k - 2.0) * 0.18)
			mi.scale = Vector3(r, r * 0.62, r)
			mi.position = Vector3((k - 2.0) * w * 0.36, rng.randf_range(-0.3, 0.3), rng.randf_range(-0.6, 0.6))
			c.add_child(mi)
		c.set_meta("speed", rng.randf_range(0.25, 0.7))
		add_child(c)
		_clouds.append(c)


func _process(delta: float) -> void:
	if Net.dedicated:
		return
	for c in _clouds:
		c.position.x += c.get_meta("speed") * delta
		if c.position.x > 95.0:
			c.position.x = -95.0
	if _fixed_view:
		return
	if game.player == null and not _menu_cam.current:
		_menu_cam.current = true
	if _menu_cam.current:
		if Net.touch:
			var vs := get_viewport().get_visible_rect().size
			_menu_cam.keep_aspect = Camera3D.KEEP_WIDTH if vs.y > vs.x else Camera3D.KEEP_HEIGHT
			_menu_cam.fov = 62.0 if vs.y > vs.x else 50.0
		_menu_t += delta * 0.07
		var pos := Vector3(sin(_menu_t) * 30.0, 21.0, cos(_menu_t) * 34.0)
		_menu_cam.look_at_from_position(pos, Vector3(0, -1.5, 0), Vector3.UP)
