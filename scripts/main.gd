extends Node3D
## Startpunkt: Tasten belegen, Licht aufbauen, Menü-Kamera.
## Startoptionen (nach "--" auf der Kommandozeile):
##   --bot            Testlauf: Arbeitstag startet sofort, legt automatisch Streiche
##   --shot=bild.png  nach 8 Sekunden Bildschirmfoto speichern und beenden

var _menu_cam: Camera3D
var _menu_t := 0.0


func _ready() -> void:
	_setup_input()
	_setup_world()
	_menu_cam = Camera3D.new()
	_menu_cam.fov = 60.0
	add_child(_menu_cam)
	_menu_cam.current = true
	if Net.shot_path != "":
		if "day" in Net.shot_path and not Net.bot:
			await get_tree().create_timer(1.0).timeout
			$Game.start_day()
			$Game.player.cam_yaw = 0.6
		await get_tree().create_timer(8.0).timeout
		get_viewport().get_texture().get_image().save_png(Net.shot_path)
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
	_key("sprint", [KEY_SHIFT])
	_key("use", [KEY_E])
	_key("prank", [KEY_F])


func _setup_world() -> void:
	# Grelles, leicht kühles Bürolicht
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("2b3442")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("eef4ff")
	env.ambient_light_energy = 0.42
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-72, 28, 0)
	sun.light_energy = 0.3
	sun.light_color = Color("f4f9ff")
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 40.0
	add_child(sun)


func _process(delta: float) -> void:
	_menu_t += delta * 0.12
	var pos := Vector3(sin(_menu_t) * 16.0, 20.0, 20.0 + cos(_menu_t) * 3.0)
	_menu_cam.look_at_from_position(pos, Vector3(0, 0, -1.0), Vector3.UP)
