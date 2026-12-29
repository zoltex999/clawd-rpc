<div align="center">

<a href="../../README.md"><img src="../languages/en.svg" width="10.43%" alt="English"></a><a href="fr.md"><img src="../languages/fr.svg" width="11.04%" alt="Français"></a><a href="de.md"><img src="../languages/de.svg" width="10.96%" alt="Deutsch"></a><a href="it.md"><img src="../languages/it.svg" width="10.51%" alt="Italiano"></a><a href="pt.md"><img src="../languages/pt.svg" width="12.46%" alt="Português"></a><a href="ru.md"><img src="../languages/ru.svg" width="11.13%" alt="Русский"></a><a href="nl.md"><img src="../languages/nl.svg" width="13.34%" alt="Nederlands"></a><a href="pl.md"><img src="../languages/pl.svg" width="9.45%" alt="Polski"></a><a href="ja.md"><img src="../languages/ja.svg" width="9.63%" alt="日本語"></a>

<br>

<img src="../icon.svg" width="96" alt="Icono de Clawd RPC">

# Clawd RPC

**La actividad de Claude Code en Discord para macOS, Windows y Linux**

Muestra el proyecto, la acción actual, el modelo y el tiempo transcurrido, y sigue cada sesión en directo. Sin servidor ni token de Discord: todo ocurre en el ordenador.

![Version](https://img.shields.io/badge/version-1.13.1-D97757)
![macOS 14+](https://img.shields.io/badge/macOS-14%2B-000000?logo=apple&logoColor=white)
![Windows 10+](https://img.shields.io/badge/Windows-10%2B-0078D4)
![Linux](https://img.shields.io/badge/Linux-beta-FCC624?logo=linux&logoColor=black)
![Rust](https://img.shields.io/badge/Rust-2024-B7410E?logo=rust&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)
[![License](https://img.shields.io/badge/license-PolyForm%20NC-lightgrey)](../../LICENSE.md)

<br>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/mac-es.svg" height="46" alt="Instalar en Mac"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/windows-es.svg" height="46" alt="Instalar en Windows"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/linux-es.svg" height="46" alt="Instalar en Linux"></a>
<br><br>

<img src="../screenshots/es.webp" width="100%" alt="La ventana de Clawd RPC: vista previa de la tarjeta de Discord y ajustes a la izquierda, galería de GIF de Clawd a la derecha">

</div>

---

## Funciones

<table>
<tr><td width="56" align="center"><img src="../icons/library.svg" width="32" alt=""></td><td><b>65 GIF de Clawd</b><br>Pintura rupestre, parche bordado, lana tejida, hoguera… La búsqueda encuentra un GIF por su nombre.</td></tr>
<tr><td width="56" align="center"><img src="../icons/card.svg" width="32" alt=""></td><td><b>Tarjeta a medida</b><br>Proyecto, acción actual, modelo y tiempo transcurrido se muestran u ocultan uno a uno, con una vista previa fiel antes del envío.</td></tr>
<tr><td width="56" align="center"><img src="../icons/sessions.svg" width="32" alt=""></td><td><b>Sesión a elegir</b><br>La tarjeta sigue la sesión más reciente o la elegida en la app. También puede mostrar cuántas hay abiertas.</td></tr>
<tr><td width="56" align="center"><img src="../icons/activity.svg" width="32" alt=""></td><td><b>Tipo de actividad</b><br>Juega, Escucha o Mira, con los mismos iconos que Discord en Mac.</td></tr>
<tr><td width="56" align="center"><img src="../icons/link.svg" width="32" alt=""></td><td><b>Botones</b><br>Hasta dos botones con un texto y un enlace. Discord solo los muestra a los demás, nunca a quien los pone.</td></tr>
<tr><td width="56" align="center"><img src="../icons/random.svg" width="32" alt=""></td><td><b>GIF al azar</b><br>El GIF cambia con cada sesión de Claude Code, o cada 5, 15 o 30 minutos, entre toda la galería o una playlist.</td></tr>
<tr><td width="56" align="center"><img src="../icons/pause.svg" width="32" alt=""></td><td><b>Pausa auto</b><br>La tarjeta desaparece tras 5, 15 o 30 minutos sin actividad y vuelve con la siguiente acción.</td></tr>
<tr><td width="56" align="center"><img src="../icons/hidden.svg" width="32" alt=""></td><td><b>Proyectos ocultos</b><br>El nombre de un proyecto se puede sustituir por «Proyecto privado», subcarpetas incluidas.</td></tr>
<tr><td width="56" align="center"><img src="../icons/compact.svg" width="32" alt=""></td><td><b>App reducida</b><br>Una ventana pequeña de una columna, con los GIF en una tira. La app también se puede abrir al iniciar el sistema.</td></tr>
<tr><td width="56" align="center"><img src="../icons/globe.svg" width="32" alt=""></td><td><b>Diez idiomas</b><br>Inglés, francés, alemán, español, italiano, portugués, ruso, neerlandés, polaco y japonés.</td></tr>
</table>

## Privacidad

<img src="../icons/lock.svg" width="32" alt="" align="left">

Sin servidor, sin publicidad y sin telemetría. Los mensajes, el contenido de las herramientas y las respuestas de Claude nunca se envían, guardan ni muestran. La única petición de red carga los GIF desde zoltex.dev; la tarjeta pasa por la app de Discord abierta en el ordenador. Los ajustes se quedan en `~/.clawd-rp`.

## Instalación

Hacen falta Discord y Claude Code. El instalador trae todo lo demás, sin permisos de administrador: la app, la herramienta, su propia copia de Node.js y, en Windows, WebView2 si falta.

**macOS** (chip de Apple): descargar [Clawd-RPC-Installer-Mac.zip](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Mac.zip), descomprimirlo, abrir `Clawd RPC Installer` y hacer clic en Instalar. La app va a Aplicaciones.

**Windows**: descargar [Clawd-RPC-Installer-Windows.exe](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Windows.exe), abrirlo y hacer clic en Instalar. La app aparece en el menú Inicio.

**Linux** (beta, Intel o AMD de 64 bits): descargar [Clawd-RPC-Installer-Linux.tar.gz](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Linux.tar.gz), descomprimirlo, ejecutar `./install.sh` en un terminal abierto en esa carpeta y hacer clic en Instalar. Hace falta WebKitGTK 4.1: si no está, el script indica el comando que lo añade. La app aparece en el menú de aplicaciones.

El instalador no está firmado. Si Windows avisa, hacer clic en «Más información» y luego en «Ejecutar de todas formas». Si macOS lo bloquea, permitirlo en Ajustes del Sistema, «Privacidad y seguridad».

La instalación añade sus hooks a `~/.claude/settings.json` después de hacer una copia, y crea el comando `clawd-rp`. Una versión nueva se instala encima de la anterior sin perder los ajustes. La app nunca se actualiza sola.

Si la tarjeta no aparece, activar la opción de compartir la actividad en los ajustes de Discord y consultar `clawd-rp status`.

## Comandos

| Comando | Efecto |
| --- | --- |
| `clawd-rp gif` | abre la galería en el navegador |
| `clawd-rp gif <id>` | elige un GIF |
| `clawd-rp hide [carpeta]` | oculta el nombre de un proyecto |
| `clawd-rp show [carpeta]` | vuelve a mostrar ese nombre |
| `clawd-rp status` | muestra el estado de Discord, las sesiones y la tarjeta |
| `clawd-rp stop` | borra la tarjeta hasta la próxima acción de Claude Code |
| `clawd-rp uninstall` | quita la herramienta y sus hooks, conserva los ajustes |

Para quitarlo todo, hacer clic en «Desinstalar» en los ajustes de la app. Se quitan la app, el comando, los hooks y la copia de Node.js; los ajustes se quedan en `~/.clawd-rp`. `clawd-rp uninstall` hace lo mismo desde un terminal, salvo con la app.

## Compilación

Requisitos: macOS 14, Windows 10 o un Linux reciente con `libwebkit2gtk-4.1-dev`, Node.js 22 y Rust.

```sh
app/build-installer.sh        # macOS
app/build-installer-linux.sh  # Linux
```

```powershell
powershell -ExecutionPolicy Bypass -File app\build-installer.ps1
```

El resultado está en `app/target`. `app/build.sh` y `app/build.ps1` compilan solo la app; la herramienta se instala entonces con `node bin/clawd-rp.js install --app-id <id>`.

```sh
node --test
cargo test --manifest-path app/Cargo.toml
```

Las pruebas usan un Discord falso y una carpeta personal temporal: no tocan ni Discord ni los ajustes. `src` y `bin` contienen la herramienta, `app` contiene la app y `shared` contiene los GIF, los textos y la fuente que usan ambas. GitHub Actions repite las pruebas en Windows y Linux y compila allí la app; [las diferencias entre los tres sistemas](../systems.md) se describen aparte (en inglés).

## Tecnología

Rust, tao, wry, Node.js sin dependencias, hooks de Claude Code, Discord IPC.

## Licencias

Código fuente bajo [PolyForm Noncommercial 1.0.0](../../LICENSE.md): uso, modificación y redistribución libres, salvo cualquier uso comercial. Copyright Zoltex.

Fuentes [SN Pro, Hanken Grotesk y Overpass Mono](../../licenses/fonts.txt) bajo SIL Open Font License 1.1. Iconos de reserva de [Material Design](../../licenses/material-icons.txt) bajo licencia Apache 2.0. La app y el instalador contienen [bibliotecas de Rust](../../licenses/rust.txt), cada una con su propia licencia. Los iconos de Discord no están en este repositorio: la app los lee de la caché de Discord en Mac y muestra los iconos de reserva en Windows y Linux.

Clawd y Claude pertenecen a Anthropic. Los GIF y el icono son creaciones de fan no oficiales, que la licencia del código no cubre. La idea de seis GIF viene de [Claude-Mascot-Style-Gallery](https://github.com/henrik-thevibe/Claude-Mascot-Style-Gallery). Discord es una marca de Discord Inc. Este proyecto no tiene ninguna relación con Anthropic ni con Discord.
