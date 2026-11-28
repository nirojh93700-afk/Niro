#!/bin/bash
# =============================================================================
# Niv Création — installe la sauvegarde automatique de Gestion sur ce Mac (28/11/2026).
# À lancer une seule fois dans l'app Terminal :
#   curl -fsSL https://nivcreation.fr/outils/sauvegarde-mac.sh | bash
# Ce que ça fait :
#   1. demande le mot de passe de Gestion (gérant) et le range dans le Trousseau du Mac (jamais en clair) ;
#   2. chaque soir à 20 h (ou au réveil du Mac s'il était éteint), télécharge la dernière sauvegarde du site
#      dans « Documents/Niv Création — sauvegardes » ; les 60 dernières sont gardées.
# Pour tout enlever : curl -fsSL https://nivcreation.fr/outils/sauvegarde-mac.sh | bash -s -- --desinstaller
# =============================================================================
set -e
SITE="https://nivcreation.fr"
SERVICE="Niv Création sauvegarde"
COMPTE="niv-creation"
APPDIR="$HOME/Library/Application Support/NivCreation"
SCRIPT="$APPDIR/sauvegarde.sh"
PLIST="$HOME/Library/LaunchAgents/fr.nivcreation.sauvegarde.plist"
DEST="$HOME/Documents/Niv Création — sauvegardes"

if [ "$1" = "--desinstaller" ]; then
  launchctl unload "$PLIST" 2>/dev/null || true
  rm -f "$PLIST" "$SCRIPT"
  security delete-generic-password -a "$COMPTE" -s "$SERVICE" >/dev/null 2>&1 || true
  echo "Sauvegarde automatique enlevée. Les fichiers déjà téléchargés restent dans : $DEST"
  exit 0
fi

echo ""
echo "Niv Création — sauvegarde automatique de Gestion sur ce Mac"
echo "-----------------------------------------------------------"
printf "Mot de passe de Gestion (rien ne s'affiche quand vous tapez) : "
read -rs MDP < /dev/tty
echo ""
CODE=$(curl -s -o /dev/null -w '%{http_code}' -H "X-Admin-Key: $MDP" "$SITE/api/admin/sauvegarde")
if [ "$CODE" != "200" ]; then
  echo "Le site refuse ce mot de passe (code $CODE). Rien n'a été installé."
  exit 1
fi
security add-generic-password -U -a "$COMPTE" -s "$SERVICE" -w "$MDP" >/dev/null
unset MDP

mkdir -p "$APPDIR" "$DEST" "$HOME/Library/LaunchAgents"
cat > "$SCRIPT" <<'SCRIPT_FIN'
#!/bin/bash
# Télécharge la dernière sauvegarde de Gestion (lancé chaque soir par le Mac).
SITE="https://nivcreation.fr"
DEST="$HOME/Documents/Niv Création — sauvegardes"
MDP=$(security find-generic-password -a "niv-creation" -s "Niv Création sauvegarde" -w 2>/dev/null)
[ -z "$MDP" ] && { echo "$(date) : mot de passe absent du Trousseau" >> "$DEST/journal.txt"; exit 1; }
mkdir -p "$DEST"
TMP="$DEST/.en-cours.json.gz"
CODE=$(curl -s -o "$TMP" -w '%{http_code}' -H "X-Admin-Key: $MDP" "$SITE/api/admin/sauvegarde?fichier=derniere")
if [ "$CODE" = "200" ] && [ -s "$TMP" ] && gzip -t "$TMP" 2>/dev/null; then
  NOM="niv-creation-sauvegarde-$(date +%Y-%m-%d).json.gz"
  mv -f "$TMP" "$DEST/$NOM"
  echo "$(date) : OK $NOM ($(du -h "$DEST/$NOM" | cut -f1))" >> "$DEST/journal.txt"
  ls -1t "$DEST"/niv-creation-sauvegarde-*.json.gz 2>/dev/null | tail -n +61 | while read -r f; do rm -f "$f"; done
else
  rm -f "$TMP"
  echo "$(date) : échec (code $CODE)" >> "$DEST/journal.txt"
  osascript -e 'display notification "La sauvegarde de Gestion n’a pas pu être téléchargée ce soir." with title "Niv Création"' 2>/dev/null || true
fi
SCRIPT_FIN
chmod +x "$SCRIPT"

cat > "$PLIST" <<PLIST_FIN
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>fr.nivcreation.sauvegarde</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$SCRIPT</string></array>
  <key>StartCalendarInterval</key><dict><key>Hour</key><integer>20</integer><key>Minute</key><integer>0</integer></dict>
  <key>RunAtLoad</key><true/>
</dict>
</plist>
PLIST_FIN
launchctl unload "$PLIST" 2>/dev/null || true
launchctl load "$PLIST"

sleep 3
echo ""
echo "C'est installé."
echo "Chaque soir à 20 h, la sauvegarde de Gestion arrive dans : $DEST"
echo "Une première copie vient d'être téléchargée si une sauvegarde existe déjà sur le site."
echo "Pour enlever : curl -fsSL $SITE/outils/sauvegarde-mac.sh | bash -s -- --desinstaller"
