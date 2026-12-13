#!/usr/bin/env python3
"""Vermittler der Muncler AG: sagt dem Spiel, in welches Büro es sich verbinden soll.

Auf dem Server laufen mehrere Büros (je ein Spielserver auf einem eigenen Port). Jedes schreibt
alle paar Sekunden status-<port>.json. Der Vermittler liest das und antwortet (öffentlich, ohne Login):
  /mm/join?v=6            ins nächstbeste öffentliche Büro
  /mm/join?v=6&code=ABCDE in ein privates Büro
  /mm/new?v=6             neues privates Büro eröffnen (gibt den Code zurück)
Antwort: {"ok": true, "url": "wss://…/r/9101", "code": ""} oder {"ok": false, "error": "…"}

Ein leeres Büro wird privat, sobald der Erste mit Code eintritt, und wieder frei, wenn alle gegangen sind.
Braucht nur Python 3.
"""
import json
import os
import secrets
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

DIR = os.environ.get("MUNCLER_STATS", "/opt/muncler/stats")
ROOMS = [int(p) for p in os.environ.get("MUNCLER_ROOMS", "9101,9102,9103").replace(" ", ",").split(",") if p]
URL = os.environ.get("MUNCLER_ROOM_URL", "wss://play.muncler.ch/r/{port}")
PORT = int(os.environ.get("MUNCLER_MATCH_PORT", "9082"))
ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"   # ohne 0/O und 1/I: lässt sich gut vorlesen
HOLD = 45        # so lange bleibt ein Büro für einen Code reserviert, bis der Erste da ist
NEW_VERSION = "Es gibt eine neue Version. Bitte die Seite neu laden."

lock = threading.Lock()
reserved = {}    # Code -> (Port, Zeitpunkt): privates Büro, in dem noch niemand angekommen ist
sent = {}        # Port -> Zeitpunkte: wen wir gerade dorthin geschickt haben (Status hinkt ein paar Sekunden nach)


def status(port):
    """Aktueller Stand eines Büros, oder None wenn es sich nicht meldet."""
    try:
        with open(os.path.join(DIR, "status-%d.json" % port), encoding="utf-8") as f:
            st = json.load(f)
        if time.time() - st.get("t", 0) > 20:
            return None
        return st
    except (OSError, ValueError):
        return None


def on_the_way(port, now):
    sent[port] = [t for t in sent.get(port, []) if now - t < 8]
    return len(sent[port])


def answer(port, code=""):
    sent.setdefault(port, []).append(time.time())
    return {"ok": True, "url": URL.format(port=port), "code": code}


def decide(action, version, code):
    now = time.time()
    rooms = {p: s for p in ROOMS if (s := status(p)) is not None}
    if not rooms:
        return {"ok": False, "error": "Der Server macht gerade Pause. Versuch es gleich nochmals."}
    if version != str(next(iter(rooms.values())).get("version", "")):
        return {"ok": False, "error": NEW_VERSION}
    with lock:
        for c in [c for c, (p, t) in reserved.items() if now - t > HOLD]:
            del reserved[c]
        held = {p for p, t in reserved.values()}

        def count(p):
            return len(rooms[p].get("players", [])) + on_the_way(p, now)

        def is_free(p):
            return count(p) == 0 and p not in held

        if action == "join" and code:
            for p, s in rooms.items():
                if s.get("code") == code and s.get("players"):
                    if count(p) >= s.get("max", 8):
                        return {"ok": False, "error": "Dieses Büro ist voll."}
                    return answer(p, code)
            if code in reserved and reserved[code][0] in rooms:
                return answer(reserved[code][0], code)
            return {"ok": False, "error": "Dieses Büro gibt es nicht (mehr). Stimmt der Code?"}

        if action == "new":
            free = [p for p in rooms if is_free(p)]
            private = sum(1 for p, s in rooms.items() if s.get("code") and s.get("players")) + len(held)
            # ein Büro bleibt immer für «Online spielen» übrig
            if not free or private >= len(ROOMS) - 1:
                return {"ok": False, "error": "Gerade sind alle Büros besetzt. Versuch es in ein paar Minuten nochmals."}
            code = "".join(secrets.choice(ALPHABET) for _ in range(5))
            reserved[code] = (free[-1], now)
            return answer(free[-1], code)

        # öffentlich: dorthin, wo schon am meisten los ist; sonst in ein leeres Büro
        best, best_n = None, -1
        for p, s in rooms.items():
            if p in held or (s.get("players") and not s.get("public")):
                continue
            n = count(p)
            if n < s.get("max", 8) and n > best_n:
                best, best_n = p, n
        if best is None:
            return {"ok": False, "error": "Gerade sind alle Büros voll. Versuch es in ein paar Minuten nochmals."}
        return answer(best)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        u = urlparse(self.path)
        q = parse_qs(u.query)
        action = u.path.rstrip("/").rsplit("/", 1)[-1]
        if action not in ("join", "new"):
            out, status_code = {"ok": False, "error": "nicht gefunden"}, 404
        else:
            code = "".join(ch for ch in q.get("code", [""])[0].upper() if ch.isascii() and ch.isalnum())[:8]
            try:
                out, status_code = decide(action, q.get("v", [""])[0][:6], code), 200
            except Exception as err:
                print("Fehler:", err, flush=True)
                out, status_code = {"ok": False, "error": "Der Server hat sich verschluckt. Versuch es nochmals."}, 200
        body = json.dumps(out, ensure_ascii=False).encode()
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    print("Vermittler auf Port %d, Büros: %s" % (PORT, ROOMS), flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
