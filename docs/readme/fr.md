<div align="center">

<a href="../../README.md"><img src="../languages/en.svg" width="10.45%" alt="English"></a><a href="de.md"><img src="../languages/de.svg" width="10.99%" alt="Deutsch"></a><a href="es.md"><img src="../languages/es.svg" width="10.81%" alt="Español"></a><a href="it.md"><img src="../languages/it.svg" width="10.54%" alt="Italiano"></a><a href="pt.md"><img src="../languages/pt.svg" width="12.49%" alt="Português"></a><a href="ru.md"><img src="../languages/ru.svg" width="11.16%" alt="Русский"></a><a href="nl.md"><img src="../languages/nl.svg" width="13.38%" alt="Nederlands"></a><a href="pl.md"><img src="../languages/pl.svg" width="9.48%" alt="Polski"></a><a href="ja.md"><img src="../languages/ja.svg" width="9.66%" alt="日本語"></a>

<br>

<img src="../icon.svg" width="96" alt="Icône Clawd RPC">

# Clawd RPC

**L'activité de Claude Code sur Discord pour macOS, Windows et Linux**

Affiche le projet, l'action en cours, le modèle et le temps écoulé, et suit chaque session en direct. Sans serveur, sans token Discord : tout se passe sur l'ordinateur.

![Version](https://img.shields.io/badge/version-1.13.1-D97757)
![macOS 14+](https://img.shields.io/badge/macOS-14%2B-000000?logo=apple&logoColor=white)
![Windows 10+](https://img.shields.io/badge/Windows-10%2B-0078D4)
![Linux](https://img.shields.io/badge/Linux-beta-FCC624?logo=linux&logoColor=black)
![Rust](https://img.shields.io/badge/Rust-2024-B7410E?logo=rust&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)
[![Licence](https://img.shields.io/badge/licence-PolyForm%20NC-lightgrey)](../../LICENSE.md)

<br>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/mac-fr.svg" height="46" alt="Installer sur Mac"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/windows-fr.svg" height="46" alt="Installer sur Windows"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/linux-fr.svg" height="46" alt="Installer sur Linux"></a>
<br><br>

<img src="../screenshots/fr.webp" width="100%" alt="La fenêtre de Clawd RPC : aperçu de la carte Discord et réglages à gauche, bibliothèque de GIF de Clawd à droite">

</div>

---

## Fonctionnalités

<table>
<tr><td width="56" align="center"><img src="../icons/library.svg" width="32" alt=""></td><td><b>65 GIF de Clawd</b><br>Peinture rupestre, écusson brodé, laine tricotée, feu de camp… Une recherche retrouve un GIF par son nom.</td></tr>
<tr><td width="56" align="center"><img src="../icons/card.svg" width="32" alt=""></td><td><b>Carte au choix</b><br>Projet, action en cours, modèle et temps écoulé s'affichent ou se cachent un par un, avec un aperçu fidèle avant l'envoi.</td></tr>
<tr><td width="56" align="center"><img src="../icons/sessions.svg" width="32" alt=""></td><td><b>Session au choix</b><br>La carte suit la session la plus récente, ou celle choisie dans l'app. Elle peut aussi afficher le nombre de sessions ouvertes.</td></tr>
<tr><td width="56" align="center"><img src="../icons/activity.svg" width="32" alt=""></td><td><b>Type d'activité</b><br>Joue, Écoute ou Regarde, avec les mêmes icônes que Discord sur Mac.</td></tr>
<tr><td width="56" align="center"><img src="../icons/link.svg" width="32" alt=""></td><td><b>Boutons</b><br>Jusqu'à deux boutons avec un texte et un lien. Discord ne les montre qu'aux autres, jamais à la personne qui les met.</td></tr>
<tr><td width="56" align="center"><img src="../icons/random.svg" width="32" alt=""></td><td><b>GIF au hasard</b><br>Le GIF change à chaque session de Claude Code, ou toutes les 5, 15 ou 30 minutes, parmi toute la bibliothèque ou une playlist.</td></tr>
<tr><td width="56" align="center"><img src="../icons/pause.svg" width="32" alt=""></td><td><b>Pause auto</b><br>La carte disparaît après 5, 15 ou 30 minutes sans activité et revient à la prochaine action.</td></tr>
<tr><td width="56" align="center"><img src="../icons/hidden.svg" width="32" alt=""></td><td><b>Projets masqués</b><br>Le nom d'un projet peut être remplacé par « Projet privé », sous-dossiers compris.</td></tr>
<tr><td width="56" align="center"><img src="../icons/compact.svg" width="32" alt=""></td><td><b>App réduite</b><br>Une petite fenêtre d'une colonne, avec les GIF en bande. L'app peut aussi s'ouvrir au démarrage.</td></tr>
<tr><td width="56" align="center"><img src="../icons/globe.svg" width="32" alt=""></td><td><b>Dix langues</b><br>Français, anglais, allemand, espagnol, italien, portugais, russe, néerlandais, polonais et japonais.</td></tr>
</table>

## Confidentialité

<img src="../icons/lock.svg" width="32" alt="" align="left">

Aucun serveur, aucune publicité et aucune télémétrie. Les messages, le contenu des outils et les réponses de Claude ne sont jamais transmis, enregistrés ni affichés. Le seul appel réseau charge les GIF depuis zoltex.dev ; la carte passe par l'app Discord ouverte sur l'ordinateur. Les réglages restent dans `~/.clawd-rp`.

## Installation

Il faut Discord et Claude Code. L'installeur apporte tout le reste, sans droits d'administrateur : l'app, l'outil, sa propre copie de Node.js et, sur Windows, WebView2 s'il manque.

**macOS** (puce Apple) : télécharger [Clawd-RPC-Installer-Mac.zip](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Mac.zip), le dézipper, ouvrir `Clawd RPC Installer` et cliquer sur Installer. L'app va dans Applications.

**Windows** : télécharger [Clawd-RPC-Installer-Windows.exe](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Windows.exe), l'ouvrir et cliquer sur Installer. L'app se retrouve dans le menu Démarrer.

**Linux** (bêta, Intel ou AMD 64 bits) : télécharger [Clawd-RPC-Installer-Linux.tar.gz](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Linux.tar.gz), le décompresser, lancer `./install.sh` dans un terminal ouvert dans ce dossier et cliquer sur Installer. Il faut WebKitGTK 4.1 : s'il manque, le script donne la commande qui l'ajoute. L'app se retrouve dans le menu des applications.

L'installeur n'est pas signé. Si Windows avertit, cliquer sur « Informations complémentaires », puis « Exécuter quand même ». Si macOS le bloque, l'autoriser dans Réglages Système, « Confidentialité et sécurité ».

L'installation ajoute ses hooks à `~/.claude/settings.json` après en avoir fait une copie, et crée la commande `clawd-rp`. Une nouvelle version s'installe par-dessus la précédente, sans perte des réglages. L'app ne se met jamais à jour automatiquement.

Si la carte n'apparaît pas, activer le partage de l'activité dans les paramètres de Discord, puis regarder `clawd-rp status`.

## Commandes

| Commande | Effet |
| --- | --- |
| `clawd-rp gif` | ouvre la bibliothèque dans le navigateur |
| `clawd-rp gif <id>` | choisit un GIF |
| `clawd-rp hide [dossier]` | masque le nom d'un projet |
| `clawd-rp show [dossier]` | affiche de nouveau ce nom |
| `clawd-rp status` | montre l'état de Discord, des sessions et de la carte |
| `clawd-rp stop` | efface la carte jusqu'à la prochaine action de Claude Code |
| `clawd-rp uninstall` | retire l'outil et ses hooks, garde les réglages |

Pour tout enlever, cliquer sur « Désinstaller » dans les réglages de l'app. L'app, la commande, les hooks et la copie de Node.js sont retirés ; les réglages restent dans `~/.clawd-rp`. `clawd-rp uninstall` fait la même chose depuis un terminal, sauf pour l'app.

## Compilation

Prérequis : macOS 14, Windows 10 ou un Linux récent avec `libwebkit2gtk-4.1-dev`, Node.js 22 et Rust.

```sh
app/build-installer.sh        # macOS
app/build-installer-linux.sh  # Linux
```

```powershell
powershell -ExecutionPolicy Bypass -File app\build-installer.ps1
```

Le résultat est dans `app/target`. `app/build.sh` et `app/build.ps1` construisent l'app seule ; l'outil s'installe alors avec `node bin/clawd-rp.js install --app-id <id>`.

```sh
node --test
cargo test --manifest-path app/Cargo.toml
```

Les tests utilisent un faux Discord et un dossier personnel temporaire : ils ne touchent ni à Discord ni aux réglages. `src` et `bin` contiennent l'outil, `app` contient l'app, et `shared` contient les GIF, les textes et la police utilisés par les deux. GitHub Actions rejoue les tests sur Windows et Linux et y construit l'app ; [les différences entre les trois systèmes](../systems.md) sont décrites à part (en anglais).

## Stack technique

Rust, tao, wry, Node.js sans dépendance, hooks de Claude Code, Discord IPC.

## Licences

Code source sous [PolyForm Noncommercial 1.0.0](../../LICENSE.md) : utilisation, modification et redistribution libres, à l'exclusion de tout usage commercial. Copyright Zoltex.

Polices [SN Pro, Hanken Grotesk et Overpass Mono](../../licenses/fonts.txt) sous SIL Open Font License 1.1. Icônes de secours [Material Design](../../licenses/material-icons.txt) sous licence Apache 2.0. L'app et l'installeur contiennent des [bibliothèques Rust](../../licenses/rust.txt), chacune sous sa propre licence. Les icônes de Discord ne sont pas dans ce dépôt : l'app les lit dans le cache de Discord sur Mac, et montre les icônes de secours sur Windows et Linux.

Clawd et Claude appartiennent à Anthropic. Les GIF et l'icône sont des créations de fan non officielles, que la licence du code ne couvre pas. L'idée de six GIF vient de [Claude-Mascot-Style-Gallery](https://github.com/henrik-thevibe/Claude-Mascot-Style-Gallery). Discord est une marque de Discord Inc. Ce projet n'a aucun lien avec Anthropic ni Discord.
