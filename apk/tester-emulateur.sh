#!/usr/bin/env bash
# Installe l'APK sur l'émulateur Android de GitHub Actions, lance le jeu, ouvre la
# mission 1 et capture l'écran. Résultats dans captures-apk/ (artefact du workflow).
set -uo pipefail
# shellcheck source=/dev/null
source apk/app.env
OUT=captures-apk
mkdir -p "$OUT"
adb install -r "$NOM.apk"
adb shell pm list packages | grep -q "$APP_ID" || { echo "ECHEC : APK non installée"; exit 1; }
adb logcat -c
adb shell am start -W -n "$APP_ID/.MainActivity"
sleep 25
adb exec-out screencap -p > "$OUT/01-lancement.png"
# Taille de l'écran pour viser le premier point de la carte (mission 1), en bas à gauche.
read -r W H < <(adb shell wm size | sed -n 's/.*: \([0-9]*\)x\([0-9]*\).*/\1 \2/p' | tail -1)
adb shell input tap $((W * 15 / 100)) $((H * 62 / 100))
sleep 4
adb exec-out screencap -p > "$OUT/02-apres-toucher.png"
adb shell dumpsys package "$APP_ID" | grep -E "versionName|permission" > "$OUT/paquet.txt"
adb logcat -d | grep -i -E "Capacitor|chromium|Console|AndroidRuntime|FATAL" | tail -200 > "$OUT/logcat.txt"
# Le processus doit être vivant (pas de plantage au démarrage).
adb shell pidof "$APP_ID" > "$OUT/pid.txt" || { echo "ECHEC : l'application s'est arrêtée"; cat "$OUT/logcat.txt"; exit 1; }
echo "OK : application lancée (pid $(cat "$OUT/pid.txt"))"

# Bandes dessinées : « Télécharger le PDF » doit déposer le fichier dans Téléchargements. L'essai se fait sur
# l'APK de débogage (même code, même jeu), seule à se laisser piloter.
echec() {
  echo "ECHEC : $1"
  adb exec-out screencap -p > "$OUT/erreur.png"
  adb logcat -d | grep -E "FATAL|AndroidRuntime|Capacitor|chromium" | tail -300 > "$OUT/logcat.txt"
  exit 1
}
if [ -d bd ]; then
  adb uninstall "$APP_ID" >/dev/null
  adb install build-android/android/app/build/outputs/apk/debug/app-debug.apk || echec "APK de débogage non installée"
  adb shell am start -W -n "$APP_ID/.MainActivity"
  sleep 10
  adb forward tcp:9222 "localabstract:webview_devtools_remote_$(adb shell pidof "$APP_ID" | tr -d '\r')"
  node apk/essai-pdf.mjs || echec "le bouton du PDF n'a pas pu être touché"
  adb exec-out screencap -p > "$OUT/03-pdf.png"
  adb shell 'ls -l /sdcard/Download/' | tee "$OUT/telechargements.txt"
  grep -q "\.pdf" "$OUT/telechargements.txt" || echec "aucun PDF dans Téléchargements"
  echo "OK : PDF d'une bande dessinée enregistré dans Téléchargements"
fi
