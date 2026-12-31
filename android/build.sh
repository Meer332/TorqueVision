#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [ -z "$SDK" ]; then echo 'Set ANDROID_HOME to your Android SDK'; exit 1; fi
PLATFORM="$SDK/platforms/android-34"
if [ ! -f "$PLATFORM/android.jar" ]; then
  PLATFORM="$(find "$SDK/platforms" -maxdepth 1 -type d | grep -E '/android-[0-9]+$' | sort -V | tail -1)"
fi
TOOLS="$(find "$SDK/build-tools" -maxdepth 1 -type d -name '[0-9]*' | sort -V | tail -1)"
JAR="$PLATFORM/android.jar"
OUT="$(pwd)/android/build"
mkdir -p "$OUT/assets/sounds" "$OUT/classes" "$OUT/dex" "$OUT/res/drawable-nodpi"
cp ./*.html ./*.js ./*.css favicon.png "$OUT/assets/"

cp favicon.png "$OUT/res/drawable-nodpi/torquevision.png"
# Offline app: don't request remote fonts from WebView.
sed -i '/fonts.googleapis.com/d; /fonts.gstatic.com/d' "$OUT/assets/"*.html
"$TOOLS/aapt2" compile --dir "$OUT/res" -o "$OUT/resources.zip"
"$TOOLS/aapt2" link -I "$JAR" --manifest android/AndroidManifest.xml -A "$OUT/assets" --min-sdk-version 23 --target-sdk-version 34 --version-code 6 --version-name 1.6.0 -o "$OUT/unsigned.apk" "$OUT/resources.zip"
javac -encoding UTF-8 -source 8 -target 8 -classpath "$JAR" -d "$OUT/classes" android/MainActivity.java android/EngineSynth.java android/NativeEngineAudio.java
"$TOOLS/d8" --lib "$JAR" --min-api 23 --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
(cd "$OUT/dex" && zip -q "$OUT/unsigned.apk" classes.dex)
"$TOOLS/zipalign" -f 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
KEYSTORE="${TORQUEVISION_KEYSTORE:-$OUT/debug.keystore}"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -keystore "$KEYSTORE" -storepass android -keypass android -alias androiddebugkey -dname 'CN=TorqueVision Debug' -keyalg RSA -keysize 2048 -validity 10000
fi
"$TOOLS/apksigner" sign --ks "$KEYSTORE" --ks-pass pass:android --key-pass pass:android --ks-key-alias androiddebugkey --out "$OUT/TorqueVision.apk" "$OUT/aligned.apk"
"$TOOLS/apksigner" verify --verbose "$OUT/TorqueVision.apk"
"$TOOLS/aapt2" dump badging "$OUT/TorqueVision.apk" | head -20
