#!/usr/bin/env bash
# Vendors the opngw React Native kit (@opngw/native-ui, MIT) from opngw-ui into src/ui/kit, the
# shadcn way: the files are copied as they are and never edited in this app. Rerun this script to
# take a newer kit; change the kit in opngw-ui, not here.
#
#   scripts/sync-native-ui.sh                    # from ../opngw-ui
#   OPNGW_UI_DIR=~/src/opngw-ui scripts/sync-native-ui.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
UI_DIR="${OPNGW_UI_DIR:-$ROOT/../opngw-ui}"
SRC="$UI_DIR/native/src"
DEST="$ROOT/src/ui/kit"

[[ -d $SRC ]] || { echo "kit not found: $SRC (set OPNGW_UI_DIR)" >&2; exit 1; }
[[ -f $UI_DIR/LICENSE ]] || { echo "license not found: $UI_DIR/LICENSE" >&2; exit 1; }

rm -rf "$DEST"
mkdir -p "$DEST"
cp -R "$SRC"/. "$DEST"/
cp "$UI_DIR/LICENSE" "$DEST/LICENSE"

version="$(sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' "$UI_DIR/native/package.json" | head -1)"
commit="$(git -C "$UI_DIR" rev-parse --short HEAD 2>/dev/null || echo unknown)"
if [[ -n "$(git -C "$UI_DIR" status --porcelain -- native 2>/dev/null)" ]]; then
  commit="$commit with uncommitted changes"
fi

cat >"$DEST/README.md" <<EOF
# Vendored kit: @opngw/native-ui

**Generated files. Do not edit anything in this directory.**

These files are copied from \`native/src\` of
[opngw-ui](https://github.com/benouarets-dev/opngw-ui) by \`scripts/sync-native-ui.sh\`
(kit version ${version:-unknown}, opngw-ui commit ${commit}). They are licensed under the MIT
license in \`LICENSE\`, unlike the rest of this app (AGPL-3.0-only).

To change a component, change it in opngw-ui and run \`scripts/sync-native-ui.sh\` again.
App-specific wrappers belong in \`src/ui\`, outside this directory.

Import the kit as \`@/ui/kit\`. ESLint skips this directory (the kit has its own gates in
opngw-ui); the type check covers it, including the kit's platform parity check.
EOF

echo "synced $(find "$DEST" -type f | wc -l | tr -d ' ') files into src/ui/kit"
