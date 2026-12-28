import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { APPLICATION_ID, ask, fakeDiscord, makeSandbox, run, send, startDaemon, waitFor } from "./helpers.js";

const cli = (sandbox, args, cwd = sandbox.base) => run("bin/clawd-rp.js", { args, env: sandbox.env, cwd });
const config = (sandbox) => JSON.parse(fs.readFileSync(path.join(sandbox.runtime, "config.json"), "utf8"));
const save = (sandbox, next) => fs.writeFileSync(path.join(sandbox.runtime, "config.json"), JSON.stringify(next));
const ready = (sandbox) => waitFor(() => ask(sandbox.socketPath, { type: "status" }).catch(() => null));

describe("commande", { concurrency: true }, () => {
  test("gif <id> enregistre le choix, un identifiant inconnu est refusé avec une suggestion", async (t) => {
    const sandbox = makeSandbox(t, { applicationId: APPLICATION_ID, gif: "campfire", hidden: [], random: true });
    assert.match((await cli(sandbox, ["status"])).stdout, /^GIF au hasard$/m);
    const good = await cli(sandbox, ["gif", "pinata"]);
    assert.equal(good.code, 0);
    assert.equal(config(sandbox).random, false);
    assert.match(good.stdout, /Piñata/);
    assert.equal(config(sandbox).gif, "pinata");
    const bad = await cli(sandbox, ["gif", "pinta"]);
    assert.equal(bad.code, 1);
    assert.match(bad.stderr, /pinata/);
    assert.equal(config(sandbox).gif, "pinata");
  });

  test("hide et show travaillent sur la racine du projet", async (t) => {
    const sandbox = makeSandbox(t);
    const root = path.join(sandbox.base, "Projet é 🚀");
    const deep = path.join(root, "src");
    fs.mkdirSync(path.join(root, ".git"), { recursive: true });
    fs.mkdirSync(deep);
    assert.equal((await cli(sandbox, ["hide"], deep)).code, 0);
    assert.equal((await cli(sandbox, ["hide", root])).code, 0);
    assert.deepEqual(config(sandbox).hidden, [root]);
    assert.match((await cli(sandbox, ["status"])).stdout, /Projet é 🚀/);
    assert.equal((await cli(sandbox, ["show", deep])).code, 0);
    assert.deepEqual(config(sandbox).hidden, []);
    const missing = await cli(sandbox, ["hide", path.join(sandbox.base, "absent")]);
    assert.equal(missing.code, 1);
  });

  test("show prévient quand un dossier parent reste masqué", async (t) => {
    const sandbox = makeSandbox(t);
    const parent = path.join(sandbox.base, "parent");
    fs.mkdirSync(path.join(parent, "enfant"), { recursive: true });
    await cli(sandbox, ["hide", parent]);
    const result = await cli(sandbox, ["show", path.join(parent, "enfant")]);
    assert.equal(result.code, 1);
    assert.ok(result.stderr.includes(parent));
  });

  test("gif, hide et show atteignent la carte en direct, stop l'efface", async (t) => {
    const sandbox = makeSandbox(t);
    const project = path.join(sandbox.base, "alpha");
    fs.mkdirSync(project);
    const fake = await fakeDiscord(t, sandbox.discord);
    const daemon = startDaemon(t, sandbox);
    await ready(sandbox);
    const event = { event: "UserPromptSubmit", session_id: "s", cwd: project, pid: process.pid, time: Date.now() };
    await send(sandbox.socketPath, { type: "event", event });
    await waitFor(() => fake.updates.at(-1)?.activity.details === "alpha");
    await cli(sandbox, ["gif", "pinata"]);
    await waitFor(() => fake.updates.at(-1).activity.assets.large_text === "Piñata de fête", 5000);
    await cli(sandbox, ["hide", project]);
    await waitFor(() => fake.updates.at(-1).activity.details === "Projet privé", 5000);
    const status = (await cli(sandbox, ["status"])).stdout;
    for (const part of ["actif", "connecté", "alpha", "Réfléchit", "Projet privé", "Piñata de fête"]) assert.ok(status.includes(part), part);
    assert.equal((await cli(sandbox, ["stop"])).code, 0);
    assert.equal(await daemon.exited, 0);
    assert.equal(fake.sockets.size, 0);
  });

  test("choisir un GIF garde les réglages d'affichage, status montre une carte sans projet", async (t) => {
    const show = { project: false, action: false, model: false };
    const sandbox = makeSandbox(t, { applicationId: APPLICATION_ID, gif: "campfire", hidden: [], show });
    await cli(sandbox, ["gif", "pinata"]);
    assert.deepEqual(config(sandbox).show, { project: false, sessions: true, action: false, model: false, time: true });
    startDaemon(t, sandbox);
    await ready(sandbox);
    const event = { event: "UserPromptSubmit", session_id: "s", cwd: sandbox.base, pid: process.pid, time: Date.now() };
    await send(sandbox.socketPath, { type: "event", event });
    const { stdout } = await cli(sandbox, ["status"]);
    assert.match(stdout, /^Carte : GIF seul$/m);
  });

  test("les commandes suivent la langue choisie", async (t) => {
    const sandbox = makeSandbox(t, { applicationId: APPLICATION_ID, gif: "castle", hidden: [], language: "es" });
    const { stdout } = await cli(sandbox, ["status"]);
    assert.match(stdout, /^GIF: Castillo de arena \(castle\)$/m);
    assert.match((await cli(sandbox, ["oups"])).stderr, /^Comando desconocido: oups/);
  });

  test("déconnecter efface la carte et le reste, reconnecter la remet", async (t) => {
    const sandbox = makeSandbox(t);
    const fake = await fakeDiscord(t, sandbox.discord);
    startDaemon(t, sandbox);
    await ready(sandbox);
    const event = { event: "UserPromptSubmit", session_id: "s", cwd: sandbox.base, pid: process.pid, time: Date.now() };
    await send(sandbox.socketPath, { type: "event", event });
    await waitFor(() => fake.updates.length === 1);
    save(sandbox, { ...config(sandbox), connected: false });
    await send(sandbox.socketPath, { type: "reload" });
    await waitFor(() => fake.sockets.size === 0);
    assert.match((await cli(sandbox, ["status"])).stdout, /^Discord : déconnecté depuis l'app$/m);
    save(sandbox, { ...config(sandbox), connected: true });
    await send(sandbox.socketPath, { type: "reload" });
    await waitFor(() => fake.updates.length === 2);
    assert.equal(fake.updates[1].activity.state, "Réfléchit");
  });

  test("status et stop fonctionnent sans démon", async (t) => {
    const sandbox = makeSandbox(t);
    const status = await cli(sandbox, ["status"]);
    assert.equal(status.code, 0);
    assert.match(status.stdout, /arrêté/);
    assert.equal((await cli(sandbox, ["stop"])).code, 0);
  });

  test("une commande inconnue ou vide montre l'aide", async (t) => {
    const sandbox = makeSandbox(t);
    const empty = await cli(sandbox, []);
    assert.equal(empty.code, 0);
    assert.match(empty.stdout, /clawd-rp install/);
    const unknown = await cli(sandbox, ["danse"]);
    assert.equal(unknown.code, 1);
    assert.match(unknown.stderr, /danse/);
  });

  test("install sans identifiant s'arrête avant de toucher à l'ordinateur", async (t) => {
    const sandbox = makeSandbox(t, null);
    const result = await cli(sandbox, ["install"]);
    assert.equal(result.code, 1);
    assert.match(result.stderr, /--app-id/);
    assert.deepEqual(fs.readdirSync(sandbox.home), []);
  });
});
