class_name Items
extends RefCounted
## Alle Gegenstände und Rezepte: Namen, Eigenschaften und wie sie aussehen.

const DEFS := {
	"tomato": {"name": "Tomate", "food": true, "round": true, "size": 0.26},
	"onion": {"name": "Zwiebel", "food": true, "round": true, "size": 0.25},
	"cheese": {"name": "Käse", "food": true, "size": 0.3},
	"bread": {"name": "Brot", "food": true, "size": 0.34},
	"fish": {"name": "Fisch", "food": true, "size": 0.36},
	"carrot": {"name": "Rüebli", "food": true, "size": 0.32},
	"egg": {"name": "Ei", "food": true, "round": true, "size": 0.2},
	"dish_soup": {"name": "Tomatensuppe", "food": true, "dish": true, "size": 0.42},
	"dish_fondue": {"name": "Käsefondue", "food": true, "dish": true, "size": 0.42},
	"dish_fish": {"name": "Fischknusperli", "food": true, "dish": true, "size": 0.42},
	"dish_cake": {"name": "Rüeblitorte", "food": true, "dish": true, "size": 0.42},
	"burnt": {"name": "Verkohltes Etwas", "size": 0.36},
	"extinguisher": {"name": "Feuerlöscher", "tool": true, "size": 0.45, "mass": 2.0},
	"chicken": {"name": "Gummihuhn", "size": 0.34},
}

const INGREDIENTS := ["tomato", "onion", "cheese", "bread", "fish", "carrot", "egg"]

const RECIPES := [
	{"name": "Tomatensuppe", "needs": ["tomato", "tomato", "onion"], "dish": "dish_soup"},
	{"name": "Käsefondue", "needs": ["cheese", "cheese", "bread"], "dish": "dish_fondue"},
	{"name": "Fischknusperli", "needs": ["fish", "bread"], "dish": "dish_fish"},
	{"name": "Rüeblitorte", "needs": ["carrot", "egg", "egg"], "dish": "dish_cake"},
]


static func label(kind: String) -> String:
	return DEFS.get(kind, {}).get("name", kind)


static func is_food(kind: String) -> bool:
	return DEFS.get(kind, {}).get("food", false)


static func is_dish(kind: String) -> bool:
	return DEFS.get(kind, {}).get("dish", false)


static func make_shape(kind: String) -> Shape3D:
	var d: Dictionary = DEFS.get(kind, {})
	var size: float = d.get("size", 0.3)
	if d.get("round", false):
		var s := SphereShape3D.new()
		s.radius = size * 0.5
		return s
	var b := BoxShape3D.new()
	b.size = Vector3(size, size * 0.6, size)
	if kind == "extinguisher":
		b.size = Vector3(0.22, 0.5, 0.22)
	return b


static func make_visual(kind: String) -> Node3D:
	var n := Node3D.new()
	match kind:
		"tomato":
			Look.part(n, Look.sphere(0.13), Color("e63946"), Vector3.ZERO, Vector3.ZERO, Vector3(1, 0.85, 1))
			Look.part(n, Look.cyl(0.06, 0.02, 0.03), Color("52b788"), Vector3(0, 0.11, 0), Vector3.ZERO, Vector3.ONE, false)
		"onion":
			Look.part(n, Look.sphere(0.12), Color("d4a373"))
			Look.part(n, Look.cyl(0.0, 0.04, 0.09), Color("a3b18a"), Vector3(0, 0.14, 0))
		"cheese":
			Look.part(n, PrismMesh.new(), Color("ffd166"), Vector3.ZERO, Vector3(PI / 2, 0, 0), Vector3(0.3, 0.22, 0.18))
			Look.part(n, Look.sphere(0.03), Color("e9b949"), Vector3(0.03, 0.0, 0.09), Vector3.ZERO, Vector3.ONE, false)
		"bread":
			Look.part(n, Look.capsule(0.1, 0.34), Color("c68b59"), Vector3.ZERO, Vector3(0, 0, PI / 2), Vector3(1, 1, 0.85))
			for i in 3:
				Look.part(n, Look.box(Vector3(0.02, 0.03, 0.12)), Color("f1d4a6"), Vector3(-0.08 + i * 0.08, 0.085, 0), Vector3(0, 0.4, 0), Vector3.ONE, false)
		"fish":
			Look.part(n, Look.sphere(0.12), Color("6ab7c9"), Vector3.ZERO, Vector3.ZERO, Vector3(1.4, 0.75, 0.55))
			var tail := PrismMesh.new()
			tail.size = Vector3(0.16, 0.14, 0.04)
			Look.part(n, tail, Color("4a98ad"), Vector3(-0.2, 0, 0), Vector3(0, 0, PI / 2))
			Look.part(n, Look.sphere(0.025), Color.WHITE, Vector3(0.11, 0.03, 0.05), Vector3.ZERO, Vector3.ONE, false)
		"carrot":
			Look.part(n, Look.cyl(0.02, 0.07, 0.3), Color("f77f00"), Vector3.ZERO, Vector3(0, 0, PI / 2))
			Look.part(n, Look.cyl(0.04, 0.01, 0.1), Color("52b788"), Vector3(-0.19, 0, 0), Vector3(0, 0, PI / 2))
		"egg":
			Look.part(n, Look.sphere(0.085), Color("fff3e0"), Vector3.ZERO, Vector3.ZERO, Vector3(1, 1.3, 1))
		"dish_soup", "dish_fondue", "dish_fish", "dish_cake":
			Look.part(n, Look.cyl(0.22, 0.14, 0.12), Color("fffdf7"))
			match kind:
				"dish_soup":
					Look.part(n, Look.cyl(0.2, 0.2, 0.02), Color("e63946"), Vector3(0, 0.055, 0), Vector3.ZERO, Vector3.ONE, false)
					Look.part(n, Look.sphere(0.03), Color("52b788"), Vector3(0.05, 0.07, 0.02), Vector3.ZERO, Vector3.ONE, false)
				"dish_fondue":
					Look.part(n, Look.cyl(0.2, 0.2, 0.02), Color("ffd166"), Vector3(0, 0.055, 0), Vector3.ZERO, Vector3.ONE, false)
					Look.part(n, Look.cyl(0.008, 0.008, 0.3), Color("adb5bd"), Vector3(0.05, 0.15, 0), Vector3(0, 0, 0.4), Vector3.ONE, false)
					Look.part(n, Look.box(Vector3(0.05, 0.05, 0.05)), Color("c68b59"), Vector3(0.1, 0.27, 0))
				"dish_fish":
					for i in 3:
						Look.part(n, Look.box(Vector3(0.18, 0.04, 0.05)), Color("e9c46a"), Vector3(0, 0.08, -0.07 + i * 0.07), Vector3(0, 0.2 * i, 0))
				"dish_cake":
					Look.part(n, Look.cyl(0.16, 0.16, 0.14), Color("f4a261"), Vector3(0, 0.12, 0))
					Look.part(n, Look.cyl(0.165, 0.165, 0.03), Color("fffdf7"), Vector3(0, 0.2, 0), Vector3.ZERO, Vector3.ONE, false)
					Look.part(n, Look.cyl(0.01, 0.025, 0.08), Color("f77f00"), Vector3(0, 0.25, 0), Vector3(0, 0, PI / 2))
		"burnt":
			Look.part(n, Look.sphere(0.16), Color("2b2b2b"), Vector3.ZERO, Vector3.ZERO, Vector3(1.2, 0.7, 1.0))
			Look.part(n, Look.sphere(0.05), Color("ff6b35"), Vector3(0.08, 0.07, 0.04), Vector3.ZERO, Vector3.ONE, false)
		"extinguisher":
			Look.part(n, Look.cyl(0.1, 0.1, 0.4), Color("d62828"))
			Look.part(n, Look.cyl(0.05, 0.07, 0.08), Look.INK, Vector3(0, 0.24, 0))
			Look.part(n, Look.cyl(0.02, 0.03, 0.18), Look.INK, Vector3(0, 0.25, -0.08), Vector3(PI / 2, 0, 0))
		"chicken":
			Look.part(n, Look.sphere(0.14), Color("ffd60a"), Vector3.ZERO, Vector3.ZERO, Vector3(1, 0.9, 1.2))
			Look.part(n, Look.sphere(0.08), Color("ffd60a"), Vector3(0, 0.13, -0.1))
			Look.part(n, Look.cyl(0.0, 0.035, 0.08), Color("f77f00"), Vector3(0, 0.13, -0.2), Vector3(-PI / 2, 0, 0))
			Look.part(n, Look.box(Vector3(0.02, 0.07, 0.08)), Color("e63946"), Vector3(0, 0.22, -0.1), Vector3.ZERO, Vector3.ONE, false)
		_:
			Look.part(n, Look.box(Vector3(0.25, 0.25, 0.25)), Color.MAGENTA)
	return n
