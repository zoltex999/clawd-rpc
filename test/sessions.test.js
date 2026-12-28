import assert from "node:assert/strict";
import { test } from "node:test";
import { GIFS, isGif } from "../src/gifs.js";
import { applyEvent, buildCard, changeGifs, createStore, describeSessions, shouldExit, tick } from "../src/sessions.js";

const START = 1_800_000_000_000;
const MINUTE = 60_000;
const context = {
  gif: "campfire",
  hidden: [],
  language: "fr",
  activity: "playing",
  buttons: [],
  random: false,
  every: 0,
  playlist: [],
  pause: 0,
  session: null,
  show: { project: true, sessions: true, action: true, model: true, time: true },
  resolveProject: (cwd) => ({ name: cwd.slice(1), root: cwd, cwd }),
};

function scenario() {
  const store = createStore(START);
  let now = START;
  return {
    store,
    at: (ms) => (now = START + ms),
    send: (event, extra = {}) =>
      applyEvent(store, { event, session_id: "s1", cwd: "/alpha", model: "claude-opus-5-6", pid: 10, time: now, ...extra }, now),
    state: (settings = {}) => buildCard(store, { ...context, ...settings }, now)?.state ?? null,
    details: () => buildCard(store, context)?.details ?? null,
    tick: (isAlive = () => true) => tick(store, now, isAlive),
  };
}

test("la carte a exactement les champs prévus", () => {
  const s = scenario();
  s.send("PreToolUse", { tool_name: "Edit" });
  assert.deepEqual(buildCard(s.store, context), {
    name: "Claude Code",
    type: 0,
    details: "alpha",
    state: "Écrit du code · Opus 5.6",
    timestamps: { start: START },
    assets: {
      large_image: "https://zoltex.dev/media/clawd/campfire.gif",
      large_text: "Feu de camp",
    },
  });
});

test("un tour complet passe par tous les états", () => {
  const s = scenario();
  const steps = [
    ["SessionStart", { source: "startup" }, "En pause"],
    ["UserPromptSubmit", {}, "Réfléchit"],
    ["PreToolUse", { tool_name: "Bash" }, "Lance une commande"],
    ["PermissionRequest", { tool_name: "Bash" }, "Attend ma réponse"],
    ["PostToolUse", { tool_name: "Bash" }, "Réfléchit"],
    ["PreToolUse", { tool_name: "Read" }, "Lit le code"],
    ["PostToolUseFailure", { tool_name: "Read" }, "Réfléchit"],
    ["Stop", {}, "Attend ma réponse"],
    ["Notification", { notification_type: "idle_prompt" }, "En pause"],
    ["UserPromptSubmit", {}, "Réfléchit"],
    ["StopFailure", {}, "Attend ma réponse"],
    ["UserPromptSubmit", {}, "Réfléchit"],
    ["Interrupt", {}, "Attend ma réponse"],
  ];
  steps.forEach(([event, extra, label], index) => {
    s.at(index * 10);
    s.send(event, extra);
    assert.equal(s.state(), `${label} · Opus 5.6`, event);
  });
});

test("les notifications qui demandent une réponse passent en attente, les autres ne changent rien", () => {
  for (const type of ["permission_prompt", "elicitation_dialog", "agent_needs_input"]) {
    const s = scenario();
    s.send("UserPromptSubmit");
    s.at(5);
    s.send("Notification", { notification_type: type });
    assert.equal(s.state(), "Attend ma réponse · Opus 5.6", type);
  }
  const s = scenario();
  s.send("UserPromptSubmit");
  s.at(5);
  s.send("Notification", { notification_type: "auth_success" });
  assert.equal(s.state(), "Réfléchit · Opus 5.6");
});

test("un compactage garde l'état courant", () => {
  const s = scenario();
  s.send("PreToolUse", { tool_name: "Edit" });
  s.at(5);
  s.send("SessionStart", { source: "compact" });
  assert.equal(s.state(), "Écrit du code · Opus 5.6");
});

test("un changement de modèle garde l'état", () => {
  const s = scenario();
  s.send("PreToolUse", { tool_name: "Edit" });
  s.at(5);
  s.send("PostModelSwitch", { model: null, to_model: "claude-sonnet-5-6" });
  assert.equal(s.state(), "Écrit du code · Sonnet 5.6");
  s.at(10);
  s.send("PostToolUse", { model: null });
  assert.equal(s.state(), "Réfléchit · Sonnet 5.6");
});

test("sans modèle la carte montre l'action seule", () => {
  const s = scenario();
  s.send("UserPromptSubmit", { model: null });
  assert.equal(s.state(), "Réfléchit");
});

test("un PreToolUse arrivé après son PostToolUse est ignoré", () => {
  const s = scenario();
  s.at(100);
  s.send("PostToolUse", { tool_name: "Bash", time: START + 100 });
  s.at(120);
  s.send("PreToolUse", { tool_name: "Bash", time: START + 50 });
  assert.equal(s.state(), "Réfléchit · Opus 5.6");
});

test("un événement en retard ne ressuscite pas une session finie", () => {
  const s = scenario();
  s.send("UserPromptSubmit");
  s.at(100);
  s.send("SessionEnd", { reason: "other" });
  s.at(150);
  s.send("PostToolUse", { time: START + 50 });
  assert.equal(s.state(), null);
});

test("une horloge qui recule ne bloque pas la session", () => {
  const s = scenario();
  s.at(60 * MINUTE);
  s.send("UserPromptSubmit");
  s.at(0);
  s.send("PreToolUse", { tool_name: "Bash" });
  assert.equal(s.state(), "Lance une commande · Opus 5.6");
});

test("une session inconnue est créée par n'importe quel événement", () => {
  const s = scenario();
  s.send("PostToolUse");
  assert.equal(s.state(), "Réfléchit · Opus 5.6");
});

test("un message sans identifiant de session est ignoré", () => {
  const s = scenario();
  s.send("UserPromptSubmit", { session_id: null });
  applyEvent(s.store, null, START);
  assert.equal(s.state(), null);
});

test("/clear ne laisse pas la carte vide, même si les événements se croisent", () => {
  const s = scenario();
  s.send("UserPromptSubmit");
  s.at(10);
  s.send("SessionEnd", { reason: "clear" });
  s.at(20);
  s.send("SessionStart", { source: "clear", session_id: "s2" });
  assert.equal(s.state(), "En pause · Opus 5.6");

  const same = scenario();
  same.send("UserPromptSubmit");
  same.at(30);
  same.send("SessionStart", { source: "clear", time: START + 20 });
  same.send("SessionEnd", { reason: "clear", time: START + 10 });
  assert.equal(same.state(), "En pause · Opus 5.6");
});

test("la session la plus récente gagne, l'autre revient quand elle finit", () => {
  const s = scenario();
  s.send("UserPromptSubmit");
  s.at(10);
  s.send("PreToolUse", { session_id: "s2", cwd: "/beta", tool_name: "Edit" });
  assert.equal(s.details(), "beta · 2 sessions");
  s.at(20);
  s.send("PreToolUse", { tool_name: "Bash" });
  assert.equal(s.details(), "alpha · 2 sessions");
  s.at(30);
  s.send("SessionEnd");
  assert.equal(s.details(), "beta");
});

test("l'attente devient une pause après 5 minutes", () => {
  const s = scenario();
  s.send("Stop");
  s.at(5 * MINUTE - 1);
  s.tick();
  assert.equal(s.state(), "Attend ma réponse · Opus 5.6");
  s.at(5 * MINUTE);
  s.tick();
  assert.equal(s.state(), "En pause · Opus 5.6");
});

test("un travail long ne devient pas une pause", () => {
  const s = scenario();
  s.send("PreToolUse", { tool_name: "Bash" });
  s.at(60 * MINUTE);
  s.tick();
  assert.equal(s.state(), "Lance une commande · Opus 5.6");
});

test("un processus disparu retire sa session", () => {
  const s = scenario();
  s.send("UserPromptSubmit");
  s.tick((pid) => pid !== 10);
  assert.equal(s.state(), null);
});

test("sans pid connu la session part après 10 minutes sans événement", () => {
  const s = scenario();
  s.send("UserPromptSubmit", { pid: null });
  s.at(10 * MINUTE - 1);
  s.tick(() => false);
  assert.equal(s.state(), "Réfléchit · Opus 5.6");
  s.at(10 * MINUTE);
  s.tick(() => false);
  assert.equal(s.state(), null);
});

test("un événement sans pid garde le pid déjà connu", () => {
  const s = scenario();
  s.send("UserPromptSubmit");
  s.at(5);
  s.send("PostToolUse", { pid: null });
  s.tick((pid) => pid !== 10);
  assert.equal(s.state(), null);
});

test("le démon s'arrête après 10 minutes sans session", () => {
  const s = scenario();
  assert.equal(shouldExit(s.store, START + 10 * MINUTE - 1), false);
  assert.equal(shouldExit(s.store, START + 10 * MINUTE), true);
  s.send("UserPromptSubmit");
  s.at(20 * MINUTE);
  assert.equal(shouldExit(s.store, START + 20 * MINUTE), false);
  s.send("SessionEnd");
  assert.equal(shouldExit(s.store, START + 30 * MINUTE - 1), false);
  assert.equal(shouldExit(s.store, START + 30 * MINUTE), true);
});

test("un projet masqué montre Projet privé", () => {
  const s = scenario();
  s.send("UserPromptSubmit");
  assert.equal(buildCard(s.store, { ...context, hidden: ["/alpha"] }).details, "Projet privé");
});

test("la carte respecte les limites de longueur", () => {
  const s = scenario();
  s.send("UserPromptSubmit", { cwd: `/${"x".repeat(300)}` });
  assert.equal(s.details().length, 128);
  s.at(5);
  s.send("UserPromptSubmit", { cwd: "/y" });
  assert.equal([...s.details()].length, 2);
});

test("chaque réglage retire sa partie de la carte", () => {
  const s = scenario();
  s.send("PreToolUse", { tool_name: "Edit" });
  const card = (off) => {
    const show = { ...context.show, ...Object.fromEntries(off.map((key) => [key, false])) };
    return buildCard(s.store, { ...context, show });
  };
  assert.equal(card(["action"]).state, "Opus 5.6");
  assert.equal(card(["model"]).state, "Écrit du code");
  assert.ok(!("timestamps" in card(["time"])));
  assert.ok(!("state" in card(["action", "model"])));
  assert.equal(card(["project"]).details, "Écrit du code · Opus 5.6");
  assert.ok(!("state" in card(["project"])));
  assert.ok(!("details" in card(["project", "action", "model"])));
  assert.ok(!JSON.stringify(card(["project"])).includes("alpha"));
});

test("le temps part du début de la session et repart avec une nouvelle", () => {
  const s = scenario();
  const start = () => buildCard(s.store, context).timestamps.start;
  s.send("SessionStart", { source: "startup" });
  s.at(5 * MINUTE);
  s.send("PreToolUse", { tool_name: "Bash" });
  assert.equal(start(), START);
  s.at(6 * MINUTE);
  s.send("SessionEnd");
  s.at(7 * MINUTE);
  s.send("SessionStart", { source: "resume" });
  assert.equal(start(), START + 7 * MINUTE);
});

test("l'heure de début envoyée à Discord est un nombre entier", () => {
  const s = scenario();
  s.at(0.283);
  s.send("UserPromptSubmit");
  assert.equal(buildCard(s.store, context).timestamps.start, START);
});

test("la carte suit la langue choisie", () => {
  const s = scenario();
  s.send("PreToolUse", { tool_name: "Edit" });
  const card = buildCard(s.store, { ...context, gif: "castle", language: "de", hidden: ["/alpha"] });
  assert.equal(card.details, "Privates Projekt");
  assert.equal(card.state, "Schreibt Code · Opus 5.6");
  assert.equal(card.assets.large_text, "Sandburg");
});

test("la session décrite garde tout, même ce que la carte cache", () => {
  const s = scenario();
  assert.deepEqual(describeSessions(s.store, context), []);
  s.send("UserPromptSubmit");
  const [{ gif, ...session }] = describeSessions(s.store, { ...context, show: { project: false } }, START);
  assert.deepEqual(session, { id: "s1", project: "alpha", action: "Réfléchit", model: "Opus 5.6", start: START, paused: false });
  assert.ok(isGif(gif));
});

test("la carte a le type d'activité et les boutons choisis", () => {
  const s = scenario();
  s.send("UserPromptSubmit");
  const buttons = [{ label: "Mon site", url: "https://zoltex.dev/" }];
  assert.equal(buildCard(s.store, { ...context, activity: "listening" }).type, 2);
  assert.equal(buildCard(s.store, { ...context, activity: "watching" }).type, 3);
  assert.deepEqual(buildCard(s.store, { ...context, buttons }).buttons, buttons);
  assert.ok(!("buttons" in buildCard(s.store, context)));
});

test("au hasard, une session garde son GIF et les sessions n'ont pas toutes le même", () => {
  const s = scenario();
  const drawn = () => buildCard(s.store, { ...context, random: true }, START).assets.large_image;
  const images = new Set();
  for (let index = 0; index < 40; index += 1) {
    s.at(index * 10);
    s.send("SessionStart", { session_id: `r${index}` });
    const first = drawn();
    s.at(index * 10 + 1);
    s.send("PreToolUse", { session_id: `r${index}`, tool_name: "Edit" });
    assert.equal(drawn(), first);
    assert.match(first, /^https:.*\.gif$/);
    images.add(first);
  }
  assert.ok(images.size > 10);
  assert.match(buildCard(s.store, context, START).assets.large_image, /campfire\.gif$/);
});

function turns(settings, count, step = 5 * MINUTE) {
  const s = scenario();
  s.send("SessionStart");
  return Array.from({ length: count }, (_, index) => {
    changeGifs(s.store, { ...context, random: true, ...settings }, START + index * step);
    return describeSessions(s.store, context, START)[0].gif;
  });
}

test("au hasard, le GIF change après le délai choisi, pas avant", () => {
  const seen = turns({ every: 5 }, 11, MINUTE);
  assert.equal(new Set(seen.slice(0, 5)).size, 1);
  assert.equal(new Set(seen.slice(5, 10)).size, 1);
  assert.equal(new Set(seen).size, 3);
  assert.equal(new Set(turns({ every: 0 }, 20)).size, 1);
  assert.equal(new Set(turns({ every: 5, random: false }, 20)).size, 1);
});

test("toute la playlist passe avant qu'un GIF revienne, jamais deux fois de suite", () => {
  const playlist = ["cave", "jade", "castle", "candle"];
  for (let round = 0; round < 30; round += 1) {
    const seen = turns({ every: 5, playlist }, 12);
    for (const start of [0, 4, 8]) assert.deepEqual(seen.slice(start, start + 4).toSorted(), playlist.toSorted());
    for (let index = 1; index < seen.length; index += 1) assert.notEqual(seen[index], seen[index - 1]);
  }
  assert.deepEqual(new Set(turns({ every: 5, playlist: ["jade"] }, 4)), new Set(["jade"]));
  assert.equal(new Set(turns({ every: 5 }, GIFS.length)).size, GIFS.length);
});

test("un GIF retiré de la playlist quitte la carte tout de suite, une action ne change rien", () => {
  const s = scenario();
  s.send("SessionStart");
  const settings = { ...context, random: true, every: 5, playlist: ["jade"] };
  changeGifs(s.store, settings, START);
  assert.match(buildCard(s.store, settings, START).assets.large_image, /jade\.gif$/);
  changeGifs(s.store, { ...settings, playlist: ["cave"] }, START + 1);
  s.at(4 * MINUTE);
  s.send("PreToolUse", { tool_name: "Edit" });
  changeGifs(s.store, { ...settings, playlist: ["cave", "jade"] }, START + 4 * MINUTE);
  assert.match(buildCard(s.store, settings, START).assets.large_image, /cave\.gif$/);
});

test("la pause automatique cache la carte et la prochaine action la ramène", () => {
  const s = scenario();
  s.send("Stop");
  s.at(1 * MINUTE);
  s.send("Notification", { notification_type: "idle_prompt" });
  s.at(5 * MINUTE - 1);
  s.tick();
  assert.equal(s.state({ pause: 5 }), "En pause · Opus 5.6");
  s.at(5 * MINUTE);
  s.tick();
  assert.equal(s.state({ pause: 5 }), null);
  assert.equal(s.state({ pause: 15 }), "En pause · Opus 5.6");
  assert.equal(s.state(), "En pause · Opus 5.6");
  assert.equal(describeSessions(s.store, { ...context, pause: 5 }, START + 5 * MINUTE)[0].paused, true);
  s.send("UserPromptSubmit");
  assert.equal(s.state({ pause: 5 }), "Réfléchit · Opus 5.6");
});

test("un travail long ne déclenche pas la pause automatique", () => {
  const s = scenario();
  s.send("PreToolUse", { tool_name: "Bash" });
  s.at(60 * MINUTE);
  s.tick();
  assert.equal(s.state({ pause: 5 }), "Lance une commande · Opus 5.6");
});

test("la pause d'une session laisse la place à celle qui travaille", () => {
  const s = scenario();
  s.send("PreToolUse", { tool_name: "Bash" });
  s.at(1);
  s.send("Stop", { session_id: "s2", cwd: "/beta" });
  s.at(10 * MINUTE);
  s.tick();
  assert.equal(s.state({ pause: 15 }), "En pause · Opus 5.6");
  assert.equal(s.state({ pause: 5 }), "Lance une commande · Opus 5.6");
});

function twoSessions() {
  const s = scenario();
  s.send("PreToolUse", { tool_name: "Edit" });
  s.at(1000);
  s.send("PreToolUse", { session_id: "s2", cwd: "/beta", tool_name: "Bash" });
  return s;
}

test("le nombre de sessions s'ajoute à partir de deux, sauf si le réglage le retire", () => {
  const s = twoSessions();
  assert.equal(s.details(), "beta · 2 sessions");
  const card = (show, language = "fr") => buildCard(s.store, { ...context, language, show: { ...context.show, ...show } });
  assert.equal(card({ sessions: false }).details, "beta");
  assert.equal(card({ project: false }).details, "2 sessions");
  assert.equal(card({ project: false }).state, "Lance une commande · Opus 5.6");
  assert.equal(card({}, "ru").details, "beta · Сессий: 2");
  s.at(2000);
  s.send("SessionEnd", { session_id: "s2" });
  assert.equal(s.details(), "alpha");
});

test("la session choisie reste sur la carte, puis la plus récente revient quand elle se ferme", () => {
  const s = twoSessions();
  const details = (session) => buildCard(s.store, { ...context, session }).details;
  assert.equal(details("s1"), "alpha · 2 sessions");
  assert.equal(details("inconnue"), "beta · 2 sessions");
  s.at(3000);
  s.send("PostToolUse", { session_id: "s2", cwd: "/beta" });
  assert.equal(details("s1"), "alpha · 2 sessions");
  s.send("SessionEnd");
  assert.equal(details("s1"), "beta");
});

test("une session choisie et inactive suit la pause automatique", () => {
  const s = scenario();
  s.send("Stop");
  s.at(6 * MINUTE);
  s.send("PreToolUse", { session_id: "s2", cwd: "/beta", tool_name: "Edit" });
  assert.equal(s.state({ pause: 5 }), "Écrit du code · Opus 5.6");
  assert.equal(s.state({ pause: 5, session: "s1" }), null);
});

test("la liste des sessions commence par celle que le mode automatique montre", () => {
  const s = twoSessions();
  const list = (settings) => describeSessions(s.store, { ...context, ...settings }, START + 1000).map(({ id, project }) => [id, project]);
  assert.deepEqual(list(), [["s2", "beta"], ["s1", "alpha"]]);
  assert.deepEqual(list({ session: "s1", hidden: ["/beta"] }), [["s2", "Projet privé"], ["s1", "alpha"]]);
});
