extends Node
## Töne und Musik, komplett im Code erzeugt (keine Sounddateien nötig).
## Läuft als Autoload "Sfx". Auf dem Server ohne Grafik passiert hier nichts.
##   Sfx.play("ding")                    Ton abspielen
##   Sfx.play_at("chop", ort, ohr)       Ton im Raum: weiter weg = leiser
##   Sfx.toggle_mute()                   alles stumm / wieder an (Taste M)

signal mute_changed(muted: bool)

const RATE := 22050
const MUSIC_RATE := 16000
const BPM := 92.0
const NAMES := ["click", "pop", "ding", "uhoh", "end", "kaching", "chop", "mine", "splash", "hammer", "splat", "quack", "oink", "horn", "brutzel", "blatt", "jubel"]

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
			return _render(0.05, func(t): return sin(TAU * 900.0 * t) * exp(-t * 70.0) * 0.45)
		"pop":
			return _render(0.11, func(t): return sin(TAU * _sweep(t, 0.11, 850.0, 300.0)) * exp(-t * 28.0) * 0.7)
		"ding":
			return _render(0.75, func(t): return _tune(t, [[880.0, 0.0, 0.09], [1174.7, 0.08, 0.66]], 5.0) * 0.45)
		"uhoh":
			return _render(0.42, func(t): return _tune(t, [[293.7, 0.0, 0.14], [220.0, 0.17, 0.25]], 5.0, 0.0, 0.25) * 0.5)
		"end":
			return _render(1.5, func(t): return _tune(t, [[293.7, 0.0, 0.16], [440.0, 0.16, 0.16], [587.3, 0.32, 0.16],
				[880.0, 0.48, 0.9], [587.3, 0.48, 0.9], [698.5, 0.48, 0.9]], 2.4, 0.0, 0.15) * 0.33)
		"kaching":
			return _render(0.6, func(t): return _tune(t, [[2093.0, 0.0, 0.3], [2637.0, 0.07, 0.3], [2349.0, 0.13, 0.45]], 9.0) * 0.35)
		"chop":
			return _render(0.18, func(t): return (randf_range(-1.0, 1.0) * exp(-t * 55.0) + sin(TAU * _sweep(t, 0.18, 260.0, 120.0)) * exp(-t * 26.0)) * 0.75, 0.45)
		"mine":
			return _render(0.35, func(t): return (_tune(t, [[1870.0, 0.0, 0.3], [2790.0, 0.0, 0.2]], 18.0) * 0.4 + randf_range(-1.0, 1.0) * exp(-t * 80.0) * 0.6))
		"hammer":
			return _render(0.6, func(t): return _tune(t, [[1245.0, 0.0, 0.6], [1987.0, 0.0, 0.5], [3135.0, 0.0, 0.3]], 8.0) * 0.3 + randf_range(-1.0, 1.0) * exp(-t * 90.0) * 0.3)
		"splash":
			return _render(0.5, func(t): return randf_range(-1.0, 1.0) * exp(-t * 9.0) * minf(1.0, t * 60.0) * (0.6 + 0.4 * sin(TAU * 11.0 * t)), 0.22)
		"splat":
			return _render(0.3, func(t): return (randf_range(-1.0, 1.0) * exp(-t * 16.0) + sin(TAU * _sweep(t, 0.3, 320.0, 70.0)) * exp(-t * 18.0)) * 0.9, 0.3)
		"brutzel":
			return _render(0.9, func(t): return randf_range(-1.0, 1.0) * (0.35 + 0.65 * float(randf() < 0.05)) * minf(1.0, t * 12.0) * (1.0 - t / 0.9) * 0.4)
		"blatt":
			return _render(0.22, func(t): return randf_range(-1.0, 1.0) * sin(PI * t / 0.22) * 0.35, 0.6)
		"quack":
			return _render(0.5, _quack, 0.5)
		"oink":
			return _render(0.5, _oink, 0.3)
		"horn":
			return _render(1.3, func(t): return _tune(t, [[293.7, 0.0, 0.25], [293.7, 0.28, 0.12], [440.0, 0.42, 0.85]], 1.3, 0.12, 0.5) * 0.4, 0.4)
		"jubel":
			return _render(1.4, func(t): return randf_range(-1.0, 1.0) * sin(PI * t / 1.4) * (0.6 + 0.4 * sin(TAU * 7.0 * t)) * 0.35 + _tune(t, [[587.3, 0.1, 0.9], [740.0, 0.2, 0.9], [880.0, 0.3, 0.9]], 3.0) * 0.3, 0.45)
	return null


func _quack(t: float) -> float:
	var lt := fmod(t, 0.25)
	var ph := _sweep(lt, 0.25, 420.0, 290.0)
	return tanh(_saw(ph) * (1.4 + sin(TAU * 1150.0 * lt)) * 1.5) * sin(PI * minf(lt / 0.2, 1.0)) * 0.5


func _oink(t: float) -> float:
	var lt := fmod(t, 0.25)
	var ph := _sweep(lt, 0.25, 190.0, 330.0)
	return tanh((_saw(ph) + randf_range(-0.7, 0.7)) * 2.0) * sin(PI * minf(lt / 0.22, 1.0)) * 0.7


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
# Musik: ein gemächlicher Dorftanz in d-Dorisch, gezupft wie auf einer Laute (16 Takte), wird beim Start ausgerechnet
# ======================================================================

func _hz(midi: int) -> float:
	return 440.0 * pow(2.0, (midi - 69) / 12.0)


func _build_music() -> void:
	var step := 60.0 / BPM / 3.0                    # Achtel im 6/8-Takt
	var n := int(96.0 * step * MUSIC_RATE)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var melodie := [
		74, 0, 76, 77, 0, 76,  74, 0, 72, 69, 0, 0,  72, 0, 74, 76, 0, 72,  69, 0, 67, 69, 0, 0,
		74, 0, 76, 77, 0, 79,  81, 0, 79, 77, 0, 76,  74, 0, 72, 69, 72, 73,  74, 0, 0, 74, 0, 0,
		81, 0, 81, 83, 0, 81,  79, 0, 76, 72, 0, 0,  77, 0, 77, 79, 0, 77,  76, 0, 72, 69, 0, 0,
		81, 0, 79, 77, 0, 76,  74, 0, 76, 77, 0, 74,  72, 0, 69, 67, 69, 72,  74, 0, 0, 74, 0, 0]
	var bass := [50, 50, 48, 45, 50, 53, 48, 50, 50, 48, 53, 45, 50, 55, 48, 50]
	var moll := [0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0]
	for s in 96:
		var at := int(s * step * MUSIC_RATE)
		var bar := int(s / 6)
		var in_bar := s % 6
		if melodie[s] > 0:
			_note(buf, at, _hz(melodie[s]), 0.8, 0.17, 4.5, 0.35, 0.25)
		if in_bar == 0:
			_note(buf, at, _hz(bass[bar]), 1.1, 0.22, 2.6, 0.4, 0.1)
		if in_bar in [2, 3, 5]:
			for c in ([0, 7, 15] if moll[bar] == 0 else [0, 7, 16]):
				_note(buf, at + c * 40, _hz(bass[bar] + 12 + c % 12), 0.5, 0.05, 6.0, 0.3, 0.1)
		if in_bar == 0 or in_bar == 3:
			_shaker(buf, at, 0.05 if in_bar == 0 else 0.025)
		if s % 2 == 0:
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
