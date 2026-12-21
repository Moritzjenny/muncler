#!/usr/bin/env bash
# Lädt build/web per SSH (rsync) auf den Webserver.
# Zugangsdaten (keine Passwörter) stehen in .deploy.env (nicht im Repo), z. B.:
#   DEPLOY_HOST=server.example.ch
#   DEPLOY_USER=konto
#   DEPLOY_PATH=/home/konto/www/muncler.ch
#   DEPLOY_KEY=~/.ssh/mein_deploy_schluessel
# Liegt .deploy.known_hosts im Projekt (nicht im Repo), gilt nur der darin gemerkte Schlüssel des Webservers.
# Anlegen: ssh-keyscan -t ed25519 server.example.ch > .deploy.known_hosts (und den Fingerabdruck beim Hoster vergleichen)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$ROOT/.deploy.env" ] && source "$ROOT/.deploy.env"
: "${DEPLOY_HOST:?DEPLOY_HOST fehlt (.deploy.env)}"
: "${DEPLOY_USER:?DEPLOY_USER fehlt (.deploy.env)}"
: "${DEPLOY_PATH:?DEPLOY_PATH fehlt (.deploy.env)}"
SRC="$ROOT/build/web/"
(cd "$ROOT" && node scripts/bau.mjs)
# Nichts geht hoch, was die Prüfungen oder die Probe im Browser nicht besteht
"$ROOT/scripts/pruefen.sh"
# Läuft der Spielserver schon mit derselben Version? Sonst könnte niemand mehr zusammen spielen.
SOLL="$(sed -nE 's/^export const VERSION = ([0-9.]+);.*/\1/p' "$ROOT/src/gemeinsam/daten.js")"; IST="$(curl -s --max-time 8 https://play.muncler.ch/kueche/gesund | tr -dc '0-9.' || true)"
[ "$SOLL" = "$IST" ] || { echo "Der Spielserver läuft mit Version ${IST:-?}, hier ist es $SOLL. Zuerst ./scripts/deploy-server.sh ausführen." >&2; exit 1; }
[ -f "$ROOT/.deploy.known_hosts" ] && DEPLOY_SSH_OPTS="-o UserKnownHostsFile=$ROOT/.deploy.known_hosts ${DEPLOY_SSH_OPTS:-}"
SSH="ssh -o IdentitiesOnly=yes ${DEPLOY_KEY:+-i ${DEPLOY_KEY/#\~/$HOME}} ${DEPLOY_SSH_OPTS:-}"
ZIEL="$DEPLOY_USER@$DEPLOY_HOST:${DEPLOY_PATH%/}/"
# Erst die neuen Dateien, ganz am Schluss die Startseite: So zeigt sie nie auf etwas, das noch nicht da ist.
rsync -az --exclude index.html -e "$SSH" "$SRC" "$ZIEL"
rsync -az -e "$SSH" "$SRC/index.html" "$ZIEL"
# Aufräumen, was nicht mehr gebraucht wird. Wer gerade die alte Seite lädt, hat einen Moment Zeit.
rsync -az --delete --exclude '.well-known/' -e "$SSH" "$SRC" "$ZIEL"
echo "Webseite hochgeladen."
