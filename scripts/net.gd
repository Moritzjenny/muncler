extends Node
## Netzwerk-Grundlagen: Server starten, verbinden, Startoptionen lesen.
## Läuft als Autoload "Net" auf allen Rechnern.
##
## Startoptionen (nach "--" auf der Kommandozeile):
##   --server          Spielserver ohne Grafik
##   --port=9080       Port des Servers
##   --save=datei      Server: Spielstände in dieser Datei (ohne: nichts wird gespeichert)
##   --stats=datei     Server: Ereignisse für das Admin-Panel in diese Datei schreiben
##   --join=ws://…     direkt mit diesem Server verbinden (zum Testen)
##   --mm=http://…     Adresse des Vermittlers (zum Testen), sonst https://play.muncler.ch/mm
##   --solo            sofort allein losspielen
##   --bot             Testspieler, der sich selbst steuert
##   --name=Moritz     Name (zum Testen)
##   --at=x,z          hier starten (nur allein)
##   --shot=bild.png   nach --wait Sekunden ein Bildschirmfoto speichern und beenden
##   --wait=6          siehe --shot; mit --bot: so lange spielen
##   --fenster=tasche  dieses Fenster öffnen (für Bildschirmfotos)
##   --touch           Bedienung mit den Fingern erzwingen (wie auf dem Handy)

const DEFAULT_PORT := 9080

var dedicated := false
var bot := false
var solo := false
var touch := false               # Handy oder Tablet: Daumen-Stick und Antippen statt Tastatur und Maus
var port := DEFAULT_PORT
var opt := {}                    # alle Optionen mit Wert


func _ready() -> void:
	var args := OS.get_cmdline_user_args()
	dedicated = args.has("--server")
	bot = args.has("--bot")
	solo = args.has("--solo")
	for a in args:
		if a.begins_with("--") and a.contains("="):
			opt[a.substr(2).get_slice("=", 0)] = a.substr(a.find("=") + 1)
	port = int(opt.get("port", DEFAULT_PORT))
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


## Adresse des Vermittlers: er sagt, zu welchem Server es geht
func match_url() -> String:
	if opt.has("mm"):
		return opt["mm"]
	if OS.has_feature("web"):
		var host_name := str(JavaScriptBridge.eval("location.hostname"))
		if str(JavaScriptBridge.eval("location.protocol")) == "https:":
			return "https://play.%s/mm" % host_name.trim_prefix("www.")
		return "http://%s:9082/mm" % host_name
	return "https://play.muncler.ch/mm"
