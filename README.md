<div align="center">

<a href="docs/readme/fr.md"><img src="docs/languages/fr.svg" width="11.0%" alt="Français"></a><a href="docs/readme/de.md"><img src="docs/languages/de.svg" width="10.92%" alt="Deutsch"></a><a href="docs/readme/es.md"><img src="docs/languages/es.svg" width="10.74%" alt="Español"></a><a href="docs/readme/it.md"><img src="docs/languages/it.svg" width="10.48%" alt="Italiano"></a><a href="docs/readme/pt.md"><img src="docs/languages/pt.svg" width="12.41%" alt="Português"></a><a href="docs/readme/ru.md"><img src="docs/languages/ru.svg" width="11.09%" alt="Русский"></a><a href="docs/readme/nl.md"><img src="docs/languages/nl.svg" width="13.29%" alt="Nederlands"></a><a href="docs/readme/pl.md"><img src="docs/languages/pl.svg" width="9.42%" alt="Polski"></a><a href="docs/readme/ja.md"><img src="docs/languages/ja.svg" width="9.6%" alt="日本語"></a>

<br>

<img src="docs/icon.svg" width="96" alt="Clawd RPC icon">

# Clawd RPC

**Claude Code activity on Discord for macOS, Windows and Linux**

Shows the project, the current action, the model and the elapsed time, and follows every session live. No server, no Discord token: everything happens on the computer.

![Version](https://img.shields.io/badge/version-1.13.1-D97757)
![macOS 14+](https://img.shields.io/badge/macOS-14%2B-000000?logo=apple&logoColor=white)
![Windows 10+](https://img.shields.io/badge/Windows-10%2B-0078D4)
![Linux](https://img.shields.io/badge/Linux-beta-FCC624?logo=linux&logoColor=black)
![Rust](https://img.shields.io/badge/Rust-2024-B7410E?logo=rust&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)
[![License](https://img.shields.io/badge/license-PolyForm%20NC-lightgrey)](LICENSE.md)

<br>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="docs/buttons/mac-en.svg" height="46" alt="Install on Mac"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="docs/buttons/windows-en.svg" height="46" alt="Install on Windows"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="docs/buttons/linux-en.svg" height="46" alt="Install on Linux"></a>
<br><br>

<img src="docs/screenshots/en.webp" width="100%" alt="The Clawd RPC window: Discord card preview and settings on the left, Clawd GIF gallery on the right">

</div>

---

## Features

<table>
<tr><td width="56" align="center"><img src="docs/icons/library.svg" width="32" alt=""></td><td><b>65 Clawd GIFs</b><br>Cave painting, embroidered patch, knitted wool, campfire… Search finds a GIF by its name.</td></tr>
<tr><td width="56" align="center"><img src="docs/icons/card.svg" width="32" alt=""></td><td><b>Your card, your choice</b><br>Project, current action, model and elapsed time can be shown or hidden one by one, with a faithful preview before anything is sent.</td></tr>
<tr><td width="56" align="center"><img src="docs/icons/sessions.svg" width="32" alt=""></td><td><b>Session of your choice</b><br>The card follows the most recent session, or the one chosen in the app. It can also show how many are open.</td></tr>
<tr><td width="56" align="center"><img src="docs/icons/activity.svg" width="32" alt=""></td><td><b>Activity type</b><br>Playing, Listening or Watching, with the same icons as Discord on Mac.</td></tr>
<tr><td width="56" align="center"><img src="docs/icons/link.svg" width="32" alt=""></td><td><b>Buttons</b><br>Up to two buttons with a text and a link. Discord only shows them to other people, never to the person who sets them.</td></tr>
<tr><td width="56" align="center"><img src="docs/icons/random.svg" width="32" alt=""></td><td><b>Random GIF</b><br>The GIF changes with each Claude Code session, or every 5, 15 or 30 minutes, from the whole gallery or a playlist.</td></tr>
<tr><td width="56" align="center"><img src="docs/icons/pause.svg" width="32" alt=""></td><td><b>Auto-hide</b><br>The card disappears after 5, 15 or 30 minutes without activity and comes back with the next action.</td></tr>
<tr><td width="56" align="center"><img src="docs/icons/hidden.svg" width="32" alt=""></td><td><b>Hidden projects</b><br>A project's name can be replaced with “Private project”, subfolders included.</td></tr>
<tr><td width="56" align="center"><img src="docs/icons/compact.svg" width="32" alt=""></td><td><b>Compact app</b><br>A small single-column window with the GIFs in a strip. The app can also open at startup.</td></tr>
<tr><td width="56" align="center"><img src="docs/icons/globe.svg" width="32" alt=""></td><td><b>Ten languages</b><br>English, French, German, Spanish, Italian, Portuguese, Russian, Dutch, Polish and Japanese.</td></tr>
</table>

## Privacy

<img src="docs/icons/lock.svg" width="32" alt="" align="left">

No server, no ads and no telemetry. Messages, tool contents and Claude's replies are never sent, saved or displayed. The only network request loads the GIFs from zoltex.dev; the card goes through the Discord app open on the computer. Settings stay in `~/.clawd-rp`.

## Installation

Discord and Claude Code are required. The installer brings everything else, without administrator rights: the app, the tool, its own copy of Node.js and, on Windows, WebView2 if it is missing.

**macOS** (Apple silicon): download [Clawd-RPC-Installer-Mac.zip](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Mac.zip), unzip it, open `Clawd RPC Installer` and click Install. The app goes to Applications.

**Windows**: download [Clawd-RPC-Installer-Windows.exe](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Windows.exe), open it and click Install. The app appears in the Start menu.

**Linux** (beta, 64-bit Intel or AMD): download [Clawd-RPC-Installer-Linux.tar.gz](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Linux.tar.gz), unpack it, run `./install.sh` in a terminal opened in that folder and click Install. WebKitGTK 4.1 is required: if it is missing, the script gives the command that adds it. The app appears in the applications menu.

The installer is not signed. If Windows shows a warning, click “More info”, then “Run anyway”. If macOS blocks it, allow it in System Settings, “Privacy & Security”.

Installation adds its hooks to `~/.claude/settings.json` after making a copy of it, and creates the `clawd-rp` command. A new version installs over the previous one without losing the settings. The app never updates itself.

If the card does not appear, turn on activity sharing in Discord's settings, then check `clawd-rp status`.

## Commands

| Command | Effect |
| --- | --- |
| `clawd-rp gif` | opens the gallery in the browser |
| `clawd-rp gif <id>` | chooses a GIF |
| `clawd-rp hide [folder]` | hides a project's name |
| `clawd-rp show [folder]` | shows that name again |
| `clawd-rp status` | shows the state of Discord, the sessions and the card |
| `clawd-rp stop` | clears the card until Claude Code's next action |
| `clawd-rp uninstall` | removes the tool and its hooks, keeps the settings |

To remove everything, click “Uninstall” in the app's settings. The app, the command, the hooks and the copy of Node.js go; the settings stay in `~/.clawd-rp`. `clawd-rp uninstall` does the same from a terminal, except for the app.

## Building

Requirements: macOS 14, Windows 10 or a recent Linux with `libwebkit2gtk-4.1-dev`, Node.js 22 and Rust.

```sh
app/build-installer.sh        # macOS
app/build-installer-linux.sh  # Linux
```

```powershell
powershell -ExecutionPolicy Bypass -File app\build-installer.ps1
```

The result is in `app/target`. `app/build.sh` and `app/build.ps1` build the app alone; the tool is then installed with `node bin/clawd-rp.js install --app-id <id>`.

```sh
node --test
cargo test --manifest-path app/Cargo.toml
```

The tests use a fake Discord and a temporary home folder: they touch neither Discord nor the settings. `src` and `bin` contain the tool, `app` contains the app, and `shared` contains the GIFs, texts and font used by both. GitHub Actions runs the tests again on Windows and Linux and builds the app there; [the differences between the three systems](docs/systems.md) are described separately.

## Tech stack

Rust, tao, wry, Node.js without dependencies, Claude Code hooks, Discord IPC.

## Licenses

Source code under [PolyForm Noncommercial 1.0.0](LICENSE.md): free to use, modify and redistribute, except for any commercial use. Copyright Zoltex.

[SN Pro, Hanken Grotesk and Overpass Mono](licenses/fonts.txt) fonts under the SIL Open Font License 1.1. [Material Design](licenses/material-icons.txt) fallback icons under the Apache 2.0 license. The app and the installer contain [Rust libraries](licenses/rust.txt), each under its own license. Discord's icons are not in this repository: the app reads them from Discord's cache on Mac, and shows the fallback icons on Windows and Linux.

Clawd and Claude belong to Anthropic. The GIFs and the icon are unofficial fan creations, which the code license does not cover. The idea for six GIFs comes from [Claude-Mascot-Style-Gallery](https://github.com/henrik-thevibe/Claude-Mascot-Style-Gallery). Discord is a trademark of Discord Inc. This project is not affiliated with Anthropic or Discord.
