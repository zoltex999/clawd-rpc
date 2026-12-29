<div align="center">

<a href="../../README.md"><img src="../languages/en.svg" width="10.44%" alt="English"></a><a href="fr.md"><img src="../languages/fr.svg" width="11.06%" alt="Français"></a><a href="es.md"><img src="../languages/es.svg" width="10.8%" alt="Español"></a><a href="it.md"><img src="../languages/it.svg" width="10.53%" alt="Italiano"></a><a href="pt.md"><img src="../languages/pt.svg" width="12.48%" alt="Português"></a><a href="ru.md"><img src="../languages/ru.svg" width="11.15%" alt="Русский"></a><a href="nl.md"><img src="../languages/nl.svg" width="13.37%" alt="Nederlands"></a><a href="pl.md"><img src="../languages/pl.svg" width="9.47%" alt="Polski"></a><a href="ja.md"><img src="../languages/ja.svg" width="9.65%" alt="日本語"></a>

<br>

<img src="../icon.svg" width="96" alt="Symbol von Clawd RPC">

# Clawd RPC

**Die Aktivität von Claude Code auf Discord für macOS, Windows und Linux**

Zeigt das Projekt, die aktuelle Aktion, das Modell und die verstrichene Zeit und verfolgt jede Sitzung live. Kein Server, kein Discord-Token: Alles läuft auf dem Computer.

![Version](https://img.shields.io/badge/version-1.13.1-D97757)
![macOS 14+](https://img.shields.io/badge/macOS-14%2B-000000?logo=apple&logoColor=white)
![Windows 10+](https://img.shields.io/badge/Windows-10%2B-0078D4)
![Linux](https://img.shields.io/badge/Linux-beta-FCC624?logo=linux&logoColor=black)
![Rust](https://img.shields.io/badge/Rust-2024-B7410E?logo=rust&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)
[![License](https://img.shields.io/badge/license-PolyForm%20NC-lightgrey)](../../LICENSE.md)

<br>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/mac-de.svg" height="46" alt="Installieren auf Mac"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/windows-de.svg" height="46" alt="Installieren auf Windows"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/linux-de.svg" height="46" alt="Installieren auf Linux"></a>
<br><br>

<img src="../screenshots/de.webp" width="100%" alt="Das Fenster von Clawd RPC: links die Vorschau der Discord-Karte und die Einstellungen, rechts die Galerie mit Clawd-GIFs">

</div>

---

## Funktionen

<table>
<tr><td width="56" align="center"><img src="../icons/library.svg" width="32" alt=""></td><td><b>65 Clawd-GIFs</b><br>Höhlenmalerei, gestickter Aufnäher, Strickwolle, Lagerfeuer … Die Suche findet ein GIF über seinen Namen.</td></tr>
<tr><td width="56" align="center"><img src="../icons/card.svg" width="32" alt=""></td><td><b>Karte nach Wahl</b><br>Projekt, aktuelle Aktion, Modell und verstrichene Zeit lassen sich einzeln ein- und ausblenden, mit einer originalgetreuen Vorschau vor dem Senden.</td></tr>
<tr><td width="56" align="center"><img src="../icons/sessions.svg" width="32" alt=""></td><td><b>Sitzung nach Wahl</b><br>Die Karte folgt der neuesten Sitzung oder der in der App gewählten. Sie kann auch die Anzahl offener Sitzungen zeigen.</td></tr>
<tr><td width="56" align="center"><img src="../icons/activity.svg" width="32" alt=""></td><td><b>Aktivitätstyp</b><br>Spielt, Hört oder Schaut, mit denselben Symbolen wie Discord auf dem Mac.</td></tr>
<tr><td width="56" align="center"><img src="../icons/link.svg" width="32" alt=""></td><td><b>Buttons</b><br>Bis zu zwei Buttons mit Text und Link. Discord zeigt sie nur anderen, nie der Person, die sie einrichtet.</td></tr>
<tr><td width="56" align="center"><img src="../icons/random.svg" width="32" alt=""></td><td><b>Zufälliges GIF</b><br>Das GIF wechselt mit jeder Sitzung von Claude Code oder alle 5, 15 oder 30 Minuten, aus der ganzen Galerie oder einer Playlist.</td></tr>
<tr><td width="56" align="center"><img src="../icons/pause.svg" width="32" alt=""></td><td><b>Auto-Pause</b><br>Die Karte verschwindet nach 5, 15 oder 30 Minuten ohne Aktivität und kommt mit der nächsten Aktion zurück.</td></tr>
<tr><td width="56" align="center"><img src="../icons/hidden.svg" width="32" alt=""></td><td><b>Verborgene Projekte</b><br>Der Name eines Projekts kann durch „Privates Projekt“ ersetzt werden, einschließlich Unterordnern.</td></tr>
<tr><td width="56" align="center"><img src="../icons/compact.svg" width="32" alt=""></td><td><b>Kompakte App</b><br>Ein kleines, einspaltiges Fenster mit den GIFs in einer Leiste. Die App kann auch beim Systemstart geöffnet werden.</td></tr>
<tr><td width="56" align="center"><img src="../icons/globe.svg" width="32" alt=""></td><td><b>Zehn Sprachen</b><br>Englisch, Französisch, Deutsch, Spanisch, Italienisch, Portugiesisch, Russisch, Niederländisch, Polnisch und Japanisch.</td></tr>
</table>

## Datenschutz

<img src="../icons/lock.svg" width="32" alt="" align="left">

Kein Server, keine Werbung und keine Telemetrie. Nachrichten, Inhalte von Tools und Antworten von Claude werden nie übertragen, gespeichert oder angezeigt. Die einzige Netzwerkanfrage lädt die GIFs von zoltex.dev; die Karte läuft über die auf dem Computer geöffnete Discord-App. Die Einstellungen bleiben in `~/.clawd-rp`.

## Installation

Discord und Claude Code werden benötigt. Alles andere bringt der Installer mit, ohne Administratorrechte: die App, das Tool, eine eigene Kopie von Node.js und unter Windows WebView2, falls es fehlt.

**macOS** (Apple-Chip): [Clawd-RPC-Installer-Mac.zip](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Mac.zip) herunterladen, entpacken, `Clawd RPC Installer` öffnen und auf „Installieren“ klicken. Die App landet in „Programme“.

**Windows**: [Clawd-RPC-Installer-Windows.exe](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Windows.exe) herunterladen, öffnen und auf „Installieren“ klicken. Die App erscheint im Startmenü.

**Linux** (Beta, Intel oder AMD mit 64 Bit): [Clawd-RPC-Installer-Linux.tar.gz](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Linux.tar.gz) herunterladen, entpacken, in einem Terminal in diesem Ordner `./install.sh` starten und auf „Installieren“ klicken. WebKitGTK 4.1 ist erforderlich: Fehlt es, nennt das Skript den passenden Befehl. Die App erscheint im Anwendungsmenü.

Der Installer ist nicht signiert. Wenn Windows warnt, auf „Weitere Informationen“ und dann auf „Trotzdem ausführen“ klicken. Wenn macOS ihn blockiert, ihn in den Systemeinstellungen unter „Datenschutz & Sicherheit“ erlauben.

Die Installation trägt ihre Hooks in `~/.claude/settings.json` ein, nachdem sie eine Kopie davon erstellt hat, und legt den Befehl `clawd-rp` an. Eine neue Version wird über die alte installiert, ohne dass Einstellungen verloren gehen. Die App aktualisiert sich nie von selbst.

Wenn die Karte nicht erscheint, in den Discord-Einstellungen das Teilen der Aktivität einschalten und dann `clawd-rp status` ansehen.

## Befehle

| Befehl | Wirkung |
| --- | --- |
| `clawd-rp gif` | öffnet die Galerie im Browser |
| `clawd-rp gif <id>` | wählt ein GIF aus |
| `clawd-rp hide [Ordner]` | verbirgt den Namen eines Projekts |
| `clawd-rp show [Ordner]` | zeigt diesen Namen wieder an |
| `clawd-rp status` | zeigt den Zustand von Discord, den Sitzungen und der Karte |
| `clawd-rp stop` | entfernt die Karte bis zur nächsten Aktion von Claude Code |
| `clawd-rp uninstall` | entfernt das Tool und seine Hooks, behält die Einstellungen |

Um alles zu entfernen, in den Einstellungen der App auf „Deinstallieren“ klicken. App, Befehl, Hooks und die Kopie von Node.js werden entfernt; die Einstellungen bleiben in `~/.clawd-rp`. `clawd-rp uninstall` macht dasselbe im Terminal, außer für die App.

## Kompilieren

Voraussetzungen: macOS 14, Windows 10 oder ein aktuelles Linux mit `libwebkit2gtk-4.1-dev`, Node.js 22 und Rust.

```sh
app/build-installer.sh        # macOS
app/build-installer-linux.sh  # Linux
```

```powershell
powershell -ExecutionPolicy Bypass -File app\build-installer.ps1
```

Das Ergebnis liegt in `app/target`. `app/build.sh` und `app/build.ps1` bauen nur die App; das Tool wird dann mit `node bin/clawd-rp.js install --app-id <id>` installiert.

```sh
node --test
cargo test --manifest-path app/Cargo.toml
```

Die Tests verwenden ein nachgebildetes Discord und einen temporären Benutzerordner: Sie berühren weder Discord noch die Einstellungen. `src` und `bin` enthalten das Tool, `app` enthält die App, und `shared` enthält die GIFs, Texte und die Schrift, die beide nutzen. GitHub Actions führt die Tests auch unter Windows und Linux aus und baut dort die App; [die Unterschiede zwischen den drei Systemen](../systems.md) sind separat beschrieben (auf Englisch).

## Technik

Rust, tao, wry, Node.js ohne Abhängigkeiten, Hooks von Claude Code, Discord IPC.

## Lizenzen

Quellcode unter [PolyForm Noncommercial 1.0.0](../../LICENSE.md): Nutzung, Änderung und Weitergabe sind frei, ausgenommen jede kommerzielle Nutzung. Copyright Zoltex.

Schriften [SN Pro, Hanken Grotesk und Overpass Mono](../../licenses/fonts.txt) unter der SIL Open Font License 1.1. Ersatzsymbole von [Material Design](../../licenses/material-icons.txt) unter der Apache-2.0-Lizenz. App und Installer enthalten [Rust-Bibliotheken](../../licenses/rust.txt), jede unter ihrer eigenen Lizenz. Die Symbole von Discord sind nicht in diesem Repository: Auf dem Mac liest die App sie aus dem Cache von Discord, unter Windows und Linux zeigt sie die Ersatzsymbole.

Clawd und Claude gehören Anthropic. Die GIFs und das Symbol sind inoffizielle Fan-Kreationen, die nicht unter die Lizenz des Codes fallen. Die Idee zu sechs GIFs stammt aus [Claude-Mascot-Style-Gallery](https://github.com/henrik-thevibe/Claude-Mascot-Style-Gallery). Discord ist eine Marke von Discord Inc. Dieses Projekt steht in keiner Verbindung zu Anthropic oder Discord.
