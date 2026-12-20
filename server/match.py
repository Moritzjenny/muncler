#!/usr/bin/env python3
"""Vermittler von Munkelbach: sagt dem Spiel, mit welchem Dorf es sich verbinden soll.

Jedes Dorf (ein Spielserver auf einem eigenen Port) schreibt alle paar Sekunden status-<port>.json.
Der Vermittler liest das und antwortet (öffentlich, ohne Login):
  /mm/join?v=9   →  {"ok": true, "url": "wss://…/r/9101"} oder {"ok": false, "error": "…"}

Zurzeit gibt es ein einziges Dorf, damit sich alle treffen. Braucht nur Python 3.
"""
import json
import os
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

DIR = os.environ.get("MUNCLER_STATS", "/opt/muncler/stats")
ROOMS = [int(p) for p in os.environ.get("MUNCLER_ROOMS", "9101").replace(" ", ",").split(",") if p]
URL = os.environ.get("MUNCLER_ROOM_URL", "wss://play.muncler.ch/r/{port}")
PORT = int(os.environ.get("MUNCLER_MATCH_PORT", "9082"))

lock = threading.Lock()
sent = {}        # Port -> Zeitpunkte: wen wir gerade dorthin geschickt haben (der Status hinkt ein paar Sekunden nach)


def status(port):
    """Aktueller Stand eines Dorfes, oder None wenn es sich nicht meldet."""
    try:
        with open(os.path.join(DIR, "status-%d.json" % port), encoding="utf-8") as f:
            st = json.load(f)
        return st if time.time() - st.get("t", 0) <= 20 else None
    except (OSError, ValueError):
        return None


def join(version):
    now = time.time()
    rooms = {p: s for p in ROOMS if (s := status(p)) is not None}
    if not rooms:
        return {"ok": False, "error": "Das Dorf schläft gerade. Versuch es gleich nochmals."}
    if version != str(next(iter(rooms.values())).get("version", "")):
        return {"ok": False, "error": "Es gibt eine neue Version. Bitte die Seite neu laden."}
    with lock:
        best, best_n = None, -1
        for p, s in rooms.items():
            sent[p] = [t for t in sent.get(p, []) if now - t < 8]
            n = len(s.get("players", [])) + len(sent[p])
            # dorthin, wo schon am meisten los ist
            if best_n < n < s.get("max", 40):
                best, best_n = p, n
        if best is None:
            return {"ok": False, "error": "Das Dorf ist gerade voll. Versuch es in ein paar Minuten nochmals."}
        sent[best].append(now)
        return {"ok": True, "url": URL.format(port=best)}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        u = urlparse(self.path)
        if u.path.rstrip("/") != "/mm/join":
            out, code = {"ok": False, "error": "nicht gefunden"}, 404
        else:
            try:
                out, code = join(parse_qs(u.query).get("v", [""])[0][:6]), 200
            except Exception as err:
                print("Fehler:", err, flush=True)
                out, code = {"ok": False, "error": "Der Server hat sich verschluckt. Versuch es nochmals."}, 200
        body = json.dumps(out, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    print("Vermittler auf Port %d, Dörfer: %s" % (PORT, ROOMS), flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
