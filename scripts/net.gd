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
##   --showtime=90     Einkaufstag dauert nur so viele Sekunden (zum Testen)
##   --shot=bild.png   Bildschirmfoto speichern und beenden
##   --stats=datei     Server: Ereignisse für das Admin-Panel in diese Datei schreiben
##   --code=ABCDE      zusammen mit --bot: Code eines privaten Centers
##   --mm=http://…     Adresse des Vermittlers (zum Testen), sonst https://play.muncler.ch/mm
##   --rounds=2        zusammen mit --bot: so viele Einkaufstage spielen, dann beenden
##   --lazy            zusammen mit --bot --solo: Der Bot tut nichts (als Aufpasser: misst, wie viel
##                     die Langfinger-Bots allein schaffen)
##   --role=thief      Rolle wünschen (thief oder guard), allein oder für Tests
##   --nofire          die Computer-Aufpasser kontrollieren niemanden
##   --touch           Bedienung mit den Fingern erzwingen (wie auf dem Handy), zum Ausprobieren am Computer
##   --touchtest       zusammen mit --touch: tippt und zieht von selbst und meldet, ob die Figur gehorcht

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
var code := ""
var mm_url := ""
var rounds := 1
var lazy := false
var role_pref := ""                # --role=guard oder --role=thief: diese Rolle (zum Testen)
var touch := false               # Handy oder Tablet: Daumen-Stick und Knöpfe statt Tastatur und Maus
var touch_test := false


func _ready() -> void:
	var args := OS.get_cmdline_user_args()
	dedicated = args.has("--server")
	bot = args.has("--bot")
	solo = args.has("--solo")
	no_fire = args.has("--nofire")
	lazy = args.has("--lazy")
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
		elif a.begins_with("--code="):
			code = a.substr(7)
		elif a.begins_with("--mm="):
			mm_url = a.substr(5)
		elif a.begins_with("--role="):
			role_pref = a.substr(7)
		elif a.begins_with("--rounds="):
			rounds = int(a.substr(9))
	touch_test = args.has("--touchtest")
	touch = _detect_touch(args)
	if dedicated:
		Engine.max_fps = 60


## Wird mit den Fingern gespielt? Handys und Tablets melden sich im Browser unterschiedlich
## (ein iPad gibt sich als Mac aus), darum zählt zusätzlich: Der Hauptzeiger ist ein Finger.
func _detect_touch(args: PackedStringArray) -> bool:
	if args.has("--touch"):
		return true
	if dedicated or bot:
		return false
	if OS.has_feature("web_android") or OS.has_feature("web_ios") or OS.has_feature("mobile"):
		return true
	if OS.has_feature("web"):
		var r = JavaScriptBridge.eval("(navigator.maxTouchPoints > 0 && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ? 1 : 0")
		return r != null and int(r) == 1
	return false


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


## Adresse des Vermittlers: er sagt, in welchem Center noch Platz ist
func match_url() -> String:
	if mm_url != "":
		return mm_url
	if OS.has_feature("web"):
		var host_name := str(JavaScriptBridge.eval("location.hostname"))
		if str(JavaScriptBridge.eval("location.protocol")) == "https:":
			return "https://play.%s/mm" % host_name.trim_prefix("www.")
		return "http://%s:9082/mm" % host_name
	return "https://play.muncler.ch/mm"


## Code aus einem Einladungs-Link (…/?b=ABCDE), sonst leer
func invite_code() -> String:
	if not OS.has_feature("web"):
		return ""
	var c := str(JavaScriptBridge.eval("new URLSearchParams(location.search).get('b') || ''"))
	return clean_code(c)


func invite_link(c: String) -> String:
	if OS.has_feature("web"):
		return str(JavaScriptBridge.eval("location.origin + location.pathname")) + "?b=" + c
	return "https://muncler.ch/?b=" + c


func clean_code(c: String) -> String:
	var out := ""
	for ch in c.to_upper():
		if (ch >= "A" and ch <= "Z") or (ch >= "0" and ch <= "9"):
			out += ch
	return out.left(8)
