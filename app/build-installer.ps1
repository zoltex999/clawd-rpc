param([switch]$Test)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$node = "node-v26.15.1-win-x64"
$sum = "d2547f11d5f9b9d227c73ae32ce7c47ea9acfdf1fe77421268909c5e0c37de1e"
& ./build.ps1
if ($LASTEXITCODE) { exit $LASTEXITCODE }
$archive = "target/$node.zip"
if (-not (Test-Path $archive)) { Invoke-WebRequest "https://nodejs.org/dist/v26.15.1/$node.zip" -OutFile $archive -UseBasicParsing }
if ((Get-FileHash $archive -Algorithm SHA256).Hash -ne $sum) { throw "Node.js: unexpected SHA-256 checksum" }
$webview = "target/webview2.exe"
if (-not (Test-Path $webview)) { Invoke-WebRequest "https://go.microsoft.com/fwlink/p/?LinkId=2124703" -OutFile $webview -UseBasicParsing }
$signature = Get-AuthenticodeSignature $webview
if ($signature.Status -ne "Valid" -or $signature.SignerCertificate.Subject -notlike "*O=Microsoft Corporation*") { throw "WebView2 : signature inattendue" }
$payload = Join-Path ([IO.Path]::GetTempPath()) ([Guid]::NewGuid())
New-Item -ItemType Directory "$payload/node-26.15.1", "$payload/tool" | Out-Null
$tar = "$env:SystemRoot\System32\tar.exe"
& $tar -xf $archive -C "$payload/node-26.15.1" --strip-components 1 "$node/LICENSE" "$node/node.exe"
if ($LASTEXITCODE) { exit $LASTEXITCODE }
Copy-Item -Recurse ../bin, ../src, ../shared, ../licenses, ../package.json, ../LICENSE.md "$payload/tool"
Copy-Item "target/Clawd RPC.exe" $payload
& $tar -czf target/payload.tar.gz -C $payload node-26.15.1 tool "Clawd RPC.exe"
if ($LASTEXITCODE) { exit $LASTEXITCODE }
Remove-Item -Recurse $payload
if ($Test) {
  cargo test --locked --target-dir target --features installer --bin clawd-installer
  if ($LASTEXITCODE) { exit $LASTEXITCODE }
}
cargo build --release --locked --target-dir target --features installer --bin clawd-installer
if ($LASTEXITCODE) { exit $LASTEXITCODE }
Copy-Item target/release/clawd-installer.exe "target/Clawd RPC Installer.exe"
Write-Output "Installer: $PWD\target\Clawd RPC Installer.exe"
