#!/usr/bin/env bash
# Vor jedem Hochladen: alle Prüfungen (npm test) und die Probe im Browser mit dem, was gerade gebaut wurde.
# Die beiden deploy-Skripte rufen das selbst auf, nach dem Bauen. Geht etwas schief, wird nichts hochgeladen.
# Was schon grün war, läuft kein zweites Mal: Der Fingerabdruck aller Quellen steht dann in build/.geprueft.
# Im Notfall ohne Prüfung: OHNE_PRUEFUNG=1 ./scripts/deploy.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"
if [ "${OHNE_PRUEFUNG:-}" = 1 ]; then echo "Achtung: Es wird ohne Prüfung hochgeladen." >&2; exit 0; fi
STAND="$(find src server test raum scripts web admin package.json package-lock.json -type f -print0 | LC_ALL=C sort -z | xargs -0 shasum | shasum | cut -c1-40)"
if [ "$(cat build/.geprueft 2>/dev/null || true)" = "$STAND" ]; then echo "Schon geprüft, seither hat sich nichts geändert."; exit 0; fi
npm test
npm run -s bau > /dev/null   # die Probe prüft, was in build/ liegt: Ein alter Bau bekäme sonst den Stempel für die neuen Quellen
node test/browser/spielt.mjs
echo "$STAND" > build/.geprueft
