# Clawd RPC sur Windows

L'outil et l'app viennent du même code que sur Mac. Cette page décrit ce qui change.

## Outil

`src/system.js` contient presque tout ce qui dépend du système.

| | Mac | Windows |
| --- | --- | --- |
| Démon | socket `~/.clawd-rp/daemon.sock` | canal nommé `\\.\pipe\clawd-rp-<dossier personnel>` |
| Un seul démon | inode de la socket | Windows refuse un second canal du même nom |
| Discord | `discord-ipc-0` à `9` dans le dossier temporaire | `\\.\pipe\discord-ipc-0` à `9` |
| Commande | lien dans `/opt/homebrew/bin`, ou `~/.local/bin` sans Homebrew | `clawd-rp.cmd` dans `%LOCALAPPDATA%\Microsoft\WindowsApps` |
| Session de Claude Code | processus parent, cherché derrière un shell avec `ps` | processus parent, car Claude Code lance le hook sans shell |

## App

| | Mac | Windows |
| --- | --- | --- |
| Page | WebKit | WebView2, déjà présent sur Windows 11 et presque tous les Windows 10 |
| Boutons de la fenêtre | à gauche, raccourcis avec Cmd | à droite, raccourcis avec Ctrl |
| Ouverture au démarrage | `SMAppService` | clé `Run` du registre, pour ce compte seulement |
| Icônes de l'activité | lues dans le cache de Discord | icônes de secours : Windows ne sait pas décompresser ce cache |
| Données de la page | gérées par macOS | `%LOCALAPPDATA%\Clawd RPC` |

## Vérifications

À chaque envoi sur GitHub, une machine Windows lance tous les tests et construit l'app. Il essaie aussi l'installation complète dans un dossier personnel temporaire. Le workflow garde `Clawd RPC Installer.exe`.

## Limites

- L'installeur et l'app ne sont pas signés : SmartScreen peut avertir au premier lancement.
- Claude Code lancé dans WSL n'est pas suivi : ses hooks tournent sous Linux.
- Sur un PC partagé, un programme d'un autre compte peut prendre le nom du canal quand le démon est arrêté. Il recevrait alors le dossier du projet, le modèle et le nom de l'outil utilisé, jamais les messages ni le contenu des outils.
