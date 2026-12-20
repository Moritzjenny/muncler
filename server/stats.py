#!/usr/bin/env python3
"""Statistik-Dienst der Muncler AG (läuft auf dem Spielserver, braucht nur Python 3).

Jedes Büro (ein Spielserver pro Port) schreibt eine Zeile pro Ereignis nach events-<port>.jsonl
und seinen Stand nach status-<port>.json. Dieser Dienst
  1. liest neue Zeilen laufend in eine SQLite-Datenbank (muncler.db) ein,
  2. beantwortet die Abfragen der Admin-Seite (nur lokal erreichbar, Caddy prüft das Login):
       /admin/api/status              wer ist gerade in welchem Büro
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
VERSION = "3"   # Aufbau der Datenbank: ändert er sich, wird sie aus den Ereignis-Dateien neu aufgebaut
DB = os.path.join(DIR, "muncler.db")
PORT = int(os.environ.get("MUNCLER_STATS_PORT", "9081"))
TABLES = ["sessions", "days", "day_players", "pranks", "firings", "tips", "reports", "positions", "events"]

SCHEMA = """
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
-- Alles ausser Positionen, unverändert (data = das ganze Ereignis als JSON)
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY, t INTEGER, e TEXT, sid TEXT, pid TEXT, name TEXT, day TEXT, data TEXT);
CREATE INDEX IF NOT EXISTS events_t ON events (t);
CREATE INDEX IF NOT EXISTS events_e ON events (e);
-- Ein Besuch: vom Verbinden bis zum Gehen
CREATE TABLE IF NOT EXISTS sessions (
  sid TEXT PRIMARY KEY, pid TEXT, name TEXT, platform TEXT, lang TEXT, screen TEXT, touch INTEGER, version INTEGER,
  start INTEGER, end INTEGER, seconds INTEGER, points INTEGER, office INTEGER, private INTEGER);
CREATE INDEX IF NOT EXISTS sessions_pid ON sessions (pid);
-- Ein Arbeitstag (eine Runde)
CREATE TABLE IF NOT EXISTS days (day TEXT PRIMARY KEY, start INTEGER, end INTEGER, players INTEGER, npcs INTEGER,
  office INTEGER, private INTEGER, boss TEXT, target INTEGER, chaos INTEGER, strikes INTEGER, winner TEXT, reason TEXT);
-- Ein Spieler an einem Arbeitstag
CREATE TABLE IF NOT EXISTS day_players (
  day TEXT, sid TEXT, pid TEXT, name TEXT, t INTEGER, how TEXT, points INTEGER, fired INTEGER, pranks INTEGER,
  reports INTEGER, prepared INTEGER, victim INTEGER, uses INTEGER, late INTEGER, seconds INTEGER, dist INTEGER,
  sprint INTEGER, jumps INTEGER, absent INTEGER, max_sus INTEGER, end_sus INTEGER, rooms TEXT,
  role TEXT, won INTEGER, downs INTEGER, hits INTEGER, misses INTEGER, assists INTEGER, changes INTEGER);
-- Der Chef feuert jemanden (correct = 1: ein Spieler, 0: ein echter Kollege = Fehlgriff; ai = 1: Computer-Chef)
CREATE TABLE IF NOT EXISTS firings (
  id INTEGER PRIMARY KEY, t INTEGER, day TEXT, boss TEXT, ai INTEGER, target TEXT, target_sid TEXT, correct INTEGER,
  room TEXT, minute INTEGER);
-- Eine Petze hat den Chef erreicht
CREATE TABLE IF NOT EXISTS tips (
  id INTEGER PRIMARY KEY, t INTEGER, day TEXT, by_npc TEXT, culprit TEXT, kind TEXT, room TEXT, minute INTEGER);
CREATE TABLE IF NOT EXISTS pranks (
  id INTEGER PRIMARY KEY, t INTEGER, day TEXT, sid TEXT, pid TEXT, name TEXT, kind TEXT, victim TEXT, human INTEGER,
  alibi INTEGER, laughers INTEGER, points INTEGER, room TEXT, minute INTEGER);
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY, t INTEGER, day TEXT, sid TEXT, pid TEXT, name TEXT, target TEXT, target_sid TEXT,
  correct INTEGER, minute INTEGER);
-- Alle 5 Sekunden: wo steht wer (für Wärmekarten)
CREATE TABLE IF NOT EXISTS positions (
  t INTEGER, day TEXT, sid TEXT, x REAL, z REAL, room TEXT, sus INTEGER, minute INTEGER, sit INTEGER, carry TEXT);
CREATE INDEX IF NOT EXISTS positions_day ON positions (day);
"""


def connect():
    c = sqlite3.connect(DB, timeout=15)
    c.row_factory = sqlite3.Row
    c.execute("PRAGMA journal_mode=WAL")
    return c


def apply(c, ev):
    """Ein Ereignis in die Tabellen einsortieren."""
    t = int(ev.get("t", 0))
    e = str(ev.get("e", ""))
    sid = str(ev.get("sid", ""))
    pid = str(ev.get("pid", ""))
    name = str(ev.get("name", ""))
    day = str(ev.get("day", ""))
    g = ev.get
    if e == "pos":
        c.execute("INSERT INTO positions VALUES (?,?,?,?,?,?,?,?,?,?)",
                  (t, day, sid, g("x"), g("z"), g("room", ""), g("sus", 0), g("m", 0), int(bool(g("sit"))), g("carry", "")))
        return
    c.execute("INSERT INTO events (t, e, sid, pid, name, day, data) VALUES (?,?,?,?,?,?,?)",
              (t, e, sid, pid, name, day, json.dumps(ev, ensure_ascii=False)))
    office = int(g("office", 0))
    if e == "server_start":
        # Nach einem Neustart sind alle offenen Besuche in diesem Büro zu Ende
        c.execute("UPDATE sessions SET end = ?, seconds = ? - start WHERE end IS NULL AND office = ?", (t, t, office))
    elif e == "join":
        if not sid:
            sid = "alt-%s-%d" % (name, t)
        c.execute("INSERT OR REPLACE INTO sessions VALUES (?,?,?,?,?,?,?,?,?,NULL,NULL,NULL,?,?)",
                  (sid, pid, name, g("platform", ""), g("lang", ""), g("screen", ""), int(bool(g("touch"))), g("version", 0), t,
                   office, int(bool(g("private")))))
    elif e == "leave":
        if sid:
            c.execute("UPDATE sessions SET end = ?, seconds = ?, points = ? WHERE sid = ?", (t, g("seconds", 0), g("points", 0), sid))
        else:
            c.execute("UPDATE sessions SET end = ?, seconds = ?, points = ? WHERE sid = (SELECT sid FROM sessions "
                      "WHERE name = ? AND end IS NULL ORDER BY start DESC LIMIT 1)", (t, g("seconds", 0), g("points", 0), name))
    elif e == "day_start":
        c.execute("INSERT OR REPLACE INTO days VALUES (?,?,NULL,?,?,?,?,?,?,NULL,NULL,NULL,NULL)",
                  (day, t, len(g("players", [])), g("npcs", 0), office, int(bool(g("private"))), g("boss", g("guards", "")), g("target", 0)))
    elif e == "day_end":
        c.execute("UPDATE days SET end = ?, chaos = ?, strikes = ?, winner = ?, reason = ? WHERE day = ?",
                  (t, g("chaos", g("beute")), g("strikes"), g("winner"), g("reason"), day))
    elif e == "day_player":
        c.execute("INSERT INTO day_players VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                  (day, sid, pid, name, t, g("how", ""), g("points", 0), int(bool(g("fired", g("busted")))), g("pranks", g("banked", 0)), g("reports", 0),
                   g("prepared", 0), g("victim", 0), g("uses", 0), int(bool(g("late"))), g("seconds", 0), g("dist", 0),
                   g("sprint", 0), g("jumps", 0), g("absent", 0), g("max_sus", 0), g("end_sus", 0),
                   json.dumps(g("rooms", {}), ensure_ascii=False), g("role", ""), int(bool(g("won"))),
                   g("downs", g("busted", int(bool(g("fired"))))), g("hits", 0), g("misses", 0), g("assists", 0), g("changes", 0)))
    elif e == "fire":
        c.execute("INSERT INTO firings (t, day, boss, ai, target, target_sid, correct, room, minute) VALUES (?,?,?,?,?,?,?,?,?)",
                  (t, day, g("boss", ""), int(bool(g("ai"))), g("target", ""), g("target_sid", ""), int(bool(g("correct"))),
                   g("room", ""), g("m", 0)))
    elif e == "tip":
        c.execute("INSERT INTO tips (t, day, by_npc, culprit, kind, room, minute) VALUES (?,?,?,?,?,?,?)",
                  (t, day, g("by", ""), g("culprit", ""), g("kind", ""), g("room", ""), g("m", 0)))
    elif e == "prank":
        c.execute("INSERT INTO pranks (t, day, sid, pid, name, kind, victim, human, alibi, laughers, points, room, minute) "
                  "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
                  (t, day, sid, pid, name, g("kind", ""), g("victim", ""), int(bool(g("human"))), int(bool(g("alibi"))),
                   g("laughers", 0), g("points", 0), g("room", ""), g("m", 0)))
    elif e == "report":
        c.execute("INSERT INTO reports (t, day, sid, pid, name, target, target_sid, correct, minute) VALUES (?,?,?,?,?,?,?,?,?)",
                  (t, day, sid, pid, name, g("target", ""), g("target_sid", ""), int(bool(g("correct"))), g("m", 0)))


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
    for line in chunk[:end].split(b"\n"):
        if not line.strip():
            continue
        try:
            apply(c, json.loads(line))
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
        for t in TABLES + ["meta"]:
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
    """Stand aller Büros, die sich in der letzten halben Minute gemeldet haben."""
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


# Spieler = Geräte-Kennung, sonst (ohne Kennung) der Name
KEY = "CASE WHEN pid != '' THEN pid ELSE 'name:' || name END"


def summary():
    c = connect()
    now = int(time.time())
    q = lambda sql, *a: [dict(r) for r in c.execute(sql, a).fetchall()]
    one = lambda sql, *a: c.execute(sql, a).fetchone()[0] or 0

    players = {}
    for r in q(f"SELECT {KEY} AS k, COUNT(*) AS sessions, SUM(COALESCE(seconds, ? - start)) AS seconds, "
               "MAX(COALESCE(end, start)) AS last, MIN(start) AS first FROM sessions GROUP BY k", now):
        players[r["k"]] = dict(r, name="", platform="", days=0, best=0, pranks=0, prepared=0, hits=0, misses=0, fired=0,
                               dist=0, jumps=0, sprint=0, victim=0, wins=0, boss_days=0, assists=0)
    for r in q(f"SELECT {KEY} AS k, name, platform FROM sessions ORDER BY start"):
        players[r["k"]].update(name=r["name"], platform=r["platform"])
    for r in q(f"SELECT {KEY} AS k, COUNT(*) AS days, MAX(points) AS best, SUM(downs) AS fired, SUM(dist) AS dist, "
               "SUM(jumps) AS jumps, SUM(sprint) AS sprint, SUM(victim) AS victim, SUM(prepared) AS prepared, "
               "SUM(won) AS wins, SUM(role = 'boss') AS boss_days, SUM(hits) AS hits, SUM(misses) AS misses, "
               "SUM(assists) AS assists FROM day_players GROUP BY k"):
        if r["k"] in players:
            players[r["k"]].update({k: v or 0 for k, v in r.items() if k != "k"})
    for r in q(f"SELECT {KEY} AS k, COUNT(*) AS n FROM pranks GROUP BY k"):
        if r["k"] in players:
            players[r["k"]]["pranks"] = r["n"]

    rooms = {}
    for r in q("SELECT rooms FROM day_players"):
        for room, secs in json.loads(r["rooms"] or "{}").items():
            rooms[room or "draussen"] = rooms.get(room or "draussen", 0) + secs

    per_day = {}
    for r in q("SELECT date(start, 'unixepoch', 'localtime') AS d, COUNT(*) AS sessions, "
               f"COUNT(DISTINCT {KEY}) AS players, SUM(COALESCE(seconds, ? - start)) AS seconds "
               "FROM sessions GROUP BY d", now):
        per_day[r["d"]] = dict(r, days=0, pranks=0)
    for r in q("SELECT date(start, 'unixepoch', 'localtime') AS d, COUNT(*) AS n FROM days GROUP BY d"):
        per_day.setdefault(r["d"], dict(d=r["d"], sessions=0, players=0, seconds=0, days=0, pranks=0))["days"] = r["n"]
    for r in q("SELECT date(t, 'unixepoch', 'localtime') AS d, COUNT(*) AS n FROM pranks GROUP BY d"):
        per_day.setdefault(r["d"], dict(d=r["d"], sessions=0, players=0, seconds=0, days=0, pranks=0))["pranks"] = r["n"]

    out = {
        "now": now,
        "totals": {
            "players": len(players),
            "sessions": one("SELECT COUNT(*) FROM sessions"),
            "seconds": one("SELECT SUM(COALESCE(seconds, ? - start)) FROM sessions", now),
            "days": one("SELECT COUNT(*) FROM days"),
            "pranks": one("SELECT COUNT(*) FROM pranks"),
            "fired": one("SELECT COUNT(*) FROM firings WHERE correct = 1"),
            "strikes": one("SELECT COUNT(*) FROM firings WHERE correct = 0"),
            "tips": one("SELECT COUNT(*) FROM tips"),
            "team_wins": one("SELECT COUNT(*) FROM days WHERE winner = 'team'"),
            "boss_wins": one("SELECT COUNT(*) FROM days WHERE winner = 'boss'"),
            "human_boss": one("SELECT COUNT(*) FROM days WHERE boss != ''"),
            "kicked_full": one("SELECT COUNT(*) FROM events WHERE e = 'kick' AND data LIKE '%\"full\"%'"),
            "events": one("SELECT COUNT(*) FROM events"),
            "positions": one("SELECT COUNT(*) FROM positions"),
        },
        "players": list(players.values()),
        "per_day": sorted(per_day.values(), key=lambda r: r["d"], reverse=True)[:60],
        "pranks": q("SELECT kind, COUNT(*) AS n, ROUND(AVG(points)) AS avg, SUM(human) AS human, SUM(alibi) AS alibi "
                    "FROM pranks GROUP BY kind ORDER BY n DESC"),
        "platforms": q("SELECT platform, COUNT(*) AS n FROM sessions GROUP BY platform ORDER BY n DESC"),
        "rooms": sorted(({"room": k, "seconds": v} for k, v in rooms.items()), key=lambda r: -r["seconds"]),
        "sessions": q("SELECT name, platform, start, end, seconds, points FROM sessions ORDER BY start DESC LIMIT 40"),
        "feed": [json.loads(r["data"]) for r in q("SELECT data FROM events WHERE e != 'use' ORDER BY id DESC LIMIT 250")],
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
