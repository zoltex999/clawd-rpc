# Clawd RPC on Mac, Windows and Linux

The tool and the app come from the same code on the three systems. This page describes what changes.

## Tool

`src/system.js` contains almost everything that depends on the system.

| | Mac | Windows | Linux |
| --- | --- | --- | --- |
| Daemon | socket `~/.clawd-rp/daemon.sock` | named pipe `\\.\pipe\clawd-rp-<home folder>` | same as Mac |
| Single daemon | inode and date of the socket | Windows refuses a second pipe with the same name | same as Mac |
| Discord | `discord-ipc-0` to `9` in the temporary folder | `\\.\pipe\discord-ipc-0` to `9` | `discord-ipc-0` to `9` in `$XDG_RUNTIME_DIR`, and in the folders of the Flatpak and Snap versions of Discord and of Vesktop |
| Command | link in `/opt/homebrew/bin`, or `~/.local/bin` without Homebrew | `clawd-rp.cmd` in `%LOCALAPPDATA%\Microsoft\WindowsApps` | link in `~/.local/bin` |
| Claude Code session | parent process, searched for behind a shell with `ps` | parent process, because Claude Code runs the hook without a shell | same as Mac |
| `clawd-rp uninstall` | removes its own copy of Node.js | leaves that copy when it is running from it; the app's uninstall button removes it | same as Mac |

## App

| | Mac | Windows | Linux |
| --- | --- | --- | --- |
| Page | WebKit | WebView2, already present on Windows 11 and almost every Windows 10 | WebKitGTK 4.1, from the distribution |
| Location | Applications | `%LOCALAPPDATA%\Programs\Clawd RPC` | `~/.local/share/clawd-rpc`, with an entry in the applications menu |
| Window buttons | on the left, shortcuts with Cmd | on the right, shortcuts with Ctrl | same as Windows |
| Open at startup | `SMAppService` | `Run` registry key, for this account only | `~/.config/autostart/clawd-rpc.desktop` |
| Activity icons | read from Discord's cache | fallback icons: Windows cannot decompress this cache | fallback icons |
| Page data | managed by macOS | `%LOCALAPPDATA%\Clawd RPC` | `~/.cache/clawd-rpc` |
| Uninstall button | deletes the app at once | a hidden PowerShell command deletes the app and its page data once the window is closed, because Windows locks a running program | deletes the app, its menu entry and its page data at once |

## Checks

On each push to GitHub, a Windows machine and an Ubuntu 22.04 machine run all the tests and build the app. They also try the full installation in a temporary home folder. The workflows keep the installers.

## Limits

- The installer and the app are not signed: SmartScreen may show a warning at first launch.
- Claude Code running in WSL is not followed by the Windows version: its hooks run on Linux.
- On a shared PC, a program from another account can take the pipe's name while the daemon is stopped. It would then receive the project folder, the model and the name of the tool in use, never the messages or the tool contents.
- The Linux version is a beta: it needs a 64-bit Intel or AMD computer and glibc 2.35 or later (Ubuntu 22.04, Debian 12, Fedora 36). It has been tried on Ubuntu with a fake Discord, not yet with the real one.
