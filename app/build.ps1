$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
cargo build --release --locked --target-dir target
if ($LASTEXITCODE) { exit $LASTEXITCODE }
Copy-Item target/release/clawd.exe "target/Clawd RPC.exe"
Write-Output "App : $PWD\target\Clawd RPC.exe"
