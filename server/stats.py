#!/usr/bin/env python3
"""Statistik-Dienst von Muncler (läuft auf dem Spielserver, braucht nur Python 3).

Das Dorf schreibt eine Zeile pro Ereignis nach events-<port>.jsonl und seinen Stand nach
status-<port>.json. Dieser Dienst
  1. liest neue Zeilen laufend in eine SQLite-Datenbank (muncler.db) ein,
  2. beantwortet die Abfragen der Admin-Seite (nur lokal erreichbar, Caddy prüft das Login):
       /admin/api/status              wer ist gerade im Dorf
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
import sqlite3
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

DIR = os.environ.get("MUNCLER_STATS", "/opt/muncler/stats")
VERSION = "4"   # Aufbau der Datenbank: ändert er sich, wird sie aus den Ereignis-Dateien neu aufgebaut
FIRST = 9       # Version des Spiels, mit der Munkelbach angefangen hat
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
  start INTEGER, end INTEGER, seconds INTEGER, gold INTEGER, port INTEGER);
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
        c.execute("UPDATE sessions SET end = ?, seconds = ?, gold = ? WHERE sid = ?", (t, g("seconds", 0), g("points", 0), sid))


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
    # In den Dateien stehen vorne noch Ereignisse früherer Spiele: erst ab dem ersten Start von Munkelbach zählen
    neu = c.execute("SELECT 1 FROM meta WHERE key = ?", ("munkelbach:" + key,)).fetchone() is not None
    for line in chunk[:end].split(b"\n"):
        if not line.strip():
            continue
        try:
            ev = json.loads(line)
            if not neu and ev.get("e") == "server_start" and int(ev.get("version", 0)) >= FIRST:
                neu = True
                c.execute("INSERT OR REPLACE INTO meta VALUES (?, '1')", ("munkelbach:" + key,))
            if neu:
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
    """Stand des Dorfes, falls es sich in der letzten halben Minute gemeldet hat."""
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
    for r in q("SELECT pid, COUNT(*) AS sessions, SUM(COALESCE(seconds, ? - start)) AS seconds, MAX(gold) AS gold, "
               "MAX(COALESCE(end, start)) AS last, MIN(start) AS first FROM sessions GROUP BY pid", now):
        players[r["pid"]] = dict(r, name="", platform="", gold=r["gold"] or 0, notes=0, lies=0, treasures=0, quests=0)
    for r in q("SELECT pid, name, platform FROM sessions ORDER BY start"):
        players[r["pid"]].update(name=r["name"], platform=r["platform"])
    for col, where in (("notes", "e = 'note'"), ("lies", "e = 'note' AND json_extract(data, '$.kind') != 'text' AND NOT json_extract(data, '$.true')"),
                       ("treasures", "e = 'treasure'"), ("quests", "e = 'quest'")):
        for r in q("SELECT pid, COUNT(*) AS n FROM events WHERE %s GROUP BY pid" % where):
            if r["pid"] in players:
                players[r["pid"]][col] = r["n"]

    out = {
        "now": now,
        "totals": {
            "players": len(players),
            "sessions": one("SELECT COUNT(*) FROM sessions"),
            "seconds": one("SELECT SUM(COALESCE(seconds, ? - start)) FROM sessions", now),
            "notes": count("note"), "lies": sum(p["lies"] for p in players.values()),
            "treasures": count("treasure"), "quests": count("quest"),
            "events": one("SELECT COUNT(*) FROM events"),
        },
        "players": list(players.values()),
        "per_day": q("SELECT date(start, 'unixepoch', 'localtime') AS d, COUNT(*) AS sessions, COUNT(DISTINCT pid) AS players, "
                     "SUM(COALESCE(seconds, ? - start)) AS seconds FROM sessions GROUP BY d ORDER BY d DESC LIMIT 60", now),
        # wie weit kommen neue Spieler im Einstieg?
        "quests": q("SELECT json_extract(data, '$.nr') AS nr, json_extract(data, '$.what') AS what, COUNT(DISTINCT pid) AS n "
                    "FROM events WHERE e = 'quest' GROUP BY nr, what ORDER BY nr LIMIT 30"),
        "platforms": q("SELECT platform, COUNT(*) AS n FROM sessions GROUP BY platform ORDER BY n DESC"),
        "sessions": q("SELECT name, platform, start, end, seconds, gold FROM sessions ORDER BY start DESC LIMIT 40"),
        "feed": [json.loads(r["data"]) for r in q("SELECT data FROM events ORDER BY id DESC LIMIT 250")],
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
