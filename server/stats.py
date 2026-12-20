#!/usr/bin/env python3
"""Statistik-Dienst von Muncler (läuft auf dem Spielserver, braucht nur Python 3).

Der Spielserver schreibt eine Zeile pro Ereignis nach events-<port>.jsonl und seinen Stand nach
status-<port>.json. Dieser Dienst
  1. liest neue Zeilen laufend in eine SQLite-Datenbank (muncler.db) ein,
  2. beantwortet die Abfragen der Admin-Seite (nur lokal erreichbar, Caddy prüft das Login):
       /admin/api/status              wer kocht gerade
       /admin/api/summary             Übersicht als JSON
       /admin/api/export/db           die ganze Datenbank als Datei
       /admin/api/export/<tabelle>.csv  eine Tabelle als CSV

Gespeichert werden Spitznamen, eine zufällige Geräte-Kennung und Spielereignisse. Keine IP-Adressen.
"""
import csv
import glob
import io
import json
import os
import re
import sqlite3
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

DIR = os.environ.get("MUNCLER_STATS", "/opt/muncler/stats")
VERSION = "6"   # Aufbau der Datenbank: ändert er sich, wird sie aus den Ereignis-Dateien neu aufgebaut
FIRST = 10      # Version des Spiels, mit der die Muncler Cuisine angefangen hat
DB = os.path.join(DIR, "muncler.db")
PORT = int(os.environ.get("MUNCLER_STATS_PORT", "9081"))
TABLES = ["sessions", "events"]

SCHEMA = """
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
-- Alle Ereignisse unverändert (data = das ganze Ereignis als JSON)
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY, t INTEGER, e TEXT, sid TEXT, pid TEXT, name TEXT, data TEXT);
CREATE INDEX IF NOT EXISTS events_t ON events (t);
CREATE INDEX IF NOT EXISTS events_e ON events (e);
-- Ein Besuch: vom Verbinden bis zum Gehen
CREATE TABLE IF NOT EXISTS sessions (
  sid TEXT PRIMARY KEY, pid TEXT, name TEXT, platform TEXT, lang TEXT, screen TEXT, touch INTEGER, version INTEGER,
  start INTEGER, end INTEGER, seconds INTEGER, geld INTEGER, port INTEGER);
CREATE INDEX IF NOT EXISTS sessions_pid ON sessions (pid);
"""


def connect():
    c = sqlite3.connect(DB, timeout=15)
    c.row_factory = sqlite3.Row
    c.execute("PRAGMA journal_mode=WAL")
    return c


def apply(c, ev):
    """Ein Ereignis in die Tabellen einsortieren."""
    g = ev.get
    t, e = int(g("t", 0)), str(g("e", ""))
    sid, pid, name, port = str(g("sid", "")), str(g("pid", "")), str(g("name", "")), int(g("office", 0))
    c.execute("INSERT INTO events (t, e, sid, pid, name, data) VALUES (?,?,?,?,?,?)",
              (t, e, sid, pid, name, json.dumps(ev, ensure_ascii=False)))
    if e == "server_start":
        # Nach einem Neustart sind alle offenen Besuche zu Ende
        c.execute("UPDATE sessions SET end = ?, seconds = ? - start WHERE end IS NULL AND port = ?", (t, t, port))
    elif e == "join":
        c.execute("INSERT OR REPLACE INTO sessions VALUES (?,?,?,?,?,?,?,?,?,NULL,NULL,NULL,?)",
                  (sid, pid, name, str(g("platform", "")), str(g("lang", "")), str(g("screen", "")), int(bool(g("touch"))),
                   int(g("version", 0)), t, port))
    elif e == "leave":
        c.execute("UPDATE sessions SET end = ?, seconds = ?, geld = ? WHERE sid = ?", (t, g("seconds", 0), g("points", 0), sid))


def testbesuch(c, ev):
    """Automatische Testbesuche zählen nicht mit. Sie heissen «Test 1», «Test 2» … (vorher, nur am 20.12.2026: Ada, Bruno, Probe).
    Ereignisse ohne Namen (Feuer, Teller, Ende des Abends) gehören zur Küche: Die ist ein Test, bis jemand anderes dazukommt."""
    name, raum = str(ev.get("name", "")), str(ev.get("raum", ""))
    test = re.fullmatch(r"Test \d+", name) is not None or (
        name in ("Ada", "Bruno", "Probe") and time.strftime("%Y-%m-%d", time.gmtime(int(ev.get("t", 0)))) == "2026-12-20")
    if raum and ev.get("e") == "join":
        if test:
            c.execute("INSERT OR IGNORE INTO meta VALUES (?, '1')", ("test:" + raum,))
        else:
            c.execute("DELETE FROM meta WHERE key = ?", ("test:" + raum,))
    return test or (bool(raum) and c.execute("SELECT 1 FROM meta WHERE key = ?", ("test:" + raum,)).fetchone() is not None)


def ingest_file(c, path):
    """Neue, vollständige Zeilen aus einer Ereignis-Datei einlesen."""
    key = "offset:" + os.path.basename(path)
    row = c.execute("SELECT value FROM meta WHERE key = ?", (key,)).fetchone()
    offset = int(row[0]) if row else 0
    size = os.path.getsize(path)
    if size < offset:
        offset = 0  # Datei wurde ersetzt
    if size == offset:
        return
    with open(path, "rb") as f:
        f.seek(offset)
        chunk = f.read()
    end = chunk.rfind(b"\n")
    if end < 0:
        return
    # In den Dateien stehen vorne noch Ereignisse früherer Spiele: erst ab dem ersten Start der Muncler Cuisine zählen
    neu = c.execute("SELECT 1 FROM meta WHERE key = ?", ("cuisine:" + key,)).fetchone() is not None
    for line in chunk[:end].split(b"\n"):
        if not line.strip():
            continue
        try:
            ev = json.loads(line)
            if not neu and ev.get("e") == "server_start" and int(ev.get("version", 0)) >= FIRST:
                neu = True
                c.execute("INSERT OR REPLACE INTO meta VALUES (?, '1')", ("cuisine:" + key,))
            if neu and not testbesuch(c, ev):
                apply(c, ev)
        except Exception as err:  # eine kaputte Zeile darf den Rest nicht aufhalten
            print("Zeile übersprungen:", err, flush=True)
    c.execute("INSERT OR REPLACE INTO meta VALUES (?, ?)", (key, str(offset + end + 1)))
    c.commit()


def prepare():
    """Tabellen anlegen. Hat sich ihr Aufbau geändert, alles aus den Ereignis-Dateien neu einlesen."""
    c = connect()
    c.executescript("CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);")
    row = c.execute("SELECT value FROM meta WHERE key = 'schema'").fetchone()
    if row is None or row[0] != VERSION:
        for (t,) in c.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").fetchall():
            c.execute("DROP TABLE IF EXISTS %s" % t)
        c.executescript(SCHEMA)
        c.execute("INSERT OR REPLACE INTO meta VALUES ('schema', ?)", (VERSION,))
    c.commit()
    return c


def ingest_loop():
    c = prepare()
    while True:
        try:
            for path in sorted(glob.glob(os.path.join(DIR, "events*.jsonl"))):
                ingest_file(c, path)
        except Exception as err:
            print("Einlesen fehlgeschlagen:", err, flush=True)
        time.sleep(2)


def live():
    """Stand des Spielservers, falls er sich in der letzten halben Minute gemeldet hat."""
    rooms = []
    for path in sorted(glob.glob(os.path.join(DIR, "status-*.json"))):
        try:
            with open(path, encoding="utf-8") as f:
                st = json.load(f)
            if time.time() - st.get("t", 0) < 30:
                rooms.append(st)
        except (OSError, ValueError):
            pass
    return {"t": int(time.time()), "rooms": rooms}


def summary():
    c = connect()
    now = int(time.time())
    q = lambda sql, *a: [dict(r) for r in c.execute(sql, a).fetchall()]
    one = lambda sql, *a: c.execute(sql, a).fetchone()[0] or 0
    count = lambda e: one("SELECT COUNT(*) FROM events WHERE e = ?", e)

    players = {}
    leer = lambda pid: dict(pid=pid, name="", platform="", sessions=0, seconds=0, solo=0, best=0, first=now, last=0)
    for r in q("SELECT pid, COUNT(*) AS sessions, SUM(COALESCE(seconds, ? - start)) AS seconds, "
               "MAX(COALESCE(end, start)) AS last, MIN(start) AS first FROM sessions GROUP BY pid", now):
        players[r["pid"]] = dict(leer(r["pid"]), **r)
    # Alleinspielen läuft ganz im Browser: Davon kommen nur Anfang und Ende eines Abends an
    for r in q("SELECT pid, name, t, e, json_extract(data, '$.abend') AS abend, json_extract(data, '$.touch') AS touch "
               "FROM events WHERE e IN ('allein', 'alleinEnde') ORDER BY id"):
        p = players.setdefault(r["pid"], leer(r["pid"]))
        p["solo"] += r["e"] == "allein"
        p["name"], p["platform"] = r["name"], "handy" if r["touch"] else "computer"
        p["best"] = max(p["best"], r["abend"] or 0)
        p["first"], p["last"] = min(p["first"], r["t"]), max(p["last"], r["t"])
    for r in q("SELECT pid, name, platform FROM sessions ORDER BY start"):
        players[r["pid"]].update(name=r["name"], platform=r["platform"])

    evenings = q("SELECT t, e, name, json_extract(data, '$.raum') AS raum, json_extract(data, '$.abend') AS abend, "
                 "json_extract(data, '$.sterne') AS sterne, json_extract(data, '$.geld') AS geld, "
                 "json_extract(data, '$.bedient') AS bedient, json_extract(data, '$.gegangen') AS gegangen, "
                 "json_extract(data, '$.vertuscht') AS vertuscht, json_extract(data, '$.erfuellt') AS erfuellt, "
                 "json_extract(data, '$.motto') AS motto, json_extract(data, '$.zu') AS zu "
                 "FROM events WHERE e IN ('abendEnde', 'alleinEnde') ORDER BY id DESC")
    flaws = {}
    for r in q("SELECT data FROM events WHERE e = 'teller'"):
        d = json.loads(r["data"])
        for art in ("offen", "vertuscht"):
            for m in d.get(art) or []:
                flaws.setdefault(m, {"art": m, "offen": 0, "vertuscht": 0})[art] += 1
    summe = lambda k: sum(x[k] or 0 for x in evenings)
    # Was wählen die Köche, und wie gehen diese Abende aus? Vor Version 13 gab es noch keine Wahl (motto fehlt).
    mottos = {}
    for x in evenings:
        for m in (x["motto"] or "normal").split("+") if x["motto"] is not None else []:
            y = mottos.setdefault(m, {"motto": m, "n": 0, "sterne": 0})
            y["n"] += 1
            y["sterne"] += x["sterne"] or 0

    out = {
        "now": now,
        "totals": {
            "players": len(players),
            "sessions": one("SELECT COUNT(*) FROM sessions"),
            "solo": count("allein"),
            "seconds": one("SELECT SUM(COALESCE(seconds, ? - start)) FROM sessions", now),
            "evenings": len(evenings), "stars": round(summe("sterne") / 2 / len(evenings), 1) if evenings else 0,
            "served": summe("bedient"), "covered": summe("vertuscht"),
            "fires": count("feuer"), "carried": count("gastGepackt"),
            "events": one("SELECT COUNT(*) FROM events"),
        },
        "players": list(players.values()),
        "per_day": q("SELECT date(t, 'unixepoch', 'localtime') AS d, COUNT(DISTINCT NULLIF(pid, '')) AS players, SUM(e = 'join') AS sessions, "
                     "SUM(e = 'allein') AS solo, SUM(e IN ('abendEnde', 'alleinEnde')) AS evenings FROM events "
                     "WHERE e IN ('join', 'allein', 'alleinEnde', 'abendEnde') GROUP BY d ORDER BY d DESC LIMIT 60"),
        "evenings": evenings[:40],
        "mottos": sorted(mottos.values(), key=lambda x: -x["n"]),
        "flaws": sorted(flaws.values(), key=lambda x: -x["offen"] - x["vertuscht"]),
        "platforms": q("SELECT platform, COUNT(*) AS n FROM sessions GROUP BY platform ORDER BY n DESC"),
        "sessions": q("SELECT name, platform, start, end, seconds FROM sessions ORDER BY start DESC LIMIT 40"),
        "feed": [json.loads(r["data"]) for r in q("SELECT data FROM events WHERE e != 'teller' ORDER BY id DESC LIMIT 200")],
    }
    c.close()
    return out


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, code, body, ctype, name=None):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if name:
            self.send_header("Content-Disposition", 'attachment; filename="%s"' % name)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        try:
            if path == "/admin/api/status":
                self.reply(200, json.dumps(live(), ensure_ascii=False).encode(), "application/json; charset=utf-8")
            elif path == "/admin/api/summary":
                self.reply(200, json.dumps(summary(), ensure_ascii=False).encode(), "application/json; charset=utf-8")
            elif path == "/admin/api/export/db":
                fd, tmp = tempfile.mkstemp(suffix=".db")
                os.close(fd)
                src, dst = connect(), sqlite3.connect(tmp)
                src.backup(dst)
                dst.execute("DELETE FROM meta")
                dst.commit()
                dst.close()
                src.close()
                with open(tmp, "rb") as f:
                    data = f.read()
                os.remove(tmp)
                self.reply(200, data, "application/octet-stream", "muncler.db")
            elif path.startswith("/admin/api/export/") and path.endswith(".csv") and path[18:-4] in TABLES:
                table = path[18:-4]
                c = connect()
                cur = c.execute("SELECT * FROM %s" % table)
                buf = io.StringIO()
                w = csv.writer(buf)
                w.writerow([d[0] for d in cur.description])
                w.writerows(cur)
                c.close()
                self.reply(200, buf.getvalue().encode("utf-8-sig"), "text/csv; charset=utf-8", "muncler-%s.csv" % table)
            else:
                self.reply(404, b"nicht gefunden", "text/plain; charset=utf-8")
        except Exception as err:
            self.reply(500, str(err).encode(), "text/plain; charset=utf-8")


if __name__ == "__main__":
    os.makedirs(DIR, exist_ok=True)
    prepare().close()
    threading.Thread(target=ingest_loop, daemon=True).start()
    print("Statistik-Dienst auf Port %d, Daten in %s" % (PORT, DIR), flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
