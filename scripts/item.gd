extends RigidBody3D
## Ein Gegenstand, den man tragen und werfen kann.
## Auf dem Server ist er echte Physik, auf den Clients folgt er nur den Daten vom Server.

var item_id := 0
var kind := ""
var holder := 0          # Spieler, der ihn gerade trägt (0 = niemand)
var on_plate := false
var reject_until := 0.0   # kurz nach dem Ausspucken nicht nochmal in den Topf
var server_side := false

var net_pos := Vector3.ZERO
var net_rot := Quaternion.IDENTITY
var has_net := false


func setup(id: int, k: String, is_server: bool) -> void:
	item_id = id
	kind = k
	server_side = is_server
	name = "I%d" % id
	mass = Items.DEFS.get(k, {}).get("mass", 0.6)
	var cs := CollisionShape3D.new()
	cs.shape = Items.make_shape(k)
	add_child(cs)
	add_child(Items.make_visual(k))
	var pm := PhysicsMaterial.new()
	pm.bounce = 0.25
	pm.friction = 0.9
	physics_material_override = pm
	angular_damp = 1.5
	continuous_cd = true
	freeze_mode = RigidBody3D.FREEZE_MODE_KINEMATIC
	if is_server:
		collision_layer = 4
		collision_mask = 1 | 4 | 8
	else:
		# Auf Clients nur Anzeige
		collision_layer = 0
		collision_mask = 0
		freeze = true
