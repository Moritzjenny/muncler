extends Node
## Netzwerk-Grundlagen: Server starten, verbinden, Startoptionen lesen.
## Läuft als Autoload "Net" auf allen Rechnern.
##
## Startoptionen (nach "--" auf der Kommandozeile):
##   --server          Spielserver ohne Grafik (spielt nicht mit)
##   --port=9080       Port des Servers
##   --bot             Testspieler, der sich selbst steuert (verbindet sich mit dem Server)
##   --solo            zusammen mit --bot: allein spielen statt verbinden
##   --join=ws://…     Adresse für --bot
##   --showtime=90     Arbeitstag dauert nur so viele Sekunden (zum Testen)
##   --nofire          niemand wird gefeuert (zum Testen)
##   --shot=bild.png   Bildschirmfoto speichern und beenden
##   --stats=datei     Server: Ereignisse für das Admin-Panel in diese Datei schreiben

const DEFAULT_PORT := 9080

var dedicated := false
var bot := false
var solo := false
var no_fire := false
var shot_path := ""
var join_url := ""
var port := DEFAULT_PORT
var show_time := 0.0
var stats_path := "user://stats.jsonl"


func _ready() -> void:
	var args := OS.get_cmdline_user_args()
	dedicated = args.has("--server")
	bot = args.has("--bot")
	solo = args.has("--solo")
	no_fire = args.has("--nofire")
	for a in args:
		if a.begins_with("--port="):
			port = int(a.get_slice("=", 1))
		elif a.begins_with("--showtime="):
			show_time = float(a.get_slice("=", 1))
		elif a.begins_with("--shot="):
			shot_path = a.get_slice("=", 1)
		elif a.begins_with("--stats="):
			stats_path = a.substr(8)
		elif a.begins_with("--join="):
			join_url = a.substr(7)
	if dedicated:
		Engine.max_fps = 30
		Engine.physics_ticks_per_second = 30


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


func can_host() -> bool:
	return not OS.has_feature("web")


func default_url() -> String:
	if join_url != "":
		return join_url
	if OS.has_feature("web"):
		var host_name := str(JavaScriptBridge.eval("location.hostname"))
		var proto := str(JavaScriptBridge.eval("location.protocol"))
		if proto == "https:":
			return "wss://play.%s" % host_name.trim_prefix("www.")
		return "ws://%s:%d" % [host_name, DEFAULT_PORT]
	return "ws://localhost:%d" % DEFAULT_PORT
