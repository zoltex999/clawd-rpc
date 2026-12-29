const { base, gifs } = __GALLERY__;
const languages = __LANGUAGES__;
const flags = {
  en: `<clipPath id="uk"><path d="M30 20h30v20zv20H0zH0V0zV0h30z"/></clipPath><path fill="#012169" d="M0 0h60v40H0z"/><path stroke="#fff" stroke-width="8" d="M0 0l60 40M60 0L0 40"/><path stroke="#c8102e" stroke-width="5.3" clip-path="url(#uk)" d="M0 0l60 40M60 0L0 40"/><path stroke="#fff" stroke-width="13.3" d="M30 0v40M0 20h60"/><path stroke="#c8102e" stroke-width="8" d="M30 0v40M0 20h60"/>`,
  fr: `<path fill="#fff" d="M0 0h60v40H0z"/><path fill="#002654" d="M0 0h20v40H0z"/><path fill="#ce1126" d="M40 0h20v40H40z"/>`,
  de: `<path d="M0 0h60v14H0z"/><path fill="#d00" d="M0 13.3h60v14H0z"/><path fill="#ffce00" d="M0 26.7h60V40H0z"/>`,
  es: `<path fill="#aa151b" d="M0 0h60v40H0z"/><path fill="#f1bf00" d="M0 10h60v20H0z"/><path fill="#aa151b" d="M14 15h9v6.5a4.5 4.5 0 0 1-9 0zM15 11.5h7l-1 2.5h-5z"/><path fill="#fff" d="M18.5 16.5H21v4h-2.5z"/><path fill="#8a8a8a" d="M10.5 15h2v11h-2zM24.5 15h2v11h-2z"/>`,
  it: `<path fill="#fff" d="M0 0h60v40H0z"/><path fill="#009246" d="M0 0h20v40H0z"/><path fill="#ce2b37" d="M40 0h20v40H40z"/>`,
  pt: `<path fill="#d80027" d="M0 0h60v40H0z"/><path fill="#060" d="M0 0h24v40H0z"/><circle cx="24" cy="20" r="8.5" fill="#ffda44"/><path fill="#d80027" d="M19 14.5h10V21a5 5 0 0 1-10 0z"/><path fill="#fff" d="M21 16.5h6V21a3 3 0 0 1-6 0z"/><path fill="#0052b4" d="M23 17.5h2v5h-2zM21.5 19h5v2h-5z"/>`,
  ru: `<path fill="#fff" d="M0 0h60v14H0z"/><path fill="#0039a6" d="M0 13.3h60v14H0z"/><path fill="#d52b1e" d="M0 26.7h60V40H0z"/>`,
  nl: `<path fill="#ae1c28" d="M0 0h60v14H0z"/><path fill="#fff" d="M0 13.3h60v14H0z"/><path fill="#21468b" d="M0 26.7h60V40H0z"/>`,
  pl: `<path fill="#fff" d="M0 0h60v20H0z"/><path fill="#dc143c" d="M0 20h60v20H0z"/>`,
  ja: `<path fill="#fff" d="M0 0h60v40H0z"/><circle cx="30" cy="20" r="12" fill="#bc002d"/>`,
};
const icons = {
  playing: "m21.58 16.09-1.09-7.66A3.996 3.996 0 0 0 16.53 5H7.47C5.48 5 3.79 6.46 3.51 8.43l-1.09 7.66a2.545 2.545 0 0 0 4.32 2.16L9 16h6l2.25 2.25c.48.48 1.13.75 1.8.75 1.56 0 2.75-1.37 2.53-2.91zM11 11H9v2H8v-2H6v-1h2V8h1v2h2v1zm4-1c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2 3c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z",
  listening: "M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z",
  watching: "M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 1.99-.9 1.99-2L23 5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z",
};
const EXAMPLE_AGE = 754_000;
const AFTER_RESIZE = 120;
const EDGE = 5;
const { system } = document.documentElement.dataset;
const isMac = system === "macos";
const find = (selector) => document.querySelector(selector);
const gallery = find("#gallery");
const search = find("#search");
const dialog = find("#settings-dialog");
const update = find("#update");
const folds = [...document.querySelectorAll(".fold")];
const randomFold = find("#random-fold");
const reel = find("#reel");
const removal = find("#uninstall-dialog");
const links = [...document.querySelectorAll(".link")];
const random = find("#random");
const startup = find("#startup");
const compact = find("#compact");
const pauses = [...document.querySelectorAll("#pause input")];
const rhythms = [...document.querySelectorAll("#every input")];
const parts = [...document.querySelectorAll("#parts input, #sessions-menu [name=sessions]")];
const urls = new Map();
const opened = Date.now();
let language = null;
let saved = null;
let draft = null;
let latest = null;
let start = null;
let notice = null;
let isWaiting = false;

const send = (message) => window.ipc.postMessage(JSON.stringify(message));
const simplify = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const say = (key, value) => languages[language].text[key].replace("{}", () => value);
const pad = (buttons) => [0, 1].map((index) => ({ label: "", url: "", ...buttons[index] }));
const pick = ({ gif, show, activity, buttons, random, every, playlist, pause, session }) =>
  structuredClone({ gif, show, activity, buttons: pad(buttons), random, every, playlist, pause, session });
const isChanged = () => JSON.stringify(draft) !== JSON.stringify(pick(saved));

function edit(change) {
  if (!draft) return;
  change(draft);
  notice = null;
  render();
}

function choose(id) {
  edit((next) => {
    if (!next.random) next.gif = id;
    else if (next.playlist.includes(id)) next.playlist = next.playlist.filter((other) => other !== id);
    else next.playlist.push(id);
  });
}

const tiles = gifs.map((id) => {
  const tile = document.createElement("button");
  const image = document.createElement("img");
  urls.set(id, `${base}/${id}.gif`);
  tile.type = "button";
  tile.dataset.id = id;
  image.alt = "";
  image.loading = "lazy";
  image.src = urls.get(id);
  tile.append(image, document.createElement("span"));
  tile.addEventListener("click", () => choose(id));
  gallery.append(tile);
  return tile;
});

const exampleGif = tiles[Math.floor(Math.random() * tiles.length)].dataset.id;

for (const [code, { name }] of Object.entries(languages)) {
  const label = document.createElement("label");
  const input = document.createElement("input");
  label.lang = code;
  input.type = "radio";
  input.name = "language";
  input.value = code;
  input.addEventListener("change", () => send({ type: "language", code }));
  label.innerHTML = `<svg viewBox="0 0 60 40" aria-hidden="true">${flags[code]}</svg>`;
  label.prepend(input);
  label.append(name);
  find("#languages").append(label);
}

function translate(code) {
  if (code === language) return;
  language = code;
  document.documentElement.lang = code;
  for (const node of document.querySelectorAll("[data-text]")) node.textContent = say(node.dataset.text);
  for (const node of document.querySelectorAll("[data-label]")) node.ariaLabel = say(node.dataset.label);
  for (const node of document.querySelectorAll("[data-title]")) node.title = say(node.dataset.title);
  for (const input of [...pauses, ...rhythms]) {
    const none = say(input.name === "every" ? "eachSession" : "never");
    input.nextSibling.textContent = input.value === "0" ? none : say("minutes", input.value);
  }
  for (const tile of tiles) tile.title = tile.lastChild.textContent = languages[code].gifs[tile.dataset.id];
  for (const input of document.querySelectorAll("#languages input")) input.checked = input.value === code;
  links.forEach((link, index) => {
    const [label, url] = link.querySelectorAll("input");
    label.placeholder = say("buttonLabel");
    url.placeholder = say("buttonUrl");
    for (const field of [label, url]) field.ariaLabel = `${say("buttonNumber", index + 1)}, ${field.placeholder}`;
  });
  search.placeholder = say("search");
  search.ariaLabel = say("search");
  if (search.value) filter();
}

function markGifs(chosen, shown) {
  for (const tile of tiles) tile.setAttribute("aria-pressed", chosen.includes(tile.dataset.id));
  if (find("#card img").src !== urls.get(shown)) find("#card img").src = urls.get(shown);
}

function setTabStop(target) {
  const shown = tiles.filter((tile) => !tile.hidden);
  const stop = target ?? shown.find((tile) => tile.dataset.id === draft?.gif) ?? shown[0];
  for (const tile of tiles) tile.tabIndex = tile === stop ? 0 : -1;
}

function tellTime() {
  const seconds = Math.max(0, Math.floor((Date.now() - start) / 1000));
  const pad = (value) => String(value).padStart(2, "0");
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const clock = `${hours ? `${hours}:${pad(minutes)}` : minutes}:${pad(seconds % 60)}`;
  find("#time").hidden = !start;
  find("#time span").textContent = clock;
}

function shownSession() {
  const { sessions } = latest.status;
  return sessions.find(({ id }) => id === draft.session) ?? sessions[0];
}

function explain({ discord, sessions }) {
  const session = shownSession();
  if (!saved.connected) return "disconnected";
  if (!sessions.length) return "noSession";
  if (session?.paused) return "paused";
  return discord ? null : "discordClosed";
}

function showProblem(text) {
  find("#problem").textContent = text ?? "";
  find("#problem").hidden = !text;
}

function showFields() {
  links.forEach((link, index) => {
    for (const field of link.querySelectorAll("input")) {
      const text = draft.buttons[index][field.name];
      if (field.value !== text) field.value = text;
    }
  });
}

function showPlaylist() {
  const { random: isRandom, playlist } = draft;
  const shown = [...reel.children].map((item) => item.dataset.id);
  random.checked = isRandom;
  if (!isRandom) unfold(randomFold, false);
  for (const input of rhythms) input.checked = Number(input.value) === draft.every;
  find("#playlist").classList.toggle("empty", playlist.length === 0);
  for (const item of [...reel.children]) if (!playlist.includes(item.dataset.id)) item.remove();
  for (const id of playlist.filter((id) => !shown.includes(id))) {
    const item = document.createElement("button");
    const image = document.createElement("img");
    item.type = "button";
    item.dataset.id = id;
    image.alt = "";
    image.src = urls.get(id);
    item.append(image);
    item.addEventListener("click", () => choose(id));
    reel.append(item);
    item.scrollIntoView({ block: "nearest", inline: "end" });
  }
  for (const item of reel.children) item.title = item.ariaLabel = languages[language].gifs[item.dataset.id];
}

function addSession(id) {
  const label = document.createElement("label");
  const input = document.createElement("input");
  label.dataset.id = id;
  input.type = "radio";
  input.name = "session";
  input.addEventListener("change", () => edit((next) => (next.session = id || null)));
  label.append(input, document.createElement("span"), document.createElement("span"));
  return label;
}

function showSessions() {
  const { sessions } = latest.status;
  const chosen = sessions.find(({ id }) => id === draft.session);
  const clock = new Intl.DateTimeFormat(language, { hour: "2-digit", minute: "2-digit" });
  const list = find("#sessions");
  const rows = new Map([...list.children].map((row) => [row.dataset.id, row]));
  const choices = [{ id: "", project: say("automatic") }, ...sessions.toSorted((one, other) => one.start - other.start)];
  find("#shown").textContent = chosen?.project ?? say("automatic");
  choices.forEach(({ id, project, action, start }, index) => {
    const row = rows.get(id) ?? addSession(id);
    const [input, name, detail] = row.children;
    name.textContent = project;
    detail.textContent = id && `${action} · ${clock.format(start)}`;
    if (list.children[index] !== row) list.insertBefore(row, list.children[index] ?? null);
    input.checked = id === (chosen?.id ?? "");
    rows.delete(id);
  });
  for (const row of rows.values()) row.remove();
}

function render() {
  const { gif, show, activity: type, buttons } = draft;
  const { status } = latest;
  const session = shownSession() ?? {
    project: say("exampleProject"),
    action: say("read"),
    model: "Opus 5.6",
    start: opened - EXAMPLE_AGE,
    gif: exampleGif,
  };
  const activity = [show.action && session.action, show.model && session.model].filter(Boolean).join(" · ");
  const count = show.sessions && status.sessions.length > 1 && say("sessionCount", status.sessions.length);
  const place = [show.project && session.project, count].filter(Boolean).join(" · ");
  const [details = "", state = ""] = [place, activity].filter(Boolean);
  const { playlist } = draft;
  const turning = playlist.length && !playlist.includes(session.gif) ? playlist[0] : session.gif;
  markGifs(draft.random ? playlist : [gif], draft.random ? turning : gif);
  showPlaylist();
  showSessions();
  for (const input of pauses) input.checked = Number(input.value) === draft.pause;
  for (const part of parts) part.checked = show[part.name];
  for (const input of document.querySelectorAll("#activity input")) input.checked = input.value === type;
  find("#head").textContent = say(`${type}Head`);
  find("#time path").setAttribute("d", icons[type]);
  find("#links").replaceChildren(
    ...buttons.filter(({ label }) => label.trim()).map(({ label }) => {
      const link = document.createElement("span");
      link.textContent = label;
      return link;
    }),
  );
  find("#panel").style.setProperty("--links", find("#links").childElementCount);
  find("#details").textContent = details;
  find("#state").textContent = state;
  start = show.time ? session.start : null;
  tellTime();
  find("#preview").classList.toggle("off", !saved.connected || Boolean(session.paused));
  find("#connect").disabled = saved.connected;
  find("#disconnect").disabled = !saved.connected;
  showProblem(saved.installed ? notice : say("notInstalled"));
}

function confirmUpdate(status) {
  const reason = explain(status);
  notice = reason && say(reason);
  if (reason) return;
  update.classList.add("done");
  setTimeout(() => update.classList.remove("done"), 1400);
}

function showChosen() {
  tiles.find((tile) => tile.dataset.id === draft.gif).scrollIntoView({ block: "center", inline: "center" });
}

function shrink(isCompact) {
  compact.checked = isCompact;
  if (document.body.classList.contains("compact") === isCompact) return;
  document.body.classList.toggle("compact", isCompact);
  document.body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out" });
  setTimeout(showChosen, AFTER_RESIZE);
}

function reveal() {
  document.body.classList.remove("loading");
  for (const part of document.querySelectorAll("aside, main")) {
    part.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
  }
}

function sayGoodbye() {
  find("#uninstall-hint").textContent = say("uninstalled");
  find("#confirm").hidden = true;
  find("#cancel").textContent = say("close");
  find("#cancel").disabled = false;
  find("#cancel").focus();
}

function receive(state) {
  if (state.isRemoved) {
    sayGoodbye();
    return;
  }
  const { settings, error } = state;
  if (document.body.classList.contains("loading")) reveal();
  translate(settings?.language ?? language);
  if (!settings) {
    showProblem(say(error.text, error.detail));
    return;
  }
  const isFirst = !saved;
  const keepsDraft = !isFirst && isChanged();
  latest = state;
  saved = settings;
  if (!keepsDraft) draft = pick(settings);
  if (error) notice = say(error.text, error.detail);
  else if (isWaiting) confirmUpdate(state.status);
  isWaiting = false;
  startup.checked = state.startup;
  Object.assign(icons, state.icons);
  shrink(settings.compact);
  if (error) {
    dialog.close();
    removal.close();
  }
  showFields();
  render();
  if (!isFirst) return;
  setTabStop();
  showChosen();
  setInterval(tellTime, 1000);
}

function filter() {
  const wanted = simplify(search.value.trim());
  for (const tile of tiles) {
    const names = `${tile.textContent}\n${languages.en.gifs[tile.dataset.id]}`;
    tile.hidden = !simplify(names).includes(wanted);
  }
  const isEmpty = tiles.every((tile) => tile.hidden);
  find("#empty").hidden = !isEmpty;
  find("#empty").textContent = isEmpty ? say("noResult", search.value.trim()) : "";
  gallery.scrollTo(0, 0);
  setTabStop();
}

for (const part of parts) {
  part.addEventListener("change", () => {
    edit((next) => (next.show[part.name] = part.checked));
  });
}

for (const input of document.querySelectorAll("#activity input")) {
  input.addEventListener("change", () => edit((next) => (next.activity = input.value)));
}

function randomize(isRandom) {
  edit((next) => (next.random = isRandom));
  unfold(randomFold, isRandom);
}

random.addEventListener("change", () => randomize(random.checked));

randomFold.addEventListener("click", () => {
  if (draft?.random) unfold(randomFold, randomFold.ariaExpanded !== "true");
  else if (draft) randomize(true);
});

for (const input of rhythms) {
  input.addEventListener("change", () => edit((next) => (next.every = Number(input.value))));
}

find("#clear").addEventListener("click", () => edit((next) => (next.playlist = [])));

for (const input of pauses) {
  input.addEventListener("change", () => edit((next) => (next.pause = Number(input.value))));
}

compact.addEventListener("change", () => {
  dialog.close();
  send({ type: "compact", enabled: compact.checked });
});

startup.addEventListener("change", () => send({ type: "startup", enabled: startup.checked }));

function readUrl(text) {
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    const isAddress = url.hostname.includes(".") && !url.username && url.href.length <= 512;
    return isAddress ? url.href : null;
  } catch {
    return null;
  }
}

function unfold(target, isOpen) {
  for (const fold of folds) {
    if (fold !== target && !isOpen) continue;
    const isShown = fold === target && isOpen;
    fold.ariaExpanded = isShown;
    find(`#${fold.getAttribute("aria-controls")}`).inert = !isShown;
  }
}

function checkButtons() {
  for (const field of document.querySelectorAll(".field")) field.ariaInvalid = null;
  const buttons = draft.buttons.map(({ label, url }) => ({ label: label.trim(), url: url.trim() && readUrl(url.trim()) }));
  for (const [index, { label, url }] of buttons.entries()) {
    if (label ? url : url === "") continue;
    const field = links[index].querySelector(label ? "[name=url]" : "[name=label]");
    unfold(find("#buttons-fold"), true);
    field.ariaInvalid = true;
    field.focus();
    notice = say("buttonInvalid");
    render();
    return null;
  }
  return buttons.filter(({ label }) => label);
}

for (const id of ["buttons-fold", "sessions-fold"]) {
  find(`#${id}`).addEventListener("click", ({ currentTarget: fold }) => unfold(fold, fold.ariaExpanded !== "true"));
}

for (const menu of document.querySelectorAll(".menu")) {
  menu.addEventListener("transitionend", (event) => {
    if (event.propertyName !== "grid-template-rows" || menu.inert) return;
    menu.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
}

links.forEach((link, index) => {
  for (const field of link.querySelectorAll("input")) {
    field.addEventListener("input", () => {
      field.ariaInvalid = null;
      edit((next) => (next.buttons[index][field.name] = field.value));
    });
  }
});

update.addEventListener("click", () => {
  const buttons = draft && checkButtons();
  if (!buttons) return;
  draft.buttons = pad(buttons);
  isWaiting = true;
  showFields();
  send({ type: "update", ...draft, buttons });
});

for (const id of ["connect", "disconnect"]) {
  find(`#${id}`).addEventListener("click", () => {
    notice = null;
    send({ type: id });
  });
}
find("#close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

find("#uninstall").addEventListener("click", () => {
  dialog.close();
  for (const id of ["cancel", "confirm"]) find(`#${id}`).disabled = false;
  removal.showModal();
  find("#cancel").focus();
});

find("#cancel").addEventListener("click", () => {
  if (find("#confirm").hidden) send({ type: "quit" });
  else removal.close();
});

find("#confirm").addEventListener("click", () => {
  for (const id of ["cancel", "confirm"]) find(`#${id}`).disabled = true;
  send({ type: "uninstall" });
});

removal.addEventListener("cancel", (event) => {
  if (find("#cancel").disabled || find("#confirm").hidden) event.preventDefault();
});

search.addEventListener("input", filter);

gallery.addEventListener("scroll", () => {
  find("#veil").style.setProperty("--veil", Math.min(1, gallery.scrollTop / 60));
});

for (const strip of [gallery, reel]) {
  strip.addEventListener("wheel", (event) => {
    if ((strip === gallery && !compact.checked) || event.deltaX) return;
    event.preventDefault();
    strip.scrollLeft += event.deltaY;
  });
}

gallery.addEventListener("keydown", (event) => {
  const shown = tiles.filter((tile) => !tile.hidden);
  const next = shown.findIndex((tile) => tile.offsetTop !== shown[0].offsetTop);
  const columns = next === -1 ? shown.length : next;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[event.key];
  if (!step) return;
  event.preventDefault();
  const target = shown[shown.indexOf(document.activeElement) + step];
  if (!target) return;
  setTabStop(target);
  target.focus();
});

const zoom = () => send(compact.checked ? { type: "compact", enabled: false } : { type: "zoom" });

for (const button of document.querySelectorAll("header button")) {
  const { action } = button.dataset;
  button.addEventListener("click", () => (action === "zoom" ? zoom() : send({ type: action })));
}

find("#settings").addEventListener("click", () => {
  dialog.showModal();
  find("#languages :checked").focus();
});

find("header").addEventListener("mousedown", (event) => {
  if (event.button || event.target.dataset.action) return;
  event.preventDefault();
  if (event.target.id === "edge") send({ type: "stretch" });
  else if (event.detail === 2) zoom();
  else if (system === "linux")
    document.addEventListener("mousemove", ({ buttons }) => buttons === 1 && send({ type: "drag" }), { once: true });
  else send({ type: "drag" });
});

document.addEventListener("keydown", (event) => {
  if (isMac ? !event.metaKey : !event.ctrlKey || event.altKey) return;
  const field = document.activeElement.closest(".field");
  const command = { x: "cut", c: "copy", v: "paste", z: event.shiftKey ? "redo" : "undo" }[event.key.toLowerCase()];
  if (event.key === "q" || event.key === "w") send({ type: "quit" });
  else if (event.key === "m") send({ type: "minimize" });
  else if (event.key === "f") search.focus();
  else if (event.key === "a" && field) field.select();
  else if (command && field && isMac) send({ type: "edit", command });
  else return;
  event.preventDefault();
});

function findEdge({ clientX: x, clientY: y }) {
  const side = (position, size, first, last) => (position < EDGE ? first : position >= size - EDGE ? last : "");
  return side(y, innerHeight, "n", "s") + side(x, innerWidth, "w", "e");
}

if (system === "linux") {
  document.addEventListener("mousemove", (event) => (document.documentElement.dataset.edge = findEdge(event)));
  document.addEventListener(
    "mousedown",
    (event) => {
      const edge = findEdge(event);
      if (event.button || !edge) return;
      event.preventDefault();
      event.stopPropagation();
      send({ type: "stretch", edge });
    },
    true,
  );
}

document.addEventListener("contextmenu", (event) => event.preventDefault());
translate(navigator.languages.map((tag) => tag.slice(0, 2)).find((tag) => languages[tag]) ?? "en");
send({ type: "ready" });
