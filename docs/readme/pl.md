<div align="center">

<a href="../../README.md"><img src="../languages/en.svg" width="10.29%" alt="English"></a><a href="fr.md"><img src="../languages/fr.svg" width="10.9%" alt="Français"></a><a href="de.md"><img src="../languages/de.svg" width="10.81%" alt="Deutsch"></a><a href="es.md"><img src="../languages/es.svg" width="10.64%" alt="Español"></a><a href="it.md"><img src="../languages/it.svg" width="10.37%" alt="Italiano"></a><a href="pt.md"><img src="../languages/pt.svg" width="12.29%" alt="Português"></a><a href="ru.md"><img src="../languages/ru.svg" width="10.99%" alt="Русский"></a><a href="nl.md"><img src="../languages/nl.svg" width="13.17%" alt="Nederlands"></a><a href="ja.md"><img src="../languages/ja.svg" width="9.5%" alt="日本語"></a>

<br>

<img src="../icon.svg" width="96" alt="Ikona Clawd RPC">

# Clawd RPC

**Aktywność Claude Code na Discordzie dla macOS, Windows i Linuksa**

Pokazuje projekt, bieżącą czynność, model i czas trwania oraz śledzi każdą sesję na żywo. Bez serwera i bez tokenu Discorda: wszystko dzieje się na komputerze.

![Version](https://img.shields.io/badge/version-1.13.1-D97757)
![macOS 14+](https://img.shields.io/badge/macOS-14%2B-000000?logo=apple&logoColor=white)
![Windows 10+](https://img.shields.io/badge/Windows-10%2B-0078D4)
![Linux](https://img.shields.io/badge/Linux-beta-FCC624?logo=linux&logoColor=black)
![Rust](https://img.shields.io/badge/Rust-2024-B7410E?logo=rust&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)
[![License](https://img.shields.io/badge/license-PolyForm%20NC-lightgrey)](../../LICENSE.md)

<br>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/mac-pl.svg" height="46" alt="Zainstaluj na Mac"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/windows-pl.svg" height="46" alt="Zainstaluj na Windows"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/linux-pl.svg" height="46" alt="Zainstaluj na Linux"></a>
<br><br>

<img src="../screenshots/pl.webp" width="100%" alt="Okno Clawd RPC: po lewej podgląd karty Discorda i ustawienia, po prawej galeria GIF-ów z Clawdem">

</div>

---

## Funkcje

<table>
<tr><td width="56" align="center"><img src="../icons/library.svg" width="32" alt=""></td><td><b>65 GIF-ów z Clawdem</b><br>Malowidło jaskiniowe, haftowana naszywka, wełniana dzianina, ognisko… Wyszukiwarka znajduje GIF po nazwie.</td></tr>
<tr><td width="56" align="center"><img src="../icons/card.svg" width="32" alt=""></td><td><b>Karta do wyboru</b><br>Projekt, bieżącą czynność, model i czas trwania można pokazywać lub ukrywać osobno, z wiernym podglądem przed wysłaniem.</td></tr>
<tr><td width="56" align="center"><img src="../icons/sessions.svg" width="32" alt=""></td><td><b>Sesja do wyboru</b><br>Karta pokazuje najnowszą sesję albo tę wybraną w aplikacji. Może też podawać liczbę otwartych sesji.</td></tr>
<tr><td width="56" align="center"><img src="../icons/activity.svg" width="32" alt=""></td><td><b>Typ aktywności</b><br>Gra, Słucha lub Ogląda, z tymi samymi ikonami co Discord na Macu.</td></tr>
<tr><td width="56" align="center"><img src="../icons/link.svg" width="32" alt=""></td><td><b>Przyciski</b><br>Do dwóch przycisków z tekstem i linkiem. Discord pokazuje je tylko innym, nigdy osobie, która je ustawia.</td></tr>
<tr><td width="56" align="center"><img src="../icons/random.svg" width="32" alt=""></td><td><b>Losowy GIF</b><br>GIF zmienia się z każdą sesją Claude Code albo co 5, 15 lub 30 minut, z całej galerii lub z playlisty.</td></tr>
<tr><td width="56" align="center"><img src="../icons/pause.svg" width="32" alt=""></td><td><b>Autopauza</b><br>Karta znika po 5, 15 lub 30 minutach bez aktywności i wraca przy następnej czynności.</td></tr>
<tr><td width="56" align="center"><img src="../icons/hidden.svg" width="32" alt=""></td><td><b>Ukryte projekty</b><br>Nazwę projektu można zastąpić napisem „Projekt prywatny”, także w podfolderach.</td></tr>
<tr><td width="56" align="center"><img src="../icons/compact.svg" width="32" alt=""></td><td><b>Mała aplikacja</b><br>Małe okno z jedną kolumną i paskiem GIF-ów. Aplikacja może też otwierać się przy starcie systemu.</td></tr>
<tr><td width="56" align="center"><img src="../icons/globe.svg" width="32" alt=""></td><td><b>Dziesięć języków</b><br>Angielski, francuski, niemiecki, hiszpański, włoski, portugalski, rosyjski, niderlandzki, polski i japoński.</td></tr>
</table>

## Prywatność

<img src="../icons/lock.svg" width="32" alt="" align="left">

Bez serwera, bez reklam i bez telemetrii. Wiadomości, zawartość narzędzi i odpowiedzi Claude'a nigdy nie są przesyłane, zapisywane ani wyświetlane. Jedyne żądanie sieciowe pobiera GIF-y z zoltex.dev; karta przechodzi przez aplikację Discord otwartą na komputerze. Ustawienia pozostają w `~/.clawd-rp`.

## Instalacja

Potrzebne są Discord i Claude Code. Instalator dostarcza całą resztę, bez uprawnień administratora: aplikację, narzędzie, własną kopię Node.js, a w systemie Windows także WebView2, jeśli go brakuje.

**macOS** (układ Apple): pobrać [Clawd-RPC-Installer-Mac.zip](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Mac.zip), rozpakować, otworzyć `Clawd RPC Installer` i kliknąć Zainstaluj. Aplikacja trafia do folderu Aplikacje.

**Windows**: pobrać [Clawd-RPC-Installer-Windows.exe](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Windows.exe), otworzyć i kliknąć Zainstaluj. Aplikacja pojawia się w menu Start.

**Linux** (beta, 64-bitowy Intel lub AMD): pobrać [Clawd-RPC-Installer-Linux.tar.gz](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Linux.tar.gz), rozpakować, uruchomić `./install.sh` w terminalu otwartym w tym folderze i kliknąć Zainstaluj. Potrzebny jest WebKitGTK 4.1: jeśli go brakuje, skrypt poda polecenie, które go doda. Aplikacja pojawia się w menu aplikacji.

Instalator nie jest podpisany. Jeśli Windows wyświetli ostrzeżenie, kliknąć „Więcej informacji”, a następnie „Uruchom mimo to”. Jeśli macOS go zablokuje, zezwolić na niego w Ustawieniach systemowych, „Prywatność i ochrona”.

Instalacja dodaje swoje hooki do `~/.claude/settings.json` po wykonaniu kopii pliku i tworzy polecenie `clawd-rp`. Nowa wersja instaluje się na poprzedniej bez utraty ustawień. Aplikacja nigdy nie aktualizuje się sama.

Jeśli karta się nie pojawia, włączyć udostępnianie aktywności w ustawieniach Discorda, a potem sprawdzić `clawd-rp status`.

## Polecenia

| Polecenie | Działanie |
| --- | --- |
| `clawd-rp gif` | otwiera galerię w przeglądarce |
| `clawd-rp gif <id>` | wybiera GIF |
| `clawd-rp hide [folder]` | ukrywa nazwę projektu |
| `clawd-rp show [folder]` | ponownie pokazuje tę nazwę |
| `clawd-rp status` | pokazuje stan Discorda, sesji i karty |
| `clawd-rp stop` | usuwa kartę do następnej czynności Claude Code |
| `clawd-rp uninstall` | usuwa narzędzie i jego hooki, zachowuje ustawienia |

Aby usunąć wszystko, kliknąć „Odinstaluj” w ustawieniach aplikacji. Znikają aplikacja, polecenie, hooki i kopia Node.js; ustawienia pozostają w `~/.clawd-rp`. `clawd-rp uninstall` robi to samo z terminala, ale nie usuwa aplikacji.

## Kompilacja

Wymagania: macOS 14, Windows 10 lub aktualny Linux z `libwebkit2gtk-4.1-dev`, Node.js 22 i Rust.

```sh
app/build-installer.sh        # macOS
app/build-installer-linux.sh  # Linux
```

```powershell
powershell -ExecutionPolicy Bypass -File app\build-installer.ps1
```

Wynik znajduje się w `app/target`. `app/build.sh` i `app/build.ps1` budują samą aplikację; narzędzie instaluje się wtedy poleceniem `node bin/clawd-rp.js install --app-id <id>`.

```sh
node --test
cargo test --manifest-path app/Cargo.toml
```

Testy używają fałszywego Discorda i tymczasowego folderu domowego: nie dotykają ani Discorda, ani ustawień. `src` i `bin` zawierają narzędzie, `app` zawiera aplikację, a `shared` zawiera GIF-y, teksty i czcionkę używane przez oba. GitHub Actions powtarza testy w systemach Windows i Linux i buduje tam aplikację; [różnice między trzema systemami](../systems.md) opisano osobno (po angielsku).

## Technologie

Rust, tao, wry, Node.js bez zależności, hooki Claude Code, Discord IPC.

## Licencje

Kod źródłowy na licencji [PolyForm Noncommercial 1.0.0](../../LICENSE.md): można go swobodnie używać, zmieniać i rozpowszechniać, z wyjątkiem wszelkich zastosowań komercyjnych. Copyright Zoltex.

Czcionki [SN Pro, Hanken Grotesk i Overpass Mono](../../licenses/fonts.txt) na licencji SIL Open Font License 1.1. Ikony zastępcze [Material Design](../../licenses/material-icons.txt) na licencji Apache 2.0. Aplikacja i instalator zawierają [biblioteki Rust](../../licenses/rust.txt), każdą na własnej licencji. Ikon Discorda nie ma w tym repozytorium: na Macu aplikacja odczytuje je z pamięci podręcznej Discorda, a w systemach Windows i Linux pokazuje ikony zastępcze.

Clawd i Claude należą do Anthropic. GIF-y i ikona to nieoficjalne prace fanowskie, których licencja kodu nie obejmuje. Pomysł na sześć GIF-ów pochodzi z [Claude-Mascot-Style-Gallery](https://github.com/henrik-thevibe/Claude-Mascot-Style-Gallery). Discord jest znakiem towarowym Discord Inc. Ten projekt nie jest w żaden sposób powiązany z Anthropic ani z Discordem.
