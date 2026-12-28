#!/bin/sh
set -eu
cd "$(dirname "$0")"
export CARGO_ENCODED_RUSTFLAGS="--remap-path-prefix=$HOME=~"
node="node-v26.15.1-linux-x64"
sum="1866b4e5a0116e006cdffd40c32980429760613406df18fa5e8900efd0a662cd"
cargo build --release --locked --target-dir target
archive="target/$node.tar.gz"
[ -f "$archive" ] || curl -fsSL -o "$archive" "https://nodejs.org/dist/v26.15.1/$node.tar.gz"
echo "$sum  $archive" | sha256sum -c -
payload="$(mktemp -d)"
trap 'rm -rf "$payload"' EXIT
mkdir "$payload/node-26.15.1" "$payload/tool" "$payload/clawd-rpc"
tar -xzf "$archive" -C "$payload/node-26.15.1" --strip-components 1 "$node/LICENSE"
tar -xzf "$archive" -C "$payload/node-26.15.1" --strip-components 2 "$node/bin/node"
cp -R ../bin ../src ../shared ../licenses ../package.json ../LICENSE.md "$payload/tool"
cp target/release/clawd "$payload/clawd-rpc/clawd-rpc"
cp bundle/icon.png "$payload/clawd-rpc"
tar --owner=0 --group=0 -czf target/payload.tar.gz -C "$payload" node-26.15.1 tool clawd-rpc
[ "${1:-}" != "--test" ] || cargo test --locked --target-dir target --features installer --bin clawd-installer
cargo build --release --locked --target-dir target --features installer --bin clawd-installer
folder="$payload/Clawd RPC Installer"
mkdir "$folder"
cp installer/install.sh "$folder"
cp target/release/clawd-installer "$folder/clawd-rpc-installer"
tar --owner=0 --group=0 -czf "target/Clawd RPC Installer.tar.gz" -C "$payload" "Clawd RPC Installer"
echo "Installer: $PWD/target/Clawd RPC Installer.tar.gz"
