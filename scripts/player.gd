extends CharacterBody3D
## Die eigene Spielfigur: sieht aus wie alle anderen, läuft im Bürotempo,
## kann sprinten (auffällig!), springen (auffällig!), sitzen und etwas tragen.

const WALK := 2.7
const SPRINT := 5.6
const ACCEL := 12.0
const AIR_ACCEL := 3.0
const JUMP_VELOCITY := 5.0
const GRAVITY := 15.0

var blob: Blob
var frozen := false
var action := 0
var face_yaw := 0.0
var sitting := false
var sprinting := false
var _carry: Node3D

var cam_yaw := 0.0
var cam_pitch := -0.95
var cam_pivot: Node3D
var spring: SpringArm3D
var camera: Camera3D


func setup(color: Color, acc: Array, acc_color: Color) -> void:
	collision_layer = 2
	collision_mask = 1 | 2 | 16
	var shape := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.4
	cap.height = 1.6
	shape.shape = cap
	shape.position.y = 0.8
	add_child(shape)
	blob = Blob.new()
	add_child(blob)
	blob.build(color, acc, acc_color)
	# dezenter Ring am Boden, damit du dich unter den NPCs wiederfindest
	var ring := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 0.5
	tm.outer_radius = 0.6
	ring.mesh = tm
	ring.scale = Vector3(1, 0.1, 1)
	ring.position.y = 0.03
	var rm := StandardMaterial3D.new()
	rm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	rm.albedo_color = Color(1, 1, 1, 0.55)
	rm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	ring.material_override = rm
	ring.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(ring)

	cam_pivot = Node3D.new()
	cam_pivot.top_level = true
	add_child(cam_pivot)
	spring = SpringArm3D.new()
	spring.spring_length = 7.5
	spring.collision_mask = 0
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
	if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		cam_yaw -= event.relative.x * 0.004
		cam_pitch = clampf(cam_pitch - event.relative.y * 0.003, -1.35, -0.45)
	elif event is InputEventMouseButton and event.pressed:
		if event.button_index == MOUSE_BUTTON_WHEEL_UP:
			spring.spring_length = clampf(spring.spring_length - 0.5, 4.0, 14.0)
		elif event.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			spring.spring_length = clampf(spring.spring_length + 0.5, 4.0, 14.0)


func teleport(pos: Vector3, yaw: float) -> void:
	global_position = pos
	velocity = Vector3.ZERO
	face_yaw = yaw
	cam_yaw = yaw


func sit_at(pos: Vector3, yaw: float) -> void:
	teleport(pos, yaw)
	cam_yaw = yaw
	sitting = true
	blob.sitting = true


func stand() -> void:
	sitting = false
	blob.sitting = false


## Was man in den Händen hält: "", "cushion" (Furzkissen), "stapler" (Tacker)
func set_carry(kind: String) -> void:
	if _carry:
		_carry.queue_free()
		_carry = null
	if kind == "":
		return
	_carry = Node3D.new()
	_carry.top_level = true
	add_child(_carry)
	match kind:
		"cushion":
			Look.part(_carry, Look.sphere(0.2), Color("ff7eb9"), Vector3.ZERO, Vector3.ZERO, Vector3(1.0, 0.3, 0.9))
			Look.part(_carry, Look.cyl(0.03, 0.05, 0.12), Color("ff7eb9"), Vector3(0, 0, -0.2), Vector3(PI / 2, 0, 0))
		"stapler":
			Look.part(_carry, Look.box(Vector3(0.22, 0.07, 0.07)), Color("e63946"))


func _physics_process(delta: float) -> void:
	var on_floor := is_on_floor()
	if sitting:
		velocity = Vector3.ZERO
		sprinting = false
	else:
		var input := Vector2.ZERO
		if can_control():
			input = Input.get_vector("left", "right", "forward", "back")
		var dir := Vector3(input.x, 0.0, input.y).rotated(Vector3.UP, cam_yaw)
		sprinting = can_control() and Input.is_action_pressed("sprint") and dir.length() > 0.1
		var speed := SPRINT if sprinting else WALK
		var t := 1.0 - exp(-(ACCEL if on_floor else AIR_ACCEL) * delta)
		velocity.x = lerpf(velocity.x, dir.x * speed, t)
		velocity.z = lerpf(velocity.z, dir.z * speed, t)
		if not on_floor:
			velocity.y -= GRAVITY * delta
		elif can_control() and Input.is_action_just_pressed("jump"):
			velocity.y = JUMP_VELOCITY
			blob.jump()
		move_and_slide()
		if dir.length() > 0.1:
			face_yaw = lerp_angle(face_yaw, atan2(-dir.x, -dir.z), 1.0 - exp(-10.0 * delta))
		if global_position.y < -10.0:
			teleport(Vector3(-2, 1, 10), 0.0)
	blob.rotation.y = face_yaw
	var act := action
	if _carry and act == 0 and not sitting:
		act = 3
	blob.animate(delta, velocity, on_floor or sitting, act)


func _process(_delta: float) -> void:
	cam_pivot.global_position = global_position + Vector3(0, 1.5, 0)
	cam_pivot.rotation = Vector3(cam_pitch, cam_yaw, 0.0)
	if _carry:
		var fwd := Vector3(-sin(face_yaw), 0, -cos(face_yaw))
		_carry.global_position = global_position + Vector3(0, 1.05, 0) + fwd * 0.55
		_carry.rotation.y = face_yaw
