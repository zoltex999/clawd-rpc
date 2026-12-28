# Clawd RPC on Windows

The tool and the app come from the same code as on Mac. This page describes what changes.

## Tool

`src/system.js` contains almost everything that depends on the system.

| | Mac | Windows |
| --- | --- | --- |
| Daemon | socket `~/.clawd-rp/daemon.sock` | named pipe `\\.\pipe\clawd-rp-<home folder>` |
| Single daemon | inode of the socket | Windows refuses a second pipe with the same name |
| Discord | `discord-ipc-0` to `9` in the temporary folder | `\\.\pipe\discord-ipc-0` to `9` |
| Command | link in `/opt/homebrew/bin`, or `~/.local/bin` without Homebrew | `clawd-rp.cmd` in `%LOCALAPPDATA%\Microsoft\WindowsApps` |
| Claude Code session | parent process, searched for behind a shell with `ps` | parent process, because Claude Code runs the hook without a shell |
| `clawd-rp uninstall` | removes its own copy of Node.js | leaves that copy when it is running from it; the app's uninstall button removes it |

## App

| | Mac | Windows |
| --- | --- | --- |
| Page | WebKit | WebView2, already present on Windows 11 and almost every Windows 10 |
| Window buttons | on the left, shortcuts with Cmd | on the right, shortcuts with Ctrl |
| Open at startup | `SMAppService` | `Run` registry key, for this account only |
| Activity icons | read from Discord's cache | fallback icons: Windows cannot decompress this cache |
| Page data | managed by macOS | `%LOCALAPPDATA%\Clawd RPC` |
| Uninstall button | deletes the app at once | a hidden PowerShell command deletes the app and its page data once the window is closed, because Windows locks a running program |

## Checks

On each push to GitHub, a Windows machine runs all the tests and builds the app. It also tries the full installation in a temporary home folder. The workflow keeps `Clawd RPC Installer.exe`.

## Limits

- The installer and the app are not signed: SmartScreen may show a warning at first launch.
- Claude Code running in WSL is not followed: its hooks run on Linux.
- On a shared PC, a program from another account can take the pipe's name while the daemon is stopped. It would then receive the project folder, the model and the name of the tool in use, never the messages or the tool contents.
