#!/bin/sh
set -eu
cd "$(dirname "$0")"
export CARGO_ENCODED_RUSTFLAGS="--remap-path-prefix=$HOME=~"
cargo build --release --locked --target-dir target
bundle="target/Clawd RPC.app"
mkdir -p "$bundle/Contents/MacOS" "$bundle/Contents/Resources"
cp target/release/clawd "$bundle/Contents/MacOS/clawd"
cp bundle/Info.plist "$bundle/Contents/Info.plist"
cp bundle/icon.icns "$bundle/Contents/Resources/icon.icns"
codesign --force --sign - "$bundle"
echo "App prête : $PWD/$bundle"
