extends Node
## Netzwerk-Grundlagen: Server starten, verbinden, Startoptionen lesen.
## Läuft als Autoload "Net" auf allen Rechnern.

const DEFAULT_PORT := 9080

var dedicated := false   # --server: Server ohne Grafik, spielt nicht mit
var bot := false         # --bot: Testspieler, der sich selbst steuert
var shot_path := ""      # --shot=pfad.png: Bildschirmfoto machen und beenden (zum Testen)
var port := DEFAULT_PORT
var show_time := 0.0     # --showtime=60: kürzere Sendung zum Testen


func _ready() -> void:
	var args := OS.get_cmdline_user_args()
	dedicated = args.has("--server")
	bot = args.has("--bot")
	for a in args:
		if a.begins_with("--port="):
			port = int(a.get_slice("=", 1))
		elif a.begins_with("--showtime="):
			show_time = float(a.get_slice("=", 1))
		elif a.begins_with("--shot="):
			shot_path = a.get_slice("=", 1)
	if dedicated:
		Engine.max_fps = 60


func host() -> Error:
	var p := WebSocketMultiplayerPeer.new()
	var err := p.create_server(port)
	if err == OK:
		multiplayer.multiplayer_peer = p
	return err


func join(url: String) -> Error:
	var p := WebSocketMultiplayerPeer.new()
	var err := p.create_client(url)
	if err == OK:
		multiplayer.multiplayer_peer = p
	return err


func leave() -> void:
	if multiplayer.multiplayer_peer:
		multiplayer.multiplayer_peer.close()
	multiplayer.multiplayer_peer = OfflineMultiplayerPeer.new()


func default_url() -> String:
	if OS.has_feature("web"):
		var host_name := str(JavaScriptBridge.eval("location.hostname"))
		var proto := str(JavaScriptBridge.eval("location.protocol"))
		if proto == "https:":
			return "wss://play.%s" % host_name.trim_prefix("www.")
		return "ws://%s:%d" % [host_name, DEFAULT_PORT]
	return "ws://localhost:%d" % DEFAULT_PORT
