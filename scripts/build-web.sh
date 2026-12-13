#!/usr/bin/env bash
# Baut die Web-Version nach build/web (braucht die Godot-Exportvorlagen 4.8, siehe docs/DEPLOYMENT.md).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
GODOT="${GODOT:-godot}"
rm -rf "$ROOT/build/web"
mkdir -p "$ROOT/build/web"
"$GODOT" --headless --path "$ROOT" --export-release "Web" "$ROOT/build/web/index.html"
cp "$ROOT/web/.htaccess" "$ROOT/build/web/.htaccess"
[ -f "$ROOT/build/web/index.wasm" ] || { echo "Export fehlgeschlagen." >&2; exit 1; }
du -sh "$ROOT/build/web"
