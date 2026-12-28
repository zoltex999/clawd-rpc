<div align="center">

<a href="../../README.md"><img src="../languages/en.svg" width="10.46%" alt="English"></a><a href="fr.md"><img src="../languages/fr.svg" width="11.08%" alt="Français"></a><a href="de.md"><img src="../languages/de.svg" width="11.0%" alt="Deutsch"></a><a href="es.md"><img src="../languages/es.svg" width="10.82%" alt="Español"></a><a href="it.md"><img src="../languages/it.svg" width="10.55%" alt="Italiano"></a><a href="pt.md"><img src="../languages/pt.svg" width="12.5%" alt="Português"></a><a href="nl.md"><img src="../languages/nl.svg" width="13.39%" alt="Nederlands"></a><a href="pl.md"><img src="../languages/pl.svg" width="9.49%" alt="Polski"></a><a href="ja.md"><img src="../languages/ja.svg" width="9.66%" alt="日本語"></a>

<br>

<img src="../icon.svg" width="96" alt="Значок Clawd RPC">

# Clawd RPC

**Активность Claude Code в Discord для macOS, Windows и Linux**

Показывает проект, текущее действие, модель и прошедшее время и следит за каждой сессией в реальном времени. Без сервера и токена Discord: всё происходит на компьютере.

![Version](https://img.shields.io/badge/version-1.13.0-D97757)
![macOS 14+](https://img.shields.io/badge/macOS-14%2B-000000?logo=apple&logoColor=white)
![Windows 10+](https://img.shields.io/badge/Windows-10%2B-0078D4)
![Linux](https://img.shields.io/badge/Linux-beta-FCC624?logo=linux&logoColor=black)
![Rust](https://img.shields.io/badge/Rust-2024-B7410E?logo=rust&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)
[![License](https://img.shields.io/badge/license-PolyForm%20NC-lightgrey)](../../LICENSE.md)

<br>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/mac-ru.svg" height="46" alt="Установить на Mac"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/windows-ru.svg" height="46" alt="Установить на Windows"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/linux-ru.svg" height="46" alt="Установить на Linux"></a>
<br><br>

<img src="../screenshots/ru.webp" width="100%" alt="Окно Clawd RPC: слева предпросмотр карточки Discord и настройки, справа галерея GIF с Clawd">

</div>

---

## Возможности

<table>
<tr><td width="56" align="center"><img src="../icons/library.svg" width="32" alt=""></td><td><b>65 GIF с Clawd</b><br>Наскальная живопись, вышитая нашивка, вязаная шерсть, костёр… Поиск находит GIF по названию.</td></tr>
<tr><td width="56" align="center"><img src="../icons/card.svg" width="32" alt=""></td><td><b>Карточка на выбор</b><br>Проект, текущее действие, модель и прошедшее время показываются или скрываются по отдельности, с точным предпросмотром перед отправкой.</td></tr>
<tr><td width="56" align="center"><img src="../icons/sessions.svg" width="32" alt=""></td><td><b>Сессия на выбор</b><br>Карточка следует за самой новой сессией или за выбранной в приложении. Она также может показывать число открытых сессий.</td></tr>
<tr><td width="56" align="center"><img src="../icons/activity.svg" width="32" alt=""></td><td><b>Тип активности</b><br>Играет, Слушает или Смотрит, с теми же значками, что и в Discord на Mac.</td></tr>
<tr><td width="56" align="center"><img src="../icons/link.svg" width="32" alt=""></td><td><b>Кнопки</b><br>До двух кнопок с текстом и ссылкой. Discord показывает их только другим, но не тому, кто их добавил.</td></tr>
<tr><td width="56" align="center"><img src="../icons/random.svg" width="32" alt=""></td><td><b>Случайный GIF</b><br>GIF меняется с каждой сессией Claude Code или каждые 5, 15 или 30 минут, из всей галереи или из плейлиста.</td></tr>
<tr><td width="56" align="center"><img src="../icons/pause.svg" width="32" alt=""></td><td><b>Автопауза</b><br>Карточка исчезает после 5, 15 или 30 минут без активности и возвращается при следующем действии.</td></tr>
<tr><td width="56" align="center"><img src="../icons/hidden.svg" width="32" alt=""></td><td><b>Скрытые проекты</b><br>Название проекта можно заменить на «Закрытый проект», включая вложенные папки.</td></tr>
<tr><td width="56" align="center"><img src="../icons/compact.svg" width="32" alt=""></td><td><b>Компактный режим</b><br>Небольшое окно в одну колонку с лентой GIF. Приложение также может открываться при запуске системы.</td></tr>
<tr><td width="56" align="center"><img src="../icons/globe.svg" width="32" alt=""></td><td><b>Десять языков</b><br>Английский, французский, немецкий, испанский, итальянский, португальский, русский, нидерландский, польский и японский.</td></tr>
</table>

## Конфиденциальность

<img src="../icons/lock.svg" width="32" alt="" align="left">

Никаких серверов, рекламы и телеметрии. Сообщения, содержимое инструментов и ответы Claude никогда не передаются, не сохраняются и не показываются. Единственный сетевой запрос загружает GIF с zoltex.dev; карточка идёт через приложение Discord, открытое на компьютере. Настройки остаются в `~/.clawd-rp`.

## Установка

Нужны Discord и Claude Code. Всё остальное установщик приносит сам, без прав администратора: приложение, инструмент, собственную копию Node.js и, в Windows, WebView2, если его нет.

**macOS** (процессор Apple): скачать [Clawd-RPC-Installer-Mac.zip](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Mac.zip), распаковать, открыть `Clawd RPC Installer` и нажать «Установить». Приложение окажется в папке «Программы».

**Windows**: скачать [Clawd-RPC-Installer-Windows.exe](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Windows.exe), открыть и нажать «Установить». Приложение появится в меню «Пуск».

**Linux** (бета, 64-разрядный Intel или AMD): скачать [Clawd-RPC-Installer-Linux.tar.gz](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Linux.tar.gz), распаковать, запустить `./install.sh` в терминале, открытом в этой папке, и нажать «Установить». Нужен WebKitGTK 4.1: если его нет, скрипт подскажет команду для установки. Приложение появится в меню приложений.

Установщик не подписан. Если Windows показывает предупреждение, нажать «Подробнее», затем «Выполнить в любом случае». Если macOS его блокирует, разрешить запуск в Системных настройках, раздел «Конфиденциальность и безопасность».

Установка добавляет свои хуки в `~/.claude/settings.json`, предварительно сделав копию файла, и создаёт команду `clawd-rp`. Новая версия устанавливается поверх старой без потери настроек. Приложение никогда не обновляется само.

Если карточка не появляется, включить показ активности в настройках Discord, затем посмотреть `clawd-rp status`.

## Команды

| Команда | Действие |
| --- | --- |
| `clawd-rp gif` | открывает галерею в браузере |
| `clawd-rp gif <id>` | выбирает GIF |
| `clawd-rp hide [папка]` | скрывает название проекта |
| `clawd-rp show [папка]` | снова показывает это название |
| `clawd-rp status` | показывает состояние Discord, сессий и карточки |
| `clawd-rp stop` | убирает карточку до следующего действия Claude Code |
| `clawd-rp uninstall` | удаляет инструмент и его хуки, сохраняет настройки |

Чтобы удалить всё, нажать «Удалить» в настройках приложения. Удаляются приложение, команда, хуки и копия Node.js; настройки остаются в `~/.clawd-rp`. `clawd-rp uninstall` делает то же самое из терминала, но не удаляет приложение.

## Сборка

Требования: macOS 14, Windows 10 или свежий Linux с `libwebkit2gtk-4.1-dev`, Node.js 22 и Rust.

```sh
app/build-installer.sh        # macOS
app/build-installer-linux.sh  # Linux
```

```powershell
powershell -ExecutionPolicy Bypass -File app\build-installer.ps1
```

Результат находится в `app/target`. `app/build.sh` и `app/build.ps1` собирают только приложение; инструмент тогда устанавливается командой `node bin/clawd-rp.js install --app-id <id>`.

```sh
node --test
cargo test --manifest-path app/Cargo.toml
```

Тесты используют поддельный Discord и временную домашнюю папку: они не затрагивают ни Discord, ни настройки. В `src` и `bin` лежит инструмент, в `app` — приложение, а в `shared` — GIF, тексты и шрифт, общие для обоих. GitHub Actions повторяет тесты в Windows и Linux и собирает там приложение; [различия между тремя системами](../systems.md) описаны отдельно (на английском).

## Технологии

Rust, tao, wry, Node.js без зависимостей, хуки Claude Code, Discord IPC.

## Лицензии

Исходный код под лицензией [PolyForm Noncommercial 1.0.0](../../LICENSE.md): использование, изменение и распространение свободны, кроме любого коммерческого использования. Copyright Zoltex.

Шрифты [SN Pro, Hanken Grotesk и Overpass Mono](../../licenses/fonts.txt) под лицензией SIL Open Font License 1.1. Запасные значки [Material Design](../../licenses/material-icons.txt) под лицензией Apache 2.0. Приложение и установщик содержат [библиотеки Rust](../../licenses/rust.txt), каждая под своей лицензией. Значков Discord в этом репозитории нет: на Mac приложение читает их из кэша Discord, а в Windows и Linux показывает запасные.

Clawd и Claude принадлежат Anthropic. GIF и значок — неофициальные фанатские работы, на которые лицензия кода не распространяется. Идея шести GIF взята из [Claude-Mascot-Style-Gallery](https://github.com/henrik-thevibe/Claude-Mascot-Style-Gallery). Discord — товарный знак Discord Inc. Этот проект никак не связан ни с Anthropic, ни с Discord.
