#!/usr/bin/env bash
# Lädt das Spiel auf den Spielserver und startet ihn neu.
# Adresse des Servers: SERVER_SSH in .deploy.env (nicht im Repo), sonst root@play.muncler.ch.
# Einmalige Einrichtung des Servers: siehe docs/DEPLOYMENT.md.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$ROOT/.deploy.env" ] && source "$ROOT/.deploy.env"
SERVER="${SERVER_SSH:-root@play.muncler.ch}"

ssh "$SERVER" "mkdir -p /opt/muncler/game /opt/muncler/www/admin /opt/muncler/stats /opt/muncler/statsd"

# Nur die Admin-Seite aktualisieren (das laufende Spiel wird nicht unterbrochen): --nur-admin
if [ "${1:-}" = "--nur-admin" ]; then
  rsync -az --exclude '.gdignore' "$ROOT/admin/" "$SERVER:/opt/muncler/www/admin/"
  rsync -az "$ROOT/fonts/Fredoka.ttf" "$SERVER:/opt/muncler/www/admin/Fredoka.ttf"
  rsync -az "$ROOT/server/Caddyfile" "$SERVER:/etc/caddy/Caddyfile"
  rsync -az "$ROOT/server/stats.py" "$SERVER:/opt/muncler/statsd/stats.py"
  rsync -az "$ROOT/server/muncler-stats.service" "$SERVER:/etc/systemd/system/muncler-stats.service"
  ssh "$SERVER" 'chown -R muncler:muncler /opt/muncler/statsd /opt/muncler/stats; systemctl daemon-reload; systemctl enable --quiet muncler-stats; systemctl restart muncler-stats
caddy validate --config /etc/caddy/Caddyfile >/dev/null 2>&1 && systemctl reload caddy; sleep 1
echo "Admin-Seite aktualisiert. Statistik: $(systemctl is-active muncler-stats)   Caddy: $(systemctl is-active caddy)"'
  exit 0
fi

rsync -az --delete \
  --exclude '.git/' --exclude '.godot/' --exclude 'build/' --exclude 'docs/' --exclude 'web/' \
  --exclude 'admin/' --exclude 'server/' --exclude '.deploy.env' --exclude '.claude/' --exclude '.DS_Store' \
  "$ROOT/" "$SERVER:/opt/muncler/game/"
rsync -az --exclude '.gdignore' "$ROOT/admin/" "$SERVER:/opt/muncler/www/admin/"
rsync -az "$ROOT/fonts/Fredoka.ttf" "$SERVER:/opt/muncler/www/admin/Fredoka.ttf"
rsync -az "$ROOT/server/muncler.service" "$SERVER:/etc/systemd/system/muncler.service"
rsync -az "$ROOT/server/Caddyfile" "$SERVER:/etc/caddy/Caddyfile"
rsync -az "$ROOT/server/stats.py" "$SERVER:/opt/muncler/statsd/stats.py"
rsync -az "$ROOT/server/muncler-stats.service" "$SERVER:/etc/systemd/system/muncler-stats.service"

ssh "$SERVER" 'set -e
mkdir -p /opt/muncler/stats /opt/muncler/www/admin
ln -sfn /opt/muncler/stats /opt/muncler/www/admin/data
chown -R muncler:muncler /opt/muncler
chmod 755 /opt/muncler /opt/muncler/www /opt/muncler/www/admin /opt/muncler/stats
cd /opt/muncler/game
sudo -u muncler /usr/local/bin/godot --headless --path /opt/muncler/game --import >/dev/null 2>&1 || true
systemctl daemon-reload
systemctl enable --quiet muncler muncler-stats
systemctl restart muncler muncler-stats
caddy validate --config /etc/caddy/Caddyfile >/dev/null 2>&1 && systemctl reload caddy
sleep 2
echo "Spielserver: $(systemctl is-active muncler)   Statistik: $(systemctl is-active muncler-stats)   Caddy: $(systemctl is-active caddy)"
journalctl -u muncler -n 5 --no-pager -o cat'
