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

# Bandes dessinées : toucher « Télécharger le PDF » doit déposer le fichier dans Téléchargements.
# Les boutons sont cherchés par leur texte dans l'arbre d'accessibilité de la WebView.
toucher() {
  local x1 y1 x2 y2
  for _ in 1 2 3 4 5 6; do
    adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
    read -r x1 y1 x2 y2 < <(adb exec-out cat /sdcard/ui.xml | tr '>' '\n' | grep -F "$1" | head -1 |
      sed -n 's/.*bounds="\[\([0-9]*\),\([0-9]*\)\]\[\([0-9]*\),\([0-9]*\)\]".*/\1 \2 \3 \4/p')
    if [ -n "${y2:-}" ] && [ "$y2" -gt "$y1" ] && [ "$y2" -lt $((H * 95 / 100)) ]; then
      adb shell input tap $(((x1 + x2) / 2)) $(((y1 + y2) / 2)); sleep 3; return 0
    fi
    adb shell input swipe $((W / 2)) $((H * 75 / 100)) $((W / 2)) $((H * 40 / 100)) 400; sleep 2
  done
  echo "ECHEC : « $1 » introuvable à l'écran"; adb exec-out screencap -p > "$OUT/erreur.png"; adb exec-out cat /sdcard/ui.xml > "$OUT/ui.xml"; return 1
}
if [ -d bd ]; then
  adb shell pm clear "$APP_ID" >/dev/null
  adb shell am start -W -n "$APP_ID/.MainActivity"
  sleep 15
  toucher "Mes bandes" || exit 1
  adb exec-out screencap -p > "$OUT/03-bandes-dessinees.png"
  toucher "Télécharger le PDF" || exit 1
  adb exec-out screencap -p > "$OUT/04-pdf.png"
  adb shell 'ls -l /sdcard/Download/' | tee "$OUT/telechargements.txt"
  grep -q "\.pdf" "$OUT/telechargements.txt" || { echo "ECHEC : aucun PDF dans Téléchargements"; adb logcat -d | tail -200 > "$OUT/logcat.txt"; exit 1; }
  echo "OK : PDF d'une bande dessinée enregistré dans Téléchargements"
fi
