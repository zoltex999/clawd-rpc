<div align="center">

<a href="../../README.md"><img src="../languages/en.svg" width="10.4%" alt="English"></a><a href="fr.md"><img src="../languages/fr.svg" width="11.01%" alt="Français"></a><a href="de.md"><img src="../languages/de.svg" width="10.93%" alt="Deutsch"></a><a href="es.md"><img src="../languages/es.svg" width="10.75%" alt="Español"></a><a href="pt.md"><img src="../languages/pt.svg" width="12.43%" alt="Português"></a><a href="ru.md"><img src="../languages/ru.svg" width="11.1%" alt="Русский"></a><a href="nl.md"><img src="../languages/nl.svg" width="13.31%" alt="Nederlands"></a><a href="pl.md"><img src="../languages/pl.svg" width="9.43%" alt="Polski"></a><a href="ja.md"><img src="../languages/ja.svg" width="9.6%" alt="日本語"></a>

<br>

<img src="../icon.svg" width="96" alt="Icona di Clawd RPC">

# Clawd RPC

**L'attività di Claude Code su Discord per macOS, Windows e Linux**

Mostra il progetto, l'azione in corso, il modello e il tempo trascorso, e segue ogni sessione in diretta. Nessun server, nessun token Discord: tutto avviene sul computer.

![Version](https://img.shields.io/badge/version-1.13.1-D97757)
![macOS 14+](https://img.shields.io/badge/macOS-14%2B-000000?logo=apple&logoColor=white)
![Windows 10+](https://img.shields.io/badge/Windows-10%2B-0078D4)
![Linux](https://img.shields.io/badge/Linux-beta-FCC624?logo=linux&logoColor=black)
![Rust](https://img.shields.io/badge/Rust-2024-B7410E?logo=rust&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)
[![License](https://img.shields.io/badge/license-PolyForm%20NC-lightgrey)](../../LICENSE.md)

<br>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/mac-it.svg" height="46" alt="Installa su Mac"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/windows-it.svg" height="46" alt="Installa su Windows"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/linux-it.svg" height="46" alt="Installa su Linux"></a>
<br><br>

<img src="../screenshots/it.webp" width="100%" alt="La finestra di Clawd RPC: anteprima della scheda Discord e impostazioni a sinistra, galleria di GIF di Clawd a destra">

</div>

---

## Funzionalità

<table>
<tr><td width="56" align="center"><img src="../icons/library.svg" width="32" alt=""></td><td><b>65 GIF di Clawd</b><br>Pittura rupestre, toppa ricamata, lana a maglia, falò… La ricerca trova una GIF dal nome.</td></tr>
<tr><td width="56" align="center"><img src="../icons/card.svg" width="32" alt=""></td><td><b>Scheda su misura</b><br>Progetto, azione in corso, modello e tempo trascorso si mostrano o si nascondono uno per uno, con un'anteprima fedele prima dell'invio.</td></tr>
<tr><td width="56" align="center"><img src="../icons/sessions.svg" width="32" alt=""></td><td><b>Sessione a scelta</b><br>La scheda segue la sessione più recente o quella scelta nell'app. Può anche mostrare quante sono aperte.</td></tr>
<tr><td width="56" align="center"><img src="../icons/activity.svg" width="32" alt=""></td><td><b>Tipo di attività</b><br>Gioca, Ascolta o Guarda, con le stesse icone di Discord su Mac.</td></tr>
<tr><td width="56" align="center"><img src="../icons/link.svg" width="32" alt=""></td><td><b>Pulsanti</b><br>Fino a due pulsanti con un testo e un link. Discord li mostra solo agli altri, mai a chi li imposta.</td></tr>
<tr><td width="56" align="center"><img src="../icons/random.svg" width="32" alt=""></td><td><b>GIF casuale</b><br>La GIF cambia a ogni sessione di Claude Code, oppure ogni 5, 15 o 30 minuti, tra tutta la galleria o una playlist.</td></tr>
<tr><td width="56" align="center"><img src="../icons/pause.svg" width="32" alt=""></td><td><b>Pausa auto</b><br>La scheda scompare dopo 5, 15 o 30 minuti senza attività e torna con l'azione successiva.</td></tr>
<tr><td width="56" align="center"><img src="../icons/hidden.svg" width="32" alt=""></td><td><b>Progetti nascosti</b><br>Il nome di un progetto può essere sostituito da «Progetto privato», sottocartelle comprese.</td></tr>
<tr><td width="56" align="center"><img src="../icons/compact.svg" width="32" alt=""></td><td><b>App ridotta</b><br>Una piccola finestra a una colonna, con le GIF in una striscia. L'app può anche aprirsi all'avvio del sistema.</td></tr>
<tr><td width="56" align="center"><img src="../icons/globe.svg" width="32" alt=""></td><td><b>Dieci lingue</b><br>Inglese, francese, tedesco, spagnolo, italiano, portoghese, russo, olandese, polacco e giapponese.</td></tr>
</table>

## Privacy

<img src="../icons/lock.svg" width="32" alt="" align="left">

Nessun server, nessuna pubblicità e nessuna telemetria. I messaggi, il contenuto degli strumenti e le risposte di Claude non vengono mai trasmessi, salvati o mostrati. L'unica richiesta di rete carica le GIF da zoltex.dev; la scheda passa dall'app Discord aperta sul computer. Le impostazioni restano in `~/.clawd-rp`.

## Installazione

Servono Discord e Claude Code. Il programma di installazione porta tutto il resto, senza diritti di amministratore: l'app, lo strumento, la propria copia di Node.js e, su Windows, WebView2 se manca.

**macOS** (chip Apple): scaricare [Clawd-RPC-Installer-Mac.zip](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Mac.zip), decomprimerlo, aprire `Clawd RPC Installer` e fare clic su Installa. L'app va in Applicazioni.

**Windows**: scaricare [Clawd-RPC-Installer-Windows.exe](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Windows.exe), aprirlo e fare clic su Installa. L'app compare nel menu Start.

**Linux** (beta, Intel o AMD a 64 bit): scaricare [Clawd-RPC-Installer-Linux.tar.gz](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Linux.tar.gz), decomprimerlo, eseguire `./install.sh` in un terminale aperto in quella cartella e fare clic su Installa. Serve WebKitGTK 4.1: se manca, lo script indica il comando per aggiungerlo. L'app compare nel menu delle applicazioni.

Il programma di installazione non è firmato. Se Windows avvisa, fare clic su «Ulteriori informazioni», poi su «Esegui comunque». Se macOS lo blocca, consentirlo in Impostazioni di Sistema, «Privacy e sicurezza».

L'installazione aggiunge i suoi hook a `~/.claude/settings.json` dopo averne fatto una copia, e crea il comando `clawd-rp`. Una nuova versione si installa sopra la precedente senza perdere le impostazioni. L'app non si aggiorna mai da sola.

Se la scheda non compare, attivare la condivisione dell'attività nelle impostazioni di Discord, poi controllare `clawd-rp status`.

## Comandi

| Comando | Effetto |
| --- | --- |
| `clawd-rp gif` | apre la galleria nel browser |
| `clawd-rp gif <id>` | sceglie una GIF |
| `clawd-rp hide [cartella]` | nasconde il nome di un progetto |
| `clawd-rp show [cartella]` | mostra di nuovo quel nome |
| `clawd-rp status` | mostra lo stato di Discord, delle sessioni e della scheda |
| `clawd-rp stop` | cancella la scheda fino alla prossima azione di Claude Code |
| `clawd-rp uninstall` | rimuove lo strumento e i suoi hook, conserva le impostazioni |

Per rimuovere tutto, fare clic su «Disinstalla» nelle impostazioni dell'app. App, comando, hook e copia di Node.js vengono rimossi; le impostazioni restano in `~/.clawd-rp`. `clawd-rp uninstall` fa lo stesso da un terminale, tranne per l'app.

## Compilazione

Requisiti: macOS 14, Windows 10 o un Linux recente con `libwebkit2gtk-4.1-dev`, Node.js 22 e Rust.

```sh
app/build-installer.sh        # macOS
app/build-installer-linux.sh  # Linux
```

```powershell
powershell -ExecutionPolicy Bypass -File app\build-installer.ps1
```

Il risultato è in `app/target`. `app/build.sh` e `app/build.ps1` compilano solo l'app; lo strumento si installa poi con `node bin/clawd-rp.js install --app-id <id>`.

```sh
node --test
cargo test --manifest-path app/Cargo.toml
```

I test usano un finto Discord e una cartella personale temporanea: non toccano né Discord né le impostazioni. `src` e `bin` contengono lo strumento, `app` contiene l'app e `shared` contiene le GIF, i testi e il font usati da entrambi. GitHub Actions ripete i test su Windows e Linux e vi compila l'app; [le differenze tra i tre sistemi](../systems.md) sono descritte a parte (in inglese).

## Tecnologie

Rust, tao, wry, Node.js senza dipendenze, hook di Claude Code, Discord IPC.

## Licenze

Codice sorgente sotto [PolyForm Noncommercial 1.0.0](../../LICENSE.md): uso, modifica e ridistribuzione liberi, escluso qualsiasi uso commerciale. Copyright Zoltex.

Font [SN Pro, Hanken Grotesk e Overpass Mono](../../licenses/fonts.txt) sotto SIL Open Font License 1.1. Icone di riserva [Material Design](../../licenses/material-icons.txt) sotto licenza Apache 2.0. L'app e il programma di installazione contengono [librerie Rust](../../licenses/rust.txt), ciascuna con la propria licenza. Le icone di Discord non sono in questo repository: l'app le legge dalla cache di Discord su Mac e mostra le icone di riserva su Windows e Linux.

Clawd e Claude appartengono ad Anthropic. Le GIF e l'icona sono creazioni di fan non ufficiali, che la licenza del codice non copre. L'idea di sei GIF viene da [Claude-Mascot-Style-Gallery](https://github.com/henrik-thevibe/Claude-Mascot-Style-Gallery). Discord è un marchio di Discord Inc. Questo progetto non ha alcun legame con Anthropic né con Discord.
