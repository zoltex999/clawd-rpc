<div align="center">

<a href="../../README.md"><img src="../languages/en.svg" width="10.31%" alt="English"></a><a href="fr.md"><img src="../languages/fr.svg" width="10.92%" alt="Français"></a><a href="de.md"><img src="../languages/de.svg" width="10.83%" alt="Deutsch"></a><a href="es.md"><img src="../languages/es.svg" width="10.66%" alt="Español"></a><a href="it.md"><img src="../languages/it.svg" width="10.39%" alt="Italiano"></a><a href="pt.md"><img src="../languages/pt.svg" width="12.32%" alt="Português"></a><a href="ru.md"><img src="../languages/ru.svg" width="11.0%" alt="Русский"></a><a href="nl.md"><img src="../languages/nl.svg" width="13.19%" alt="Nederlands"></a><a href="pl.md"><img src="../languages/pl.svg" width="9.34%" alt="Polski"></a>

<br>

<img src="../icon.svg" width="96" alt="Clawd RPCのアイコン">

# Clawd RPC

**Claude Codeの作業状況をDiscordに表示（macOS・Windows・Linux対応）**

プロジェクト、現在の作業、モデル、経過時間を表示し、すべてのセッションをリアルタイムで追跡します。サーバーもDiscordトークンも不要で、すべてコンピュータ上で動作します。

![Version](https://img.shields.io/badge/version-1.13.1-D97757)
![macOS 14+](https://img.shields.io/badge/macOS-14%2B-000000?logo=apple&logoColor=white)
![Windows 10+](https://img.shields.io/badge/Windows-10%2B-0078D4)
![Linux](https://img.shields.io/badge/Linux-beta-FCC624?logo=linux&logoColor=black)
![Rust](https://img.shields.io/badge/Rust-2024-B7410E?logo=rust&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)
[![License](https://img.shields.io/badge/license-PolyForm%20NC-lightgrey)](../../LICENSE.md)

<br>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/mac-ja.svg" height="46" alt="インストール： Mac"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/windows-ja.svg" height="46" alt="インストール： Windows"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/linux-ja.svg" height="46" alt="インストール： Linux"></a>
<br><br>

<img src="../screenshots/ja.webp" width="100%" alt="Clawd RPCのウィンドウ。左にDiscordカードのプレビューと設定、右にClawdのGIFギャラリー">

</div>

---

## 機能

<table>
<tr><td width="56" align="center"><img src="../icons/library.svg" width="32" alt=""></td><td><b>65種類のClawd GIF</b><br>洞窟壁画、刺しゅうワッペン、毛糸の編みぐるみ、たき火など。名前で検索できます。</td></tr>
<tr><td width="56" align="center"><img src="../icons/card.svg" width="32" alt=""></td><td><b>カードを自由に設定</b><br>プロジェクト、現在の作業、モデル、経過時間を個別に表示・非表示にでき、送信前に正確なプレビューで確認できます。</td></tr>
<tr><td width="56" align="center"><img src="../icons/sessions.svg" width="32" alt=""></td><td><b>セッションの選択</b><br>カードには最新のセッション、またはアプリで選んだセッションが表示されます。開いているセッションの数も表示できます。</td></tr>
<tr><td width="56" align="center"><img src="../icons/activity.svg" width="32" alt=""></td><td><b>アクティビティの種類</b><br>プレイ、リスニング、視聴から選べます。MacではアイコンもDiscordと同じです。</td></tr>
<tr><td width="56" align="center"><img src="../icons/link.svg" width="32" alt=""></td><td><b>ボタン</b><br>テキストとリンクを設定したボタンを2つまで追加できます。Discordの仕様により、ボタンは他の人にだけ表示され、設定した本人には表示されません。</td></tr>
<tr><td width="56" align="center"><img src="../icons/random.svg" width="32" alt=""></td><td><b>ランダムGIF</b><br>Claude Codeのセッションごと、または5分、15分、30分ごとにGIFが切り替わります。ギャラリー全体またはプレイリストから選ばれます。</td></tr>
<tr><td width="56" align="center"><img src="../icons/pause.svg" width="32" alt=""></td><td><b>自動で隠す</b><br>5分、15分、30分間操作がないとカードが消え、次の作業で再び表示されます。</td></tr>
<tr><td width="56" align="center"><img src="../icons/hidden.svg" width="32" alt=""></td><td><b>プロジェクトの非表示</b><br>プロジェクト名を「非公開プロジェクト」に置き換えられます。サブフォルダも対象です。</td></tr>
<tr><td width="56" align="center"><img src="../icons/compact.svg" width="32" alt=""></td><td><b>コンパクト表示</b><br>GIFを帯状に並べた1列の小さなウィンドウです。起動時に開くこともできます。</td></tr>
<tr><td width="56" align="center"><img src="../icons/globe.svg" width="32" alt=""></td><td><b>10言語対応</b><br>英語、フランス語、ドイツ語、スペイン語、イタリア語、ポルトガル語、ロシア語、オランダ語、ポーランド語、日本語。</td></tr>
</table>

## プライバシー

<img src="../icons/lock.svg" width="32" alt="" align="left">

サーバー、広告、テレメトリはありません。メッセージ、ツールの内容、Claudeの返答が送信、保存、表示されることはありません。ネットワーク通信は zoltex.dev からのGIFの読み込みだけで、カードはコンピュータで開いているDiscordアプリを経由します。設定は `~/.clawd-rp` に保存されます。

## インストール

DiscordとClaude Codeが必要です。それ以外はインストーラーがすべて用意します。管理者権限は不要です。アプリ、ツール、専用のNode.jsに加え、WindowsではWebView2がない場合にそれも導入します。

**macOS**（Appleシリコン）：[Clawd-RPC-Installer-Mac.zip](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Mac.zip) をダウンロードして展開し、`Clawd RPC Installer` を開いて「インストール」をクリックします。アプリは「アプリケーション」に入ります。

**Windows**：[Clawd-RPC-Installer-Windows.exe](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Windows.exe) をダウンロードして開き、「インストール」をクリックします。アプリはスタートメニューに表示されます。

**Linux**（ベータ版、64ビットのIntelまたはAMD）：[Clawd-RPC-Installer-Linux.tar.gz](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Linux.tar.gz) をダウンロードして展開し、そのフォルダで開いたターミナルで `./install.sh` を実行して「インストール」をクリックします。WebKitGTK 4.1が必要です。ない場合は、追加するためのコマンドをスクリプトが表示します。アプリはアプリケーションメニューに表示されます。

インストーラーは署名されていません。Windowsで警告が出たら「詳細情報」、続いて「実行」をクリックしてください。macOSでブロックされたら、システム設定の「プライバシーとセキュリティ」で許可してください。

インストール時に `~/.claude/settings.json` のコピーを作成してからフックを追加し、`clawd-rp` コマンドを作成します。新しいバージョンは設定を保ったまま上書きインストールできます。アプリが自動で更新されることはありません。

カードが表示されない場合は、Discordの設定でアクティビティの共有を有効にしてから、`clawd-rp status` を確認してください。

## コマンド

| コマンド | 動作 |
| --- | --- |
| `clawd-rp gif` | ブラウザでギャラリーを開く |
| `clawd-rp gif <id>` | GIFを選ぶ |
| `clawd-rp hide [フォルダ]` | プロジェクト名を隠す |
| `clawd-rp show [フォルダ]` | プロジェクト名を再び表示する |
| `clawd-rp status` | Discord、セッション、カードの状態を表示する |
| `clawd-rp stop` | Claude Codeの次の作業までカードを消す |
| `clawd-rp uninstall` | ツールとフックを削除し、設定は残す |

すべて削除するには、アプリの設定で「アンインストール」をクリックします。アプリ、コマンド、フック、Node.jsのコピーが削除され、設定は `~/.clawd-rp` に残ります。`clawd-rp uninstall` はターミナルから同じ操作を行いますが、アプリは削除しません。

## ビルド

必要なもの：macOS 14、Windows 10、または `libwebkit2gtk-4.1-dev` を入れた新しめのLinux、Node.js 22、Rust。

```sh
app/build-installer.sh        # macOS
app/build-installer-linux.sh  # Linux
```

```powershell
powershell -ExecutionPolicy Bypass -File app\build-installer.ps1
```

結果は `app/target` に出力されます。`app/build.sh` と `app/build.ps1` はアプリだけをビルドします。その場合、ツールは `node bin/clawd-rp.js install --app-id <id>` でインストールします。

```sh
node --test
cargo test --manifest-path app/Cargo.toml
```

テストは偽のDiscordと一時的なホームフォルダを使うため、Discordにも設定にも影響しません。`src` と `bin` にツール、`app` にアプリ、`shared` に両方で使うGIF、テキスト、フォントが入っています。GitHub ActionsがWindowsとLinuxでもテストを実行し、アプリをビルドします。[3つのシステムの違い](../systems.md)は別のページ（英語）で説明しています。

## 使用技術

Rust、tao、wry、依存パッケージなしのNode.js、Claude Codeのフック、Discord IPC。

## ライセンス

ソースコードは [PolyForm Noncommercial 1.0.0](../../LICENSE.md) で公開しています。商用利用を除き、自由に使用、改変、再配布できます。Copyright Zoltex.

フォント [SN Pro、Hanken Grotesk、Overpass Mono](../../licenses/fonts.txt) は SIL Open Font License 1.1、代替アイコン [Material Design](../../licenses/material-icons.txt) は Apache 2.0 ライセンスです。アプリとインストーラーには [Rustライブラリ](../../licenses/rust.txt) が含まれ、それぞれのライセンスに従います。Discordのアイコンはこのリポジトリに含まれていません。MacではアプリがDiscordのキャッシュから読み込み、WindowsとLinuxでは代替アイコンを表示します。

ClawdとClaudeはAnthropicに帰属します。GIFとアイコンは非公式のファン作品で、コードのライセンスの対象外です。6つのGIFのアイデアは [Claude-Mascot-Style-Gallery](https://github.com/henrik-thevibe/Claude-Mascot-Style-Gallery) によるものです。DiscordはDiscord Inc.の商標です。このプロジェクトはAnthropicともDiscordとも関係ありません。
