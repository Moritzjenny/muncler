extends Node
## Töne und Musik, komplett im Code erzeugt (keine Sounddateien nötig).
## Läuft als Autoload "Sfx". Auf dem Server ohne Grafik passiert hier nichts.
##   Sfx.play("ding")                    Ton abspielen
##   Sfx.play_at("fart", ort, ohr)       Ton im Raum: weiter weg = leiser
##   Sfx.toggle_mute()                   alles stumm / wieder an (Taste M)

signal mute_changed(muted: bool)

const RATE := 22050
const MUSIC_RATE := 16000
const BPM := 104.0
const NAMES := ["click", "pop", "jump", "sit", "ding", "uhoh", "fart", "laugh", "oops", "scream", "fired", "start", "end", "kaching", "alarm"]

var muted := false
var _streams := {}
var _players: Array = []
var _next := 0
var _music: AudioStreamPlayer
var _music_wanted := false
var _music_ready := false


func _ready() -> void:
	if Net.dedicated:
		return
	process_mode = Node.PROCESS_MODE_ALWAYS
	for i in 8:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_players.append(p)
	_music = AudioStreamPlayer.new()
	_music.volume_db = -19.0
	add_child(_music)
	# Töne nach und nach erzeugen, damit der Start nicht stockt
	for n in NAMES:
		await get_tree().process_frame
		_stream(n)
	await _build_music()
	_music_ready = true
	if _music_wanted:
		_music.play()


func play(sound: String, db := 0.0) -> void:
	if Net.dedicated or _players.is_empty():
		return
	var s = _stream(sound)
	if s == null:
		return
	var p: AudioStreamPlayer = _players[_next]
	_next = (_next + 1) % _players.size()
	p.stream = s
	p.volume_db = db - 4.0
	p.pitch_scale = randf_range(0.94, 1.06)
	p.play()


func play_at(sound: String, pos: Vector3, ear: Vector3) -> void:
	var d := pos.distance_to(ear)
	if d < 30.0:
		play(sound, -d * 0.9)


func music(on: bool) -> void:
	_music_wanted = on
	if _music == null or not _music_ready:
		return
	if on and not _music.playing:
		_music.play()
	elif not on:
		_music.stop()


func toggle_mute() -> void:
	muted = not muted
	AudioServer.set_bus_mute(0, muted)
	mute_changed.emit(muted)


# ======================================================================
# Töne
# ======================================================================

func _stream(sound: String):
	if not _streams.has(sound):
		_streams[sound] = _make(sound)
	return _streams[sound]


## Gleitender Ton von f0 nach f1 über die Dauer d: liefert die Phase (in Umdrehungen)
func _sweep(t: float, d: float, f0: float, f1: float) -> float:
	return f0 * t + (f1 - f0) * t * t / (2.0 * d)


func _saw(ph: float) -> float:
	return 2.0 * (ph - floorf(ph)) - 1.0


## Mehrere Töne nacheinander: notes = [[Frequenz, Start, Dauer], …]
func _tune(t: float, notes: Array, decay: float, vibrato := 0.0, saw_mix := 0.0) -> float:
	var s := 0.0
	for n in notes:
		var lt: float = t - n[1]
		if lt < 0.0 or lt > n[2]:
			continue
		var ph: float = n[0] * lt + vibrato * sin(TAU * 5.5 * lt) / TAU
		var e := minf(1.0, lt * 200.0) * exp(-lt * decay) * minf(1.0, (n[2] - lt) * 60.0)
		s += (sin(TAU * ph) * (1.0 - saw_mix) + 0.3 * sin(TAU * ph * 2.0) * (1.0 - saw_mix) + _saw(ph) * saw_mix) * e
	return s


func _make(sound: String) -> AudioStreamWAV:
	match sound:
		"click":
			return _render(0.05, func(t): return sin(TAU * 1100.0 * t) * exp(-t * 70.0) * 0.5)
		"pop":
			return _render(0.11, func(t): return sin(TAU * _sweep(t, 0.11, 950.0, 280.0)) * exp(-t * 28.0) * 0.8)
		"jump":
			return _render(0.2, func(t): return sin(TAU * _sweep(t, 0.2, 280.0, 720.0)) * (1.0 - t / 0.2) * 0.6)
		"sit":
			return _render(0.14, func(t): return sin(TAU * _sweep(t, 0.14, 150.0, 55.0)) * exp(-t * 22.0) * 0.9)
		"ding":
			return _render(0.75, func(t): return _tune(t, [[988.0, 0.0, 0.09], [1318.5, 0.08, 0.66]], 5.0) * 0.5)
		"uhoh":
			return _render(0.42, func(t): return _tune(t, [[392.0, 0.0, 0.14], [277.0, 0.17, 0.25]], 5.0, 0.0, 0.25) * 0.55)
		"start":
			return _render(0.8, func(t): return _tune(t, [[523.3, 0.0, 0.3], [659.3, 0.09, 0.3], [784.0, 0.18, 0.3], [1046.5, 0.27, 0.5]], 6.0) * 0.4)
		"end":
			return _render(1.5, func(t): return _tune(t, [[392.0, 0.0, 0.16], [523.3, 0.16, 0.16], [659.3, 0.32, 0.16],
				[784.0, 0.48, 0.9], [523.3, 0.48, 0.9], [659.3, 0.48, 0.9]], 2.2, 0.0, 0.2) * 0.35)
		"fired":
			# trauriges Posaunen-"wah wah wah waaah"
			return _render(1.9, func(t): return _tune(t, [[233.1, 0.0, 0.32], [220.0, 0.36, 0.32], [207.7, 0.72, 0.32],
				[196.0, 1.08, 0.8]], 1.2, 0.35, 0.7) * 0.45, 0.25)
		"fart":
			return _render(0.8, _fart, 0.22)
		"kaching":
			return _render(0.7, _kaching)
		"alarm":
			return _render(1.6, _alarm, 0.15)
		"laugh":
			return _render(0.95, _laugh)
		"oops":
			return _render(0.55, _oops, 0.3)
		"scream":
			return _render(1.0, _scream, 0.35)
	return null


## Kasse: kurzes Klacken, dann zwei helle Glöckchen
func _kaching(t: float) -> float:
	return randf_range(-1.0, 1.0) * exp(-t * 90.0) * 0.5 + _tune(t, [[1568.0, 0.05, 0.6], [2093.0, 0.12, 0.55]], 6.0) * 0.45


## Diebstahlsicherung: schnelles Hoch-Tief-Piepsen
func _alarm(t: float) -> float:
	var f := 1800.0 if fmod(t, 0.22) < 0.11 else 1350.0
	return sin(TAU * f * t) * (0.6 if fmod(t, 0.11) < 0.09 else 0.0) * 0.4


func _fart(t: float) -> float:
	var ph := _sweep(t, 0.8, 105.0, 58.0) + 1.2 * sin(TAU * 6.0 * t) / TAU
	var flutter := 0.55 + 0.45 * sin(TAU * 33.0 * t + 2.0 * sin(TAU * 9.0 * t))
	var e := minf(1.0, t * 40.0) * minf(1.0, (0.8 - t) * 5.0)
	return tanh((_saw(ph) * flutter + randf_range(-0.25, 0.25)) * 2.2) * e * 0.75


func _laugh(t: float) -> float:
	var k := floorf(t / 0.17)
	var lt := t - k * 0.17
	var f := 520.0 - k * 28.0
	var ph := f * lt - 60.0 * lt * lt
	var e := minf(1.0, lt * 120.0) * exp(-lt * 16.0) * (1.0 - t / 1.0)
	return (sin(TAU * ph) + 0.4 * sin(TAU * ph * 2.0) + 0.25 * sin(TAU * ph * 3.0)) * e * 0.5


func _oops(t: float) -> float:
	var ph := _sweep(t, 0.55, 520.0, 170.0) + 2.5 * sin(TAU * 13.0 * t) / TAU
	return _saw(ph) * minf(1.0, t * 60.0) * (1.0 - t / 0.55) * 0.55


func _scream(t: float) -> float:
	var f := 620.0 + 320.0 * sin(PI * t)
	var ph := f * t + 7.0 * sin(TAU * 17.0 * t) / TAU
	return _saw(ph) * minf(1.0, t * 30.0) * minf(1.0, (1.0 - t) * 4.0) * 0.5


## Rechnet einen Ton aus: f(t) liefert für jede Zeit einen Wert von -1 bis 1.
## lp > 0 macht den Klang weicher (einfacher Tiefpass).
func _render(secs: float, f: Callable, lp := 0.0) -> AudioStreamWAV:
	var n := int(secs * RATE)
	var data := PackedByteArray()
	data.resize(n * 2)
	var prev := 0.0
	for i in n:
		var v: float = f.call(float(i) / RATE)
		if lp > 0.0:
			prev += (v - prev) * lp
			v = prev * 1.6
		data.encode_s16(i * 2, int(clampf(v, -1.0, 1.0) * 32000.0))
	return _wav(data, RATE, false)


func _wav(data: PackedByteArray, rate: int, loop: bool) -> AudioStreamWAV:
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = rate
	w.stereo = false
	w.data = data
	if loop:
		w.loop_mode = AudioStreamWAV.LOOP_FORWARD
		w.loop_begin = 0
		w.loop_end = data.size() / 2
	return w


# ======================================================================
# Musik: eine gemütliche Einkaufs-Schleife (8 Takte), wird beim Start ausgerechnet
# ======================================================================

func _hz(midi: int) -> float:
	return 440.0 * pow(2.0, (midi - 69) / 12.0)


func _build_music() -> void:
	var step := 60.0 / BPM / 2.0                    # eine Achtelnote in Sekunden
	var n := int(64.0 * step * MUSIC_RATE)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var melody := [
		76, 0, 79, 0, 76, 0, 72, 74,   76, 0, 0, 72, 0, 69, 0, 0,
		77, 0, 81, 0, 77, 0, 74, 76,   74, 0, 0, 71, 0, 67, 0, 0,
		76, 0, 79, 0, 84, 0, 83, 79,   81, 0, 0, 76, 0, 72, 0, 0,
		74, 77, 81, 0, 79, 0, 77, 0,   74, 0, 71, 0, 74, 0, 67, 0]
	var roots := [48, 45, 50, 43, 48, 45, 50, 43]
	var chords := [[64, 67, 71], [64, 67, 72], [65, 69, 72], [65, 71, 74], [64, 67, 71], [64, 67, 72], [65, 69, 72], [65, 71, 74]]
	var work := 0
	for s in 64:
		var at := int(s * step * MUSIC_RATE)
		var bar := int(s / 8)
		var in_bar := s % 8
		if melody[s] > 0:
			_note(buf, at, _hz(melody[s]), 0.55, 0.2, 7.0, 0.0, 0.35)
		if in_bar == 0 or in_bar == 4:
			_note(buf, at, _hz(roots[bar]), 0.5, 0.3, 5.0, 0.3, 0.0)
		elif in_bar == 3 or in_bar == 7:
			_note(buf, at, _hz(roots[bar] + 7), 0.3, 0.22, 7.0, 0.3, 0.0)
		if in_bar == 2 or in_bar == 5:
			for c in chords[bar]:
				_note(buf, at, _hz(c), 0.3, 0.07, 9.0, 0.15, 0.0)
		_shaker(buf, at, 0.035 if in_bar % 2 == 1 else 0.018)
		work += 1
		if work % 2 == 0:
			await get_tree().process_frame
	var data := PackedByteArray()
	data.resize(n * 2)
	for i in n:
		data.encode_s16(i * 2, int(clampf(buf[i], -1.0, 1.0) * 32000.0))
		if i % 60000 == 59999:
			await get_tree().process_frame
	_music.stream = _wav(data, MUSIC_RATE, true)


## Ein gezupfter Ton (h2 = Oberton für Wärme, h4 = kurzer heller Anschlag wie bei einer Marimba)
func _note(buf: PackedFloat32Array, start: int, freq: float, secs: float, amp: float, decay: float, h2: float, h4: float) -> void:
	var n := buf.size()
	var count := int(secs * MUSIC_RATE)
	var w := TAU * freq / MUSIC_RATE
	for i in count:
		var t := float(i) / MUSIC_RATE
		var e := amp * exp(-t * decay) * minf(1.0, i / 30.0) * minf(1.0, (count - i) / 300.0)
		var s := sin(w * i)
		if h2 > 0.0:
			s += h2 * sin(2.0 * w * i)
		if h4 > 0.0:
			s += h4 * sin(4.0 * w * i) * exp(-t * 28.0)
		buf[(start + i) % n] += s * e


func _shaker(buf: PackedFloat32Array, start: int, amp: float) -> void:
	var n := buf.size()
	var last := 0.0
	for i in 700:
		var r := randf_range(-1.0, 1.0)
		buf[(start + i) % n] += (r - last) * amp * exp(-i / 160.0)
		last = r
