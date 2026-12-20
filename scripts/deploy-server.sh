#!/usr/bin/env bash
# Lädt das Spiel auf den Spielserver und startet das Dorf neu.
# Adresse des Servers: SERVER_SSH in .deploy.env (nicht im Repo), sonst root@play.muncler.ch.
# Einmalige Einrichtung des Servers: siehe docs/DEPLOYMENT.md.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$ROOT/.deploy.env" ] && source "$ROOT/.deploy.env"
SERVER="${SERVER_SSH:-root@play.muncler.ch}"
# Die Dörfer (Ports) stehen in server/muncler-match.service
ROOMS="$(sed -n 's/^Environment=MUNCLER_ROOMS=//p' "$ROOT/server/muncler-match.service" | tr ',' ' ')"

ssh "$SERVER" "mkdir -p /opt/muncler/game /opt/muncler/www/admin /opt/muncler/stats /opt/muncler/statsd /opt/muncler/speicher"

# Admin-Seite, Statistik, Vermittler und Caddy
rsync -az --exclude '.gdignore' "$ROOT/admin/" "$SERVER:/opt/muncler/www/admin/"
rsync -az "$ROOT/fonts/Fredoka.ttf" "$SERVER:/opt/muncler/www/admin/Fredoka.ttf"
rsync -az "$ROOT/server/Caddyfile" "$SERVER:/etc/caddy/Caddyfile"
rsync -az "$ROOT/server/stats.py" "$ROOT/server/match.py" "$SERVER:/opt/muncler/statsd/"
rsync -az "$ROOT/server/muncler-stats.service" "$ROOT/server/muncler-match.service" "$ROOT/server/muncler@.service" "$SERVER:/etc/systemd/system/"

# Nur diese Teile aktualisieren (laufende Spiele werden nicht unterbrochen): --nur-admin
if [ "${1:-}" = "--nur-admin" ]; then
  ssh "$SERVER" 'chown -R muncler:muncler /opt/muncler/statsd /opt/muncler/stats /opt/muncler/www
systemctl daemon-reload
systemctl enable --quiet muncler-stats muncler-match
systemctl restart muncler-stats muncler-match
caddy validate --config /etc/caddy/Caddyfile >/dev/null 2>&1 && systemctl reload caddy
sleep 1
echo "Statistik: $(systemctl is-active muncler-stats)   Vermittler: $(systemctl is-active muncler-match)   Caddy: $(systemctl is-active caddy)"'
  exit 0
fi

rsync -az --delete \
  --exclude '.git/' --exclude '.godot/' --exclude 'build/' --exclude 'docs/' --exclude 'web/' \
  --exclude 'admin/' --exclude 'server/' --exclude '.deploy.env' --exclude '.claude/' --exclude '.DS_Store' \
  --exclude 'addons/' --exclude '.mcp*' --exclude '.godot_mcp*' --exclude 'dorf/werkzeug/' --exclude 'dorf/test/' \
  "$ROOT/" "$SERVER:/opt/muncler/game/"

ssh "$SERVER" "ROOMS='$ROOMS' bash -s" <<'REMOTE'
set -e
ln -sfn /opt/muncler/stats /opt/muncler/www/admin/data
chown -R muncler:muncler /opt/muncler
chmod 755 /opt/muncler /opt/muncler/www /opt/muncler/www/admin /opt/muncler/stats
# Der Editor-Helfer ist nur lokal installiert (nicht auf dem Server)
sed -i '/godot_mcp/d' /opt/muncler/game/project.godot
sudo -u muncler /usr/local/bin/godot --headless --path /opt/muncler/game --import >/dev/null 2>&1 || true
systemctl daemon-reload
units="muncler-stats muncler-match"
# Dörfer anhalten, die es nicht mehr gibt
for u in $(systemctl list-units --all --plain --no-legend 'muncler@*' | awk '{print $1}'); do
  p="${u#muncler@}"; p="${p%.service}"
  case " $ROOMS " in *" $p "*) ;; *) systemctl disable --now --quiet "$u" && echo "Dorf $p angehalten";; esac
done
for r in $ROOMS; do units="$units muncler@$r"; done
systemctl enable --quiet $units
systemctl restart $units
caddy validate --config /etc/caddy/Caddyfile >/dev/null 2>&1 && systemctl reload caddy
sleep 3
for r in $ROOMS; do echo "Dorf $r: $(systemctl is-active muncler@$r)"; done
echo "Statistik: $(systemctl is-active muncler-stats)   Vermittler: $(systemctl is-active muncler-match)   Caddy: $(systemctl is-active caddy)"
free -m | awk 'NR==2 {print "Arbeitsspeicher: " $3 " MB belegt, " $7 " MB frei"}'
REMOTE
