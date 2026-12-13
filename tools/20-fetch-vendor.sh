#!/usr/bin/env bash
# Fetches the third-party web dependencies into assets/www/vendor.
# Run once before build.sh (the built APK ships these files inside assets/).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VENDOR="$ROOT/assets/www/vendor"
TMP="$(mktemp -d)"
THREE_VER="0.170.0"
SCULTA_VER="0.4.6"

mkdir -p "$VENDOR/addons/controls" "$VENDOR/addons/loaders" "$VENDOR/addons/utils" "$VENDOR/addons/environments" "$VENDOR/sculta"

echo "three@$THREE_VER"
curl -sSL "https://registry.npmjs.org/three/-/three-$THREE_VER.tgz" -o "$TMP/three.tgz"
tar xzf "$TMP/three.tgz" -C "$TMP"
cp "$TMP/package/build/three.module.js" "$VENDOR/three.module.js"
cp "$TMP/package/examples/jsm/controls/OrbitControls.js" "$VENDOR/addons/controls/"
cp "$TMP/package/examples/jsm/loaders/GLTFLoader.js" "$VENDOR/addons/loaders/"
cp "$TMP/package/examples/jsm/loaders/OBJLoader.js" "$VENDOR/addons/loaders/"
cp "$TMP/package/examples/jsm/loaders/STLLoader.js" "$VENDOR/addons/loaders/"
cp "$TMP/package/examples/jsm/utils/BufferGeometryUtils.js" "$VENDOR/addons/utils/"
cp "$TMP/package/examples/jsm/environments/RoomEnvironment.js" "$VENDOR/addons/environments/"
cp "$TMP/package/LICENSE" "$VENDOR/LICENSE-three.txt"

echo "sculta-3d@$SCULTA_VER"
curl -sSL "https://registry.npmjs.org/sculta-3d/-/sculta-3d-$SCULTA_VER.tgz" -o "$TMP/sculta.tgz"
tar xzf "$TMP/sculta.tgz" -C "$TMP"
cp "$TMP/package/lib/edge.mjs" "$VENDOR/sculta/edge.mjs"
cp "$TMP/package/wasm/sculta.wasm" "$VENDOR/sculta/sculta.wasm"
cp "$TMP/package/LICENSE" "$VENDOR/sculta/LICENSE-GPL-3.0.txt"
cp "$TMP/package/SKILL.md" "$VENDOR/sculta/SCULTA-SKILL.md"

rm -rf "$TMP"
du -sh "$VENDOR"
