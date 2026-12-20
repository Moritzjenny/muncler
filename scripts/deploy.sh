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
[ -f "$SRC/index.html" ] || { echo "Zuerst scripts/build-web.sh ausführen." >&2; exit 1; }
[ -f "$ROOT/.deploy.known_hosts" ] && DEPLOY_SSH_OPTS="-o UserKnownHostsFile=$ROOT/.deploy.known_hosts ${DEPLOY_SSH_OPTS:-}"
SSH="ssh -o IdentitiesOnly=yes ${DEPLOY_KEY:+-i ${DEPLOY_KEY/#\~/$HOME}} ${DEPLOY_SSH_OPTS:-}"
rsync -az --delete --exclude '.well-known/' -e "$SSH" "$SRC" "$DEPLOY_USER@$DEPLOY_HOST:${DEPLOY_PATH%/}/"
echo "Hochgeladen nach $DEPLOY_HOST:$DEPLOY_PATH"
