extends Node3D
## Markierungen nur für dich (andere sehen sie nicht).
## Langfinger: Petzen, die gerade zu den Aufpassern rennen – auch durch Wände, damit man sie abfangen kann.
## Aufpasser:  ein Pfeil über der Figur, die du mit R kontrollieren würdest.

var game
var mall
var _snitches: Array = []
var _aim: Node3D
var _t := 0.0


func setup(g, m) -> void:
	game = g
	mall = m
	if game.my_role == "guard":
		_aim = Node3D.new()
		add_child(_aim)
		var cone := Look.part(_aim, Look.cyl(0.26, 0.0, 0.5), Look.BLUE, Vector3.ZERO, Vector3.ZERO, Vector3.ONE, true, false)
		cone.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		return
	for i in 3:
		var n := Node3D.new()
		add_child(n)
		var l := Look.label3d("PETZE!", 64, Look.RED)
		l.no_depth_test = true
		l.position.y = 0.5
		n.add_child(l)
		var c := Look.part(n, Look.cyl(0.22, 0.0, 0.4), Look.RED, Vector3.ZERO, Vector3.ZERO, Vector3.ONE, true, false)
		c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		n.visible = false
		_snitches.append(n)


func _process(delta: float) -> void:
	if game.player == null or game.phase != "day" or game.busted:
		visible = false
		return
	visible = true
	_t += delta
	var bob := sin(_t * 3.0) * 0.12
	if _aim != null:
		var key: int = game.me["aim"]
		var node = null
		if key >= 1000:
			node = game.puppets.get(key - 1000)
		elif key >= 0 and key < game.npc_nodes.size():
			node = game.npc_nodes[key]
		_aim.visible = node != null and game.player.cctv < 0
		if node != null:
			_aim.position = node.position + Vector3(0, 2.5 + bob, 0)
		return
	var list: PackedInt32Array = game.me["petzen"]
	for i in _snitches.size():
		var on: bool = i < list.size() and list[i] < game.npc_nodes.size()
		_snitches[i].visible = on
		if on:
			_snitches[i].position = game.npc_nodes[list[i]].position + Vector3(0, 2.6 + bob, 0)
