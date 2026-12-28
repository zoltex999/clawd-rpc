#!/bin/sh
cd "$(dirname "$0")" || exit 1
if [ "$(uname -m)" != x86_64 ]; then
  echo "Clawd RPC needs a 64-bit Intel or AMD computer."
  exit 1
fi
if ldd ./clawd-rpc-installer 2>&1 | grep -q "not found"; then
  echo "Clawd RPC needs WebKitGTK 4.1 and a recent system. Install WebKitGTK, then run this script again:"
  if command -v apt-get >/dev/null; then
    echo "  sudo apt install libwebkit2gtk-4.1-0"
  elif command -v dnf >/dev/null; then
    echo "  sudo dnf install webkit2gtk4.1"
  elif command -v pacman >/dev/null; then
    echo "  sudo pacman -S webkit2gtk-4.1"
  elif command -v zypper >/dev/null; then
    echo "  sudo zypper install libwebkit2gtk-4_1-0"
  fi
  exit 1
fi
exec ./clawd-rpc-installer
