import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { readConfig, runtimePath, writeConfig } from "../src/config.js";
import { IS_LINUX, IS_WINDOWS, makeSandbox, useHome } from "./helpers.js";

const SHOW = { project: true, sessions: true, action: true, model: true, time: true };

function useSandbox(t, config) {
  const sandbox = makeSandbox(t, config);
  useHome(t, sandbox.home);
  return sandbox;
}

test("sans fichier la configuration a ses valeurs par défaut", (t) => {
  useSandbox(t, null);
  assert.deepEqual(readConfig(), { applicationId: null, gif: "campfire", hidden: [], show: SHOW, activity: "playing", buttons: [], random: false, every: 0, playlist: [], pause: 0, session: null, compact: false, connected: true, language: "fr" });
});

test("la configuration écrite est relue à l'identique, en accès privé", (t) => {
  const { home } = useSandbox(t, null);
  const config = { applicationId: "123456789012345678", gif: "pinata", hidden: [path.resolve("/a/é b")], show: { ...SHOW, project: false }, activity: "watching", buttons: [{ label: "Mon site", url: "https://zoltex.dev/" }], random: true, every: 30, playlist: ["jade", "cave"], pause: 15, session: "s1", compact: true, connected: false, language: "ja" };
  writeConfig(config);
  assert.deepEqual(readConfig(), config);
  assert.equal(runtimePath("config.json"), path.join(home, ".clawd-rp", "config.json"));
  assert.deepEqual(fs.readdirSync(path.join(home, ".clawd-rp")), ["config.json"]);
  if (IS_WINDOWS) return;
  assert.equal(fs.statSync(path.join(home, ".clawd-rp")).mode & 0o777, 0o700);
  assert.equal(fs.statSync(runtimePath("config.json")).mode & 0o777, 0o600);
});

test("un GIF inconnu dans le fichier redevient celui de départ", (t) => {
  useSandbox(t, { applicationId: "123456789012345678", gif: "nope", hidden: [] });
  assert.equal(readConfig().gif, "campfire");
});

test("un fichier abîmé est refusé pour ne pas perdre la liste masquée", (t) => {
  useSandbox(t, { applicationId: "123456789012345678", gif: "campfire", hidden: "oups" });
  assert.throws(readConfig, /config\.json/);
  fs.writeFileSync(runtimePath("config.json"), "{ pas du json");
  assert.throws(readConfig, /config\.json/);
  fs.writeFileSync(runtimePath("config.json"), "null");
  assert.throws(readConfig, /config\.json/);
});

test("un dossier masqué écrit autrement est ramené à son vrai chemin", { skip: IS_LINUX }, (t) => {
  const { base } = useSandbox(t, null);
  fs.mkdirSync(path.join(base, "Secret"));
  writeConfig({ applicationId: null, gif: "campfire", hidden: [path.join(base, "sECRET")] });
  assert.deepEqual(readConfig().hidden, [path.join(base, "Secret")]);
});

test("un réglage d'affichage absent vaut oui, un réglage abîmé est refusé", (t) => {
  useSandbox(t, { applicationId: null, gif: "campfire", hidden: [], show: { time: false } });
  assert.deepEqual(readConfig().show, { ...SHOW, time: false });
  for (const show of [{ project: "false" }, "oups", null, []]) {
    fs.writeFileSync(runtimePath("config.json"), JSON.stringify({ applicationId: null, gif: "campfire", hidden: [], show }));
    assert.throws(readConfig, /config\.json/, JSON.stringify(show));
  }
});

test("une langue inconnue donne celle de l'ordinateur, connected doit être un booléen", (t) => {
  useSandbox(t, { applicationId: null, gif: "campfire", hidden: [], language: "xx" });
  for (const [system, language] of [["fr-CH", "fr"], ["ja_JP.UTF-8", "ja"], ["de", "de"], ["sv-SE", "en"], ["und", "en"]]) {
    process.env.CLAWD_RP_LANGUAGE = system;
    assert.equal(readConfig().language, language, system);
  }
  fs.writeFileSync(runtimePath("config.json"), JSON.stringify({ connected: "false", language: "en" }));
  assert.throws(readConfig, /config\.json is damaged/);
});

test("un type d'activité inconnu redevient Joue", (t) => {
  useSandbox(t, null);
  for (const activity of ["streaming", "toString", 3, null]) {
    writeConfig({ activity });
    assert.equal(readConfig().activity, "playing", String(activity));
  }
});

test("seuls les boutons que Discord accepte sont gardés, deux au plus", (t) => {
  useSandbox(t, null);
  const good = { label: "x".repeat(32), url: "https://zoltex.dev/" };
  const bad = [
    null,
    "oups",
    { label: "Sans lien" },
    { label: "  ", url: good.url },
    { label: "x".repeat(33), url: good.url },
    { label: "Fichier", url: "file:///etc/passwd" },
    { label: "Script", url: "javascript:alert(1)" },
    { label: "Vide", url: "https://" },
    { label: "Long", url: `https://zoltex.dev/${"x".repeat(500)}` },
  ];
  writeConfig({ buttons: [...bad, { ...good, secret: "x" }, good, good] });
  assert.deepEqual(readConfig().buttons, [good, good]);
  writeConfig({ buttons: "oups" });
  assert.deepEqual(readConfig().buttons, []);
});

test("la playlist ne garde que des GIF connus, une fois chacun", (t) => {
  useSandbox(t, null);
  writeConfig({ playlist: ["jade", "nope", 3, null, "cave", "jade"], every: "5" });
  assert.deepEqual(readConfig().playlist, ["jade", "cave"]);
  assert.equal(readConfig().every, 0);
  writeConfig({ playlist: "jade", every: 7 });
  assert.deepEqual(readConfig().playlist, []);
  assert.equal(readConfig().every, 0);
});

test("un hasard, une pause ou une taille inconnus reviennent à non", (t) => {
  useSandbox(t, null);
  for (const [random, pause] of [["true", 7], [1, "15"], [null, -5], [undefined, null]]) {
    writeConfig({ random, pause, compact: random });
    assert.equal(readConfig().random, false);
    assert.equal(readConfig().compact, false);
    assert.equal(readConfig().pause, 0);
  }
});
