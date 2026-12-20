extends CharacterBody3D
## Die eigene Spielfigur: sieht aus wie ganz normale Kundschaft, läuft im Einkaufstempo,
## kann rennen, springen, sitzen und trägt Tasche und Korb.
## Die Kamera hängt tief hinter der Figur (unter der Decke) und rückt an Wände und Regale heran.
## Aufpasser können durch die Überwachungskameras schauen (cctv).
## Andere Figuren schieben einen weich weg, statt wie eine Wand zu blockieren.

const Actor := preload("res://scripts/actor.gd")
const WALK := 2.7
const SPRINT := 5.6
const ACCEL := 12.0
const AIR_ACCEL := 3.0
const JUMP_VELOCITY := 5.0
const GRAVITY := 15.0
const SPAWN := Vector3(-4.5, 0.2, 17.0)
const PITCH_MIN := -0.85
const PITCH_MAX := 0.3
const ZOOM_MIN := 1.6
const ZOOM_MAX := 6.0

var game
var blob: Blob
var frozen := false
var action := 0
var face_yaw := 0.0
var sitting := false
var sprinting := false
var carrying := 0
var _carry: Node3D
var _react_t := 0.0
var _react_action := 0
var _ring: MeshInstance3D
var _big := false

# Bedienung mit den Fingern (touch.gd): Richtung des Daumen-Sticks und ob er zum Rennen hinausgezogen ist
var touch_move := Vector2.ZERO
var touch_sprint := false

var cam_yaw := 0.0
var cam_pitch := -0.32
var cam_pivot: Node3D
var spring: SpringArm3D
var camera: Camera3D
var cctv := -1                   # Überwachungskamera, durch die gerade geschaut wird (−1: keine)
var cctv_cam: Camera3D
var cctv_list: Array = []


func setup(color: Color, acc: Array, acc_color: Color, big := false) -> void:
	_big = big
	collision_layer = 2
	collision_mask = 1 | 16
	var shape := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.36
	cap.height = 1.6
	shape.shape = cap
	shape.position.y = 0.8
	add_child(shape)
	set_look(color, acc, acc_color)
	# Ring am Boden, damit du dich unter den Kollegen wiederfindest (sehen nur du)
	_ring = MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 0.52
	tm.outer_radius = 0.64
	_ring.mesh = tm
	_ring.scale = Vector3(1, 0.1, 1)
	_ring.position.y = 0.04
	var rm := StandardMaterial3D.new()
	rm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	rm.albedo_color = Color(Look.YELLOW, 0.95)
	rm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_ring.material_override = rm
	_ring.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(_ring)

	cam_pivot = Node3D.new()
	cam_pivot.top_level = true
	add_child(cam_pivot)
	spring = SpringArm3D.new()
	spring.spring_length = 3.4
	spring.collision_mask = 1 | 64  # Wände, Regale, Decke, Pflanzen (nicht Glas)
	spring.margin = 0.18
	var probe := SphereShape3D.new()
	probe.radius = 0.2
	spring.shape = probe
	cam_pivot.add_child(spring)
	camera = Camera3D.new()
	camera.fov = 70.0
	camera.near = 0.08
	spring.add_child(camera)
	camera.current = true
	cctv_cam = Camera3D.new()
	cctv_cam.fov = 78.0
	cctv_cam.top_level = true
	add_child(cctv_cam)


func can_control() -> bool:
	if frozen:
		return false
	var f := get_viewport().gui_get_focus_owner()
	return not (f is LineEdit)


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		cam_yaw -= event.relative.x * 0.004
		cam_pitch = clampf(cam_pitch - event.relative.y * 0.003, PITCH_MIN, PITCH_MAX)
	elif event is InputEventMouseButton and event.pressed:
		if event.button_index == MOUSE_BUTTON_WHEEL_UP:
			spring.spring_length = clampf(spring.spring_length - 0.4, ZOOM_MIN, ZOOM_MAX)
		elif event.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			spring.spring_length = clampf(spring.spring_length + 0.4, ZOOM_MIN, ZOOM_MAX)


## Durch eine Überwachungskamera schauen (i = −1: wieder die eigene Sicht)
func view_cctv(i: int, cams: Array) -> void:
	cctv_list = cams
	cctv = i
	if i >= 0 and i < cams.size():
		var c: Array = cams[i]
		cctv_cam.look_at_from_position(c[0], c[1], Vector3.UP)
		cctv_cam.current = true
	else:
		cctv = -1
		camera.current = true


func current_camera() -> Camera3D:
	return cctv_cam if cctv >= 0 else camera


func teleport(pos: Vector3, yaw: float) -> void:
	global_position = pos
	velocity = Vector3.ZERO
	face_yaw = yaw
	cam_yaw = yaw


## Aussehen setzen oder wechseln (umziehen)
func set_look(color: Color, acc: Array, acc_color: Color) -> void:
	if blob:
		remove_child(blob)
		blob.queue_free()
	blob = Blob.new()
	add_child(blob)
	blob.build(color, acc, acc_color)
	if _big:
		blob.scale = Vector3.ONE * 1.15
	_carry = null
	var c := carrying
	carrying = -1
	set_carry(c)


func sit_at(pos: Vector3, yaw: float) -> void:
	global_position = pos
	velocity = Vector3.ZERO
	face_yaw = yaw
	sitting = true


func stand() -> void:
	sitting = false


func react(act: int, secs: float) -> void:
	_react_action = act
	_react_t = secs
	if act == 6:
		blob.startle()


## Rausgeworfen: Figur verschwindet, die Kamera bleibt
func set_gone(gone: bool) -> void:
	blob.visible = not gone
	_ring.visible = not gone
	frozen = gone
	if gone:
		set_carry(0)


func set_carry(code: int) -> void:
	if code == carrying:
		return
	carrying = code
	if _carry:
		_carry.queue_free()
		_carry = null
	if code > 0 and blob:
		_carry = Actor.carry_mesh(code)
		blob.add_child(_carry)


func _physics_process(delta: float) -> void:
	var on_floor := is_on_floor()
	if sitting or frozen:
		velocity = Vector3.ZERO
		sprinting = false
	else:
		var input := Vector2.ZERO
		if can_control():
			input = Input.get_vector("left", "right", "forward", "back")
			if touch_move != Vector2.ZERO:
				input = touch_move
		var dir := Vector3(input.x, 0.0, input.y).rotated(Vector3.UP, cam_yaw)
		sprinting = can_control() and (Input.is_action_pressed("sprint") or touch_sprint) and dir.length() > 0.1
		var speed := SPRINT if sprinting else WALK
		var t := 1.0 - exp(-(ACCEL if on_floor else AIR_ACCEL) * delta)
		velocity.x = lerpf(velocity.x, dir.x * speed, t)
		velocity.z = lerpf(velocity.z, dir.z * speed, t)
		# andere Figuren schieben weich weg
		if game:
			var push: Vector3 = game.separation(global_position)
			velocity.x += push.x * delta
			velocity.z += push.z * delta
		if not on_floor:
			velocity.y -= GRAVITY * delta
		elif can_control() and Input.is_action_just_pressed("jump"):
			velocity.y = JUMP_VELOCITY
			blob.jump()
			Sfx.play("jump", -8.0)
		move_and_slide()
		if dir.length() > 0.1 and cctv >= 0 and not frozen:
			view_cctv(-1, cctv_list)   # losgehen: zurück in die eigene Sicht
		if dir.length() > 0.1:
			face_yaw = lerp_angle(face_yaw, atan2(-dir.x, -dir.z), 1.0 - exp(-10.0 * delta))
		if global_position.y < -6.0:
			teleport(SPAWN, 0.0)
	var act := action
	if _react_t > 0.0:
		_react_t -= delta
		act = _react_action
	elif carrying > 0 and carrying & 16 != 0 and act == 0 and not sitting:
		act = 3
	blob.sitting = sitting
	blob.rotation.y = face_yaw
	blob.animate(delta, velocity, on_floor or sitting, act)


func _process(_delta: float) -> void:
	if Net.touch:
		# Hochformat: Die Breite des Bildes bestimmt den Ausschnitt, sonst sähe man nur einen schmalen Streifen
		var vs := get_viewport().get_visible_rect().size
		var portrait := vs.y > vs.x
		camera.keep_aspect = Camera3D.KEEP_WIDTH if portrait else Camera3D.KEEP_HEIGHT
		camera.fov = 62.0 if portrait else 70.0
		cctv_cam.keep_aspect = camera.keep_aspect
	cam_pivot.global_position = global_position + Vector3(0, 1.55, 0)
	cam_pivot.rotation = Vector3(cam_pitch, cam_yaw, 0.0)
	# Rückt die Kamera ganz nah heran (Wand im Rücken), wird die eigene Figur ausgeblendet
	if blob and not frozen:
		blob.visible = spring.get_hit_length() > 0.75 or cctv >= 0
