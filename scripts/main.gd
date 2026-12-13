extends Node3D
## Startpunkt: Tasten belegen, Licht und Umgebung aufbauen.
## Startoptionen (nach "--" auf der Kommandozeile):
##   --server        Server ohne Grafik starten
##   --bot           Testspieler, verbindet sich mit localhost
##   --shot=bild.png Bildschirmfoto machen und beenden (zum Testen)
##   --port=9080     anderer Port


func _ready() -> void:
	_setup_input()
	if Net.dedicated:
		return
	_setup_world()
	if Net.shot_path != "":
		await get_tree().create_timer(6.0).timeout
		var img := get_viewport().get_texture().get_image()
		img.save_png(Net.shot_path)
		print("Bild gespeichert: ", Net.shot_path)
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
	_key("grab", [KEY_E])
	_key("throw", [KEY_F])
	_key("eat", [KEY_Q])
	var click := InputEventMouseButton.new()
	click.button_index = MOUSE_BUTTON_LEFT
	InputMap.action_add_event("throw", click)


func _setup_world() -> void:
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("1b1526")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("ffeedd")
	env.ambient_light_energy = 0.45
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)

	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-58, 25, 0)
	sun.light_energy = 0.75
	sun.light_color = Color("fff4e0")
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 35.0
	add_child(sun)

	# Scheinwerfer auf das Set
	for x in [-3.5, 3.5]:
		var s := SpotLight3D.new()
		add_child(s)
		s.look_at_from_position(Vector3(x, 4.3, 5.5), Vector3(x * 0.3, 0.5, 1.0), Vector3.UP)
		s.spot_range = 12.0
		s.spot_angle = 35.0
		s.light_energy = 0.9
		s.light_color = Color("fff1c1")
