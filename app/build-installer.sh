#!/bin/sh
set -eu
cd "$(dirname "$0")"
export CARGO_ENCODED_RUSTFLAGS="--remap-path-prefix=$HOME=~"
node="node-v26.15.1-darwin-arm64"
sum="61736b6519adcc3142aba5a7cffe0763cd750f96b58a27ea4c95f109d9fe6515"
./build.sh
archive="target/$node.tar.gz"
[ -f "$archive" ] || curl -fsSL -o "$archive" "https://nodejs.org/dist/v26.15.1/$node.tar.gz"
echo "$sum  $archive" | shasum -a 256 -c -
payload="$(mktemp -d)"
trap 'rm -rf "$payload"' EXIT
mkdir "$payload/node-26.15.1" "$payload/tool"
tar -xzf "$archive" -C "$payload/node-26.15.1" --strip-components 1 "$node/LICENSE"
tar -xzf "$archive" -C "$payload/node-26.15.1" --strip-components 2 "$node/bin/node"
cp -R ../bin ../src ../shared ../licenses ../package.json ../LICENSE.md "$payload/tool"
cp -R "target/Clawd RPC.app" "$payload"
COPYFILE_DISABLE=1 tar --no-xattrs -czf target/payload.tar.gz -C "$payload" node-26.15.1 tool "Clawd RPC.app"
[ "${1:-}" != "--test" ] || cargo test --locked --target-dir target --features installer --bin clawd-installer
cargo build --release --locked --target-dir target --features installer --bin clawd-installer
bundle="target/Clawd RPC Installer.app"
mkdir -p "$bundle/Contents/MacOS" "$bundle/Contents/Resources"
cp target/release/clawd-installer "$bundle/Contents/MacOS/clawd-installer"
cp installer/Info.plist "$bundle/Contents/Info.plist"
cp bundle/icon.icns "$bundle/Contents/Resources/icon.icns"
codesign --force --sign - "$bundle"
ditto -c -k --keepParent "$bundle" "target/Clawd RPC Installer.zip"
echo "Installeur : $PWD/target/Clawd RPC Installer.zip"
