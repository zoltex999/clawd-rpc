<div align="center">

<a href="../../README.md"><img src="../languages/en.svg" width="10.7%" alt="English"></a><a href="fr.md"><img src="../languages/fr.svg" width="11.34%" alt="Français"></a><a href="de.md"><img src="../languages/de.svg" width="11.25%" alt="Deutsch"></a><a href="es.md"><img src="../languages/es.svg" width="11.07%" alt="Español"></a><a href="it.md"><img src="../languages/it.svg" width="10.79%" alt="Italiano"></a><a href="pt.md"><img src="../languages/pt.svg" width="12.79%" alt="Português"></a><a href="ru.md"><img src="../languages/ru.svg" width="11.43%" alt="Русский"></a><a href="pl.md"><img src="../languages/pl.svg" width="9.7%" alt="Polski"></a><a href="ja.md"><img src="../languages/ja.svg" width="9.89%" alt="日本語"></a>

<br>

<img src="../icon.svg" width="96" alt="Pictogram van Clawd RPC">

# Clawd RPC

**De activiteit van Claude Code op Discord voor macOS, Windows en Linux**

Toont het project, de huidige actie, het model en de verstreken tijd, en volgt elke sessie live. Geen server, geen Discord-token: alles gebeurt op de computer.

![Version](https://img.shields.io/badge/version-1.13.0-D97757)
![macOS 14+](https://img.shields.io/badge/macOS-14%2B-000000?logo=apple&logoColor=white)
![Windows 10+](https://img.shields.io/badge/Windows-10%2B-0078D4)
![Linux](https://img.shields.io/badge/Linux-beta-FCC624?logo=linux&logoColor=black)
![Rust](https://img.shields.io/badge/Rust-2024-B7410E?logo=rust&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)
[![License](https://img.shields.io/badge/license-PolyForm%20NC-lightgrey)](../../LICENSE.md)

<br>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/mac-nl.svg" height="46" alt="Installeren op Mac"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/windows-nl.svg" height="46" alt="Installeren op Windows"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/linux-nl.svg" height="46" alt="Installeren op Linux"></a>
<br><br>

<img src="../screenshots/nl.webp" width="100%" alt="Het venster van Clawd RPC: links het voorbeeld van de Discord-kaart en de instellingen, rechts de galerij met Clawd-GIF's">

</div>

---

## Functies

<table>
<tr><td width="56" align="center"><img src="../icons/library.svg" width="32" alt=""></td><td><b>65 GIF's van Clawd</b><br>Grotschildering, geborduurde badge, gebreide wol, kampvuur… De zoekfunctie vindt een GIF op naam.</td></tr>
<tr><td width="56" align="center"><img src="../icons/card.svg" width="32" alt=""></td><td><b>Kaart naar keuze</b><br>Project, huidige actie, model en verstreken tijd zijn één voor één te tonen of te verbergen, met een getrouw voorbeeld vóór het versturen.</td></tr>
<tr><td width="56" align="center"><img src="../icons/sessions.svg" width="32" alt=""></td><td><b>Sessie naar keuze</b><br>De kaart volgt de nieuwste sessie of de sessie die in de app is gekozen. Ze kan ook tonen hoeveel er open zijn.</td></tr>
<tr><td width="56" align="center"><img src="../icons/activity.svg" width="32" alt=""></td><td><b>Soort activiteit</b><br>Speelt, Luistert of Kijkt, met dezelfde pictogrammen als Discord op de Mac.</td></tr>
<tr><td width="56" align="center"><img src="../icons/link.svg" width="32" alt=""></td><td><b>Knoppen</b><br>Maximaal twee knoppen met een tekst en een link. Discord toont ze alleen aan anderen, nooit aan wie ze instelt.</td></tr>
<tr><td width="56" align="center"><img src="../icons/random.svg" width="32" alt=""></td><td><b>Willekeurige GIF</b><br>De GIF verandert bij elke sessie van Claude Code, of elke 5, 15 of 30 minuten, uit de hele galerij of een playlist.</td></tr>
<tr><td width="56" align="center"><img src="../icons/pause.svg" width="32" alt=""></td><td><b>Autopauze</b><br>De kaart verdwijnt na 5, 15 of 30 minuten zonder activiteit en komt terug bij de volgende actie.</td></tr>
<tr><td width="56" align="center"><img src="../icons/hidden.svg" width="32" alt=""></td><td><b>Verborgen projecten</b><br>De naam van een project kan worden vervangen door ‘Privéproject’, inclusief submappen.</td></tr>
<tr><td width="56" align="center"><img src="../icons/compact.svg" width="32" alt=""></td><td><b>Compacte app</b><br>Een klein venster met één kolom en de GIF's in een strook. De app kan ook openen bij het opstarten.</td></tr>
<tr><td width="56" align="center"><img src="../icons/globe.svg" width="32" alt=""></td><td><b>Tien talen</b><br>Engels, Frans, Duits, Spaans, Italiaans, Portugees, Russisch, Nederlands, Pools en Japans.</td></tr>
</table>

## Privacy

<img src="../icons/lock.svg" width="32" alt="" align="left">

Geen server, geen reclame en geen telemetrie. Berichten, de inhoud van tools en de antwoorden van Claude worden nooit verstuurd, opgeslagen of getoond. Het enige netwerkverzoek laadt de GIF's van zoltex.dev; de kaart loopt via de Discord-app die op de computer openstaat. De instellingen blijven in `~/.clawd-rp`.

## Installatie

Discord en Claude Code zijn nodig. Het installatieprogramma brengt al het andere mee, zonder beheerdersrechten: de app, de tool, een eigen kopie van Node.js en, op Windows, WebView2 als dat ontbreekt.

**macOS** (Apple-chip): [Clawd-RPC-Installer-Mac.zip](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Mac.zip) downloaden, uitpakken, `Clawd RPC Installer` openen en op Installeren klikken. De app komt in Apps.

**Windows**: [Clawd-RPC-Installer-Windows.exe](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Windows.exe) downloaden, openen en op Installeren klikken. De app verschijnt in het menu Start.

**Linux** (bèta, 64-bits Intel of AMD): [Clawd-RPC-Installer-Linux.tar.gz](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Linux.tar.gz) downloaden, uitpakken, `./install.sh` starten in een terminal die in die map is geopend en op Installeren klikken. WebKitGTK 4.1 is nodig: ontbreekt het, dan geeft het script het commando om het toe te voegen. De app verschijnt in het toepassingenmenu.

Het installatieprogramma is niet ondertekend. Als Windows waarschuwt, op ‘Meer informatie’ en daarna op ‘Toch uitvoeren’ klikken. Als macOS het blokkeert, het toestaan in Systeeminstellingen, ‘Privacy en beveiliging’.

De installatie voegt haar hooks toe aan `~/.claude/settings.json` nadat er een kopie van is gemaakt, en maakt de opdracht `clawd-rp` aan. Een nieuwe versie wordt over de vorige geïnstalleerd zonder verlies van instellingen. De app werkt zichzelf nooit bij.

Als de kaart niet verschijnt, het delen van activiteit inschakelen in de instellingen van Discord en daarna `clawd-rp status` bekijken.

## Opdrachten

| Opdracht | Effect |
| --- | --- |
| `clawd-rp gif` | opent de galerij in de browser |
| `clawd-rp gif <id>` | kiest een GIF |
| `clawd-rp hide [map]` | verbergt de naam van een project |
| `clawd-rp show [map]` | toont die naam weer |
| `clawd-rp status` | toont de status van Discord, de sessies en de kaart |
| `clawd-rp stop` | wist de kaart tot de volgende actie van Claude Code |
| `clawd-rp uninstall` | verwijdert de tool en haar hooks, behoudt de instellingen |

Om alles te verwijderen, in de instellingen van de app op ‘Verwijderen’ klikken. De app, de opdracht, de hooks en de kopie van Node.js verdwijnen; de instellingen blijven in `~/.clawd-rp`. `clawd-rp uninstall` doet hetzelfde vanuit een terminal, behalve voor de app.

## Compileren

Vereisten: macOS 14, Windows 10 of een recente Linux met `libwebkit2gtk-4.1-dev`, Node.js 22 en Rust.

```sh
app/build-installer.sh        # macOS
app/build-installer-linux.sh  # Linux
```

```powershell
powershell -ExecutionPolicy Bypass -File app\build-installer.ps1
```

Het resultaat staat in `app/target`. `app/build.sh` en `app/build.ps1` bouwen alleen de app; de tool wordt dan geïnstalleerd met `node bin/clawd-rp.js install --app-id <id>`.

```sh
node --test
cargo test --manifest-path app/Cargo.toml
```

De tests gebruiken een nagebootste Discord en een tijdelijke thuismap: ze raken Discord noch de instellingen aan. `src` en `bin` bevatten de tool, `app` bevat de app en `shared` bevat de GIF's, de teksten en het lettertype die beide gebruiken. GitHub Actions herhaalt de tests op Windows en Linux en bouwt daar de app; [de verschillen tussen de drie systemen](../systems.md) staan apart beschreven (in het Engels).

## Techniek

Rust, tao, wry, Node.js zonder afhankelijkheden, hooks van Claude Code, Discord IPC.

## Licenties

Broncode onder [PolyForm Noncommercial 1.0.0](../../LICENSE.md): vrij te gebruiken, aan te passen en te verspreiden, behalve voor commercieel gebruik. Copyright Zoltex.

Lettertypen [SN Pro, Hanken Grotesk en Overpass Mono](../../licenses/fonts.txt) onder de SIL Open Font License 1.1. Reservepictogrammen van [Material Design](../../licenses/material-icons.txt) onder de Apache 2.0-licentie. De app en het installatieprogramma bevatten [Rust-bibliotheken](../../licenses/rust.txt), elk onder een eigen licentie. De pictogrammen van Discord staan niet in deze repository: op de Mac leest de app ze uit de cache van Discord, op Windows en Linux toont ze de reservepictogrammen.

Clawd en Claude zijn van Anthropic. De GIF's en het pictogram zijn onofficiële fancreaties, die niet onder de licentie van de code vallen. Het idee voor zes GIF's komt uit [Claude-Mascot-Style-Gallery](https://github.com/henrik-thevibe/Claude-Mascot-Style-Gallery). Discord is een merk van Discord Inc. Dit project heeft geen enkele band met Anthropic of Discord.
