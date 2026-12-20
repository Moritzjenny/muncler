#!/usr/bin/env bash
# Lädt den Spielserver hoch und startet ihn neu. Wer gerade spielt, wird kurz getrennt und verbindet sich von selbst
# wieder (die Küche fängt dann aber neu an). Adresse des Servers: SERVER_SSH in .deploy.env (nicht im Repo).
#   scripts/deploy-server.sh              alles
#   scripts/deploy-server.sh --nur-admin  nur Admin-Seite und Statistik, das Spiel läuft weiter
# Einmalige Einrichtung des Servers: siehe docs/DEPLOYMENT.md.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$ROOT/.deploy.env" ] && source "$ROOT/.deploy.env"
SERVER="${SERVER_SSH:-root@play.muncler.ch}"
NUR_ADMIN=0; [ "${1:-}" = "--nur-admin" ] && NUR_ADMIN=1
# Immer frisch bauen: Ein alter Bau mit alter VERSION sperrt sonst alle aus, die zusammen spielen wollen.
[ $NUR_ADMIN = 1 ] || (cd "$ROOT" && node scripts/bau.mjs >/dev/null)

ssh "$SERVER" "mkdir -p /opt/muncler/cuisine /opt/muncler/www/admin /opt/muncler/stats /opt/muncler/statsd"
rsync -az "$ROOT/admin/index.html" "$ROOT/web/bitter.woff2" "$SERVER:/opt/muncler/www/admin/"
rsync -az "$ROOT/server/stats.py" "$SERVER:/opt/muncler/statsd/"
rsync -az "$ROOT/server/Caddyfile" "$SERVER:/etc/caddy/Caddyfile"
rsync -az "$ROOT/server/muncler-stats.service" "$ROOT/server/muncler-cuisine.service" "$SERVER:/etc/systemd/system/"
[ $NUR_ADMIN = 1 ] || rsync -az "$ROOT/build/server/muncler-server.mjs" "$SERVER:/opt/muncler/cuisine/"

ssh "$SERVER" "NUR_ADMIN=$NUR_ADMIN bash -s" <<'REMOTE'
set -e
command -v node >/dev/null || { echo "Node.js fehlt auf dem Server: apt install nodejs" >&2; exit 1; }
ln -sfn /opt/muncler/stats /opt/muncler/www/admin/data
chown -R muncler:muncler /opt/muncler/cuisine /opt/muncler/statsd /opt/muncler/stats /opt/muncler/www
chmod 755 /opt/muncler /opt/muncler/www /opt/muncler/www/admin /opt/muncler/stats
chown root:root /etc/caddy/Caddyfile /etc/systemd/system/muncler-stats.service /etc/systemd/system/muncler-cuisine.service
chmod 644 /etc/caddy/Caddyfile /etc/systemd/system/muncler-stats.service /etc/systemd/system/muncler-cuisine.service
systemctl daemon-reload
# Das frühere Spiel (Dorf und Vermittler) anhalten. Seine Dateien und Spielstände bleiben liegen.
for u in $(systemctl list-units --all --plain --no-legend 'muncler@*' 'muncler-match*' | awk '{print $1}'); do systemctl disable --now --quiet "$u" && echo "Altes Spiel angehalten: $u"; done
systemctl enable --quiet muncler-stats muncler-cuisine
systemctl restart muncler-stats
[ "$NUR_ADMIN" = 1 ] || systemctl restart muncler-cuisine
caddy validate --config /etc/caddy/Caddyfile >/dev/null 2>&1 && systemctl reload caddy || { echo "Caddy-Einstellung ungültig" >&2; exit 1; }
sleep 2
echo "Spielserver: $(systemctl is-active muncler-cuisine) ($(curl -s localhost:9110/kueche/gesund || echo keine Antwort))   Statistik: $(systemctl is-active muncler-stats)   Caddy: $(systemctl is-active caddy)"
free -m | awk 'NR==2 {print "Arbeitsspeicher: " $3 " MB belegt, " $7 " MB frei"}'
REMOTE
