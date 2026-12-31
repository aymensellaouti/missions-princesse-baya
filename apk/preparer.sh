#!/usr/bin/env bash
# Prépare le projet Android (Capacitor) qui embarque le jeu. Lancé par GitHub Actions
# (.github/workflows/apk.yml du dépôt public), depuis la racine du dépôt.
# Le jeu est copié DANS l'APK : il fonctionne entièrement hors ligne.
# Identifiant, nom et couleurs du jeu : apk/app.env (écrit par outils/publier.sh).
set -euo pipefail
# shellcheck source=/dev/null
source apk/app.env
VERSION_CODE="${VERSION_CODE:-1}"
B=build-android
rm -rf "$B"; mkdir -p "$B/www/icones" "$B/assets"
# fichiers.txt : la liste écrite à l'assemblage (outils/assembler.sh).
while IFS= read -r f; do mkdir -p "$B/www/$(dirname "$f")"; cp "$f" "$B/www/$f"; done < fichiers.txt
# Version affichée dans la zone parent : celle du site, plus le numéro de l'application.
{ cat version.js; echo "window.VERSION_JEU.apk = '1.0.$VERSION_CODE';"; } > "$B/www/version.js"
if [ -d lecons ]; then cp -r lecons "$B/www/"; fi # avec la licence du lecteur
cp -r polices "$B/www/"
if [ -d lecture ]; then cp -r lecture "$B/www/"; fi # reconnaissance de la lecture, avec sa licence
# Pas de service worker dans l'APK : les fichiers sont déjà sur l'appareil, et un cache
# en plus retarderait d'un lancement les mises à jour de l'APK.
cp icones/icone-1024.png "$B/assets/icon-only.png"
cd "$B"
npm init -y >/dev/null
npm i --no-audit --no-fund @capacitor/core@9.2.0 @capacitor/cli@9.2.0 @capacitor/android@9.2.0 @capacitor/assets@4.0.0
cat > capacitor.config.json <<EOF
{
  "appId": "$APP_ID",
  "appName": "$APP_NOM",
  "webDir": "www",
  "android": { "allowMixedContent": false, "webContentsDebuggingEnabled": false }
}
EOF
npx cap add android
npx @capacitor/assets generate --android --iconBackgroundColor "$COULEUR" --iconBackgroundColorDark "$COULEUR" --splashBackgroundColor "$FOND" --splashBackgroundColorDark "$FOND"

# Enregistrement des PDF des bandes dessinées dans Téléchargements (apk/MainActivity.java).
A=android/app/src/main/java/${APP_ID//.//}/MainActivity.java
test -f "$A"
sed "s/^package APP_ID;/package $APP_ID;/" ../apk/MainActivity.java > "$A"

M=android/app/src/main/AndroidManifest.xml
# Permissions : uniquement le micro (lecture de la consigne à voix haute). Pas d'Internet :
# le jeu ne charge rien du réseau.
sed -i '/android.permission.INTERNET/d' "$M"
sed -i 's#</manifest>#    <uses-permission android:name="android.permission.RECORD_AUDIO" />\n    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />\n</manifest>#' "$M"
grep -q RECORD_AUDIO "$M"

G=android/app/build.gradle
sed -i "s/versionCode [0-9]*/versionCode $VERSION_CODE/; s/versionName \"[^\"]*\"/versionName \"1.0.$VERSION_CODE\"/" "$G"
grep -q "versionCode $VERSION_CODE" "$G"
# Signature avec la clé d'Aymen (fichier et mot de passe fournis par les secrets GitHub).
cat >> "$G" <<'EOF'

android {
    signingConfigs {
        release {
            storeFile file('release.p12')
            storePassword System.getenv('KS_PASS')
            keyAlias System.getenv('KS_ALIAS')
            keyPassword System.getenv('KS_PASS')
            storeType 'pkcs12'
        }
    }
    buildTypes {
        release { signingConfig signingConfigs.release }
    }
}
EOF
npx cap sync android
echo "Projet Android prêt : $APP_ID, version 1.0.$VERSION_CODE"
