#!/usr/bin/env bash
# Builds the Sculta Studio APK with the Android command line tools (no Gradle).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
SDK="${ANDROID_SDK:-$HOME/sdk}"
BT="$SDK/android-14"
PLATFORM="$SDK/android-35/android.jar"
OUT="$ROOT/build"
APK_NAME="${1:-Sculta-Studio-v1.0.apk}"

# a full JDK is needed for javac/keytool (this box ships only a JRE)
JDK_BIN="$(ls -d "$HOME"/jdk/jdk-*/bin 2>/dev/null | head -1)"
if [ -n "$JDK_BIN" ]; then export PATH="$JDK_BIN:$PATH"; export JAVA_HOME="$(dirname "$JDK_BIN")"; fi

if [ ! -x "$BT/aapt2" ]; then echo "Android build-tools missing in $BT"; exit 1; fi
if [ ! -f "$PLATFORM" ]; then echo "android.jar missing at $PLATFORM"; exit 1; fi

rm -rf "$OUT"
mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/dex" "$ROOT/keys"

echo "[1/6] aapt2 compile"
"$BT/aapt2" compile --dir "$ROOT/android/res" -o "$OUT/res.zip"

echo "[2/6] aapt2 link"
"$BT/aapt2" link -o "$OUT/base.apk" -I "$PLATFORM" \
  --manifest "$ROOT/android/AndroidManifest.xml" \
  -R "$OUT/res.zip" --java "$OUT/gen" \
  --min-sdk-version 24 --target-sdk-version 35 \
  -A "$ROOT/assets" --auto-add-overlay

echo "[3/6] javac"
javac -nowarn -source 8 -target 8 -bootclasspath "$PLATFORM:$BT/core-lambda-stubs.jar" -d "$OUT/classes" \
  "$OUT/gen/com/raj/scultastudio/R.java" $(find "$ROOT/android/java" -name '*.java')

echo "[4/6] d8"
"$BT/d8" --lib "$PLATFORM" --min-api 24 --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')

echo "[5/6] package + align"
python3 - "$OUT" <<'PY'
import sys, zipfile, shutil, os
out = sys.argv[1]
shutil.copy(os.path.join(out, 'base.apk'), os.path.join(out, 'app-unsigned.apk'))
with zipfile.ZipFile(os.path.join(out, 'app-unsigned.apk'), 'a', zipfile.ZIP_DEFLATED) as z:
    z.write(os.path.join(out, 'dex', 'classes.dex'), 'classes.dex')
PY
"$BT/zipalign" -f -p 4 "$OUT/app-unsigned.apk" "$OUT/app-aligned.apk"

echo "[6/6] sign"
KEYSTORE="$ROOT/keys/sculta.keystore"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -keystore "$KEYSTORE" -alias sculta -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass sculta123 -keypass sculta123 \
    -dname "CN=Sculta Studio, OU=Mobile, O=Raj, L=UP, C=IN" >/dev/null 2>&1
fi
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass pass:sculta123 --key-pass pass:sculta123 \
  --out "$ROOT/$APK_NAME" "$OUT/app-aligned.apk"
"$BT/apksigner" verify --print-certs "$ROOT/$APK_NAME" | head -4

echo
ls -lh "$ROOT/$APK_NAME"
"$BT/aapt2" dump badging "$ROOT/$APK_NAME" | head -6
