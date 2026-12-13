extends CharacterBody3D
## Eine Spielfigur. Die eigene Figur wird lokal gesteuert (reagiert sofort),
## fremde Figuren folgen weich den Daten vom Server.

const SPEED := 5.2
const ACCEL := 12.0
const AIR_ACCEL := 3.0
const JUMP_VELOCITY := 5.5
const GRAVITY := 15.0

var peer_id := 0
var is_local := false
var frozen := false
var action := 0          # 0 nichts, 1 sprühen, 2 essen, 3 tragen
var face_yaw := 0.0
var on_floor_net := true
var fx_cd := 0.0

var blob: Blob
var name_label: Label3D

# Kamera (nur eigene Figur)
var cam_yaw := 0.0
var cam_pitch := -0.55
var cam_pivot: Node3D
var spring: SpringArm3D
var camera: Camera3D

# Netzwerk (nur fremde Figuren)
var net_pos := Vector3.ZERO
var net_yaw := 0.0
var has_net := false
var _prev_pos := Vector3.ZERO
var anim_vel := Vector3.ZERO


func setup(id: int, local: bool, info: Dictionary) -> void:
	peer_id = id
	is_local = local
	name = "P%d" % id
	collision_layer = 2
	collision_mask = 1 | 2
	var shape := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.42
	cap.height = 1.5
	shape.shape = cap
	shape.position.y = 0.75
	add_child(shape)

	blob = Blob.new()
	add_child(blob)
	blob.build(Look.player_color(info.get("color", 0)), info.get("hat", 0))

	name_label = Label3D.new()
	name_label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	name_label.font_size = 40
	name_label.outline_size = 12
	name_label.pixel_size = 0.005
	name_label.position.y = 2.05
	name_label.modulate = Look.player_color(info.get("color", 0)).lightened(0.3)
	name_label.outline_modulate = Look.INK
	name_label.text = str(info.get("name", "?"))
	name_label.visible = not local
	add_child(name_label)

	if local:
		_make_camera()


func set_info(info: Dictionary) -> void:
	name_label.text = str(info.get("name", "?"))


func set_flags(f: int) -> void:
	action = f & 15
	on_floor_net = (f & 16) != 0


func get_flags() -> int:
	return action | (16 if is_on_floor() else 0)


func _make_camera() -> void:
	cam_pivot = Node3D.new()
	cam_pivot.top_level = true
	add_child(cam_pivot)
	spring = SpringArm3D.new()
	spring.spring_length = 5.0
	spring.collision_mask = 1
	spring.margin = 0.2
	var s := SphereShape3D.new()
	s.radius = 0.25
	spring.shape = s
	cam_pivot.add_child(spring)
	camera = Camera3D.new()
	camera.fov = 70.0
	spring.add_child(camera)
	camera.current = true


func can_control() -> bool:
	if frozen:
		return false
	var f := get_viewport().gui_get_focus_owner()
	return not (f is LineEdit)


func _unhandled_input(event: InputEvent) -> void:
	if not is_local:
		return
	if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		cam_yaw -= event.relative.x * 0.004
		cam_pitch = clampf(cam_pitch - event.relative.y * 0.003, -1.25, 0.35)
	elif event is InputEventMouseButton and event.pressed:
		if event.button_index == MOUSE_BUTTON_WHEEL_UP:
			spring.spring_length = clampf(spring.spring_length - 0.4, 2.0, 9.0)
		elif event.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			spring.spring_length = clampf(spring.spring_length + 0.4, 2.0, 9.0)


func teleport(pos: Vector3, yaw: float) -> void:
	global_position = pos
	velocity = Vector3.ZERO
	face_yaw = yaw
	cam_yaw = yaw
	_prev_pos = pos


func _physics_process(delta: float) -> void:
	var floor_now := on_floor_net
	if is_local:
		_move_local(delta)
		floor_now = is_on_floor()
	else:
		_follow_net(delta)
	blob.rotation.y = face_yaw
	blob.animate(delta, anim_vel, floor_now, action)


func _move_local(delta: float) -> void:
	var input := Vector2.ZERO
	if can_control():
		input = Input.get_vector("left", "right", "forward", "back")
	var dir := Vector3(input.x, 0.0, input.y).rotated(Vector3.UP, cam_yaw)
	var speed := SPEED * (0.8 if action == 3 else 1.0)
	var t := 1.0 - exp(-(ACCEL if is_on_floor() else AIR_ACCEL) * delta)
	velocity.x = lerpf(velocity.x, dir.x * speed, t)
	velocity.z = lerpf(velocity.z, dir.z * speed, t)
	if not is_on_floor():
		velocity.y -= GRAVITY * delta
	elif can_control() and Input.is_action_just_pressed("jump"):
		velocity.y = JUMP_VELOCITY
		blob.jump()
	move_and_slide()
	if dir.length() > 0.1:
		face_yaw = lerp_angle(face_yaw, atan2(-dir.x, -dir.z), 1.0 - exp(-10.0 * delta))
	if global_position.y < -10.0:
		teleport(Vector3(0, 1, -5), 0.0)
	anim_vel = velocity


func _follow_net(delta: float) -> void:
	if has_net:
		if global_position.distance_to(net_pos) > 5.0:
			global_position = net_pos
		else:
			global_position = global_position.lerp(net_pos, 1.0 - exp(-14.0 * delta))
		face_yaw = lerp_angle(face_yaw, net_yaw, 1.0 - exp(-14.0 * delta))
	anim_vel = (global_position - _prev_pos) / maxf(delta, 0.001)
	_prev_pos = global_position


func _process(_delta: float) -> void:
	if cam_pivot:
		cam_pivot.global_position = global_position + Vector3(0, 1.4, 0)
		cam_pivot.rotation = Vector3(cam_pitch, cam_yaw, 0.0)
