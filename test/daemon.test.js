import assert from "node:assert/strict";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { describe, test } from "node:test";
import { identify } from "../src/system.js";
import { APPLICATION_ID, ask, fakeDiscord, IS_WINDOWS, makeSandbox, NODE, send, sleep, startDaemon, waitFor } from "./helpers.js";

const status = (sandbox) => ask(sandbox.socketPath, { type: "status" }).catch(() => null);
const ready = (sandbox) => waitFor(() => status(sandbox));

function event(name, extra = {}) {
  return {
    type: "event",
    event: { event: name, session_id: "s1", cwd: "/x/alpha", model: "claude-opus-5-6", pid: process.pid, time: Date.now(), ...extra },
  };
}

function writeConfig(sandbox, config) {
  fs.writeFileSync(path.join(sandbox.runtime, "config.json"), JSON.stringify(config));
}

function leaveStaleSocket(file) {
  spawnSync(NODE, ["-e", `require("net").createServer().listen(${JSON.stringify(file)}, () => process.kill(process.pid, "SIGKILL"))`]);
  assert.ok(fs.existsSync(file));
}

describe("démon", { concurrency: true }, () => {
  test("une session avance de l'état réflexion à l'attente sur Discord", async (t) => {
    const sandbox = makeSandbox(t);
    const fake = await fakeDiscord(t, sandbox.discord);
    startDaemon(t, sandbox);
    await ready(sandbox);
    const steps = [
      ["UserPromptSubmit", {}, "Réfléchit · Opus 5.6"],
      ["PreToolUse", { tool_name: "Edit" }, "Écrit du code · Opus 5.6"],
      ["Stop", {}, "Attend ma réponse · Opus 5.6"],
    ];
    for (const [name, extra, state] of steps) {
      await send(sandbox.socketPath, event(name, extra));
      await waitFor(() => fake.updates.at(-1)?.activity?.state === state, 6000);
    }
    assert.equal(fake.updates.at(-1).activity.details, "alpha");
    if (IS_WINDOWS) return;
    assert.equal(fs.statSync(sandbox.socketPath).mode & 0o777, 0o600);
    assert.equal(fs.statSync(sandbox.runtime).mode & 0o777, 0o700);
    assert.equal(fs.statSync(path.join(sandbox.runtime, "daemon.log")).mode & 0o777, 0o600);
  });

  test("un processus tué sans SessionEnd efface la carte en moins de 15 secondes", async (t) => {
    const sandbox = makeSandbox(t);
    const fake = await fakeDiscord(t, sandbox.discord);
    startDaemon(t, sandbox);
    await ready(sandbox);
    const claude = spawn(NODE, ["-e", "setTimeout(() => {}, 60_000)"]);
    await send(sandbox.socketPath, event("UserPromptSubmit", { pid: claude.pid }));
    await waitFor(() => fake.updates.length === 1);
    claude.kill("SIGKILL");
    await waitFor(() => fake.updates.at(-1).activity === null, 12_000);
  });

  test("deux démons lancés ensemble : un seul reste, avec ou sans ancien socket", async (t) => {
    for (const stale of IS_WINDOWS ? [false] : [false, true]) {
      const sandbox = makeSandbox(t);
      if (stale) leaveStaleSocket(sandbox.socketPath);
      const daemons = [startDaemon(t, sandbox), startDaemon(t, sandbox)];
      await Promise.race(daemons.map((daemon) => daemon.exited));
      await sleep(500);
      const alive = daemons.filter((daemon) => daemon.exitCode === null);
      assert.equal(alive.length, 1);
      assert.equal((await status(sandbox)).pid, alive[0].pid);
    }
  });

  test("un démon dont le socket a été remplacé s'efface sans toucher au nouveau", { skip: IS_WINDOWS }, async (t) => {
    const sandbox = makeSandbox(t);
    const old = startDaemon(t, sandbox);
    await ready(sandbox);
    fs.unlinkSync(sandbox.socketPath);
    const other = net.createServer();
    await new Promise((resolve) => other.listen(sandbox.socketPath, resolve));
    t.after(() => other.close());
    await waitFor(() => old.exitCode !== null, 8000);
    assert.ok(fs.existsSync(sandbox.socketPath));
  });

  test("un nouveau réglage arrive sur la carte sans redémarrage", async (t) => {
    const sandbox = makeSandbox(t);
    const fake = await fakeDiscord(t, sandbox.discord);
    startDaemon(t, sandbox);
    await ready(sandbox);
    await send(sandbox.socketPath, event("UserPromptSubmit"));
    await waitFor(() => fake.updates.length === 1);
    writeConfig(sandbox, { applicationId: APPLICATION_ID, gif: "pinata", hidden: ["/x/alpha"] });
    await send(sandbox.socketPath, { type: "reload" });
    await waitFor(() => fake.updates.length === 2, 4500);
    assert.equal(fake.updates[1].activity.assets.large_text, "Piñata de fête");
    assert.equal(fake.updates[1].activity.details, "Projet privé");
    await send(sandbox.socketPath, { type: "reload", resend: true });
    await waitFor(() => fake.updates.length === 3, 4500);
    assert.deepEqual(fake.updates[2].activity, fake.updates[1].activity);
  });

  test("une playlist choisie remplace le GIF envoyé à Discord", async (t) => {
    const sandbox = makeSandbox(t);
    const fake = await fakeDiscord(t, sandbox.discord);
    startDaemon(t, sandbox);
    await ready(sandbox);
    await send(sandbox.socketPath, event("UserPromptSubmit"));
    await waitFor(() => fake.updates.length === 1);
    writeConfig(sandbox, { applicationId: APPLICATION_ID, gif: "campfire", hidden: [], random: true, every: 5, playlist: ["jade"] });
    await send(sandbox.socketPath, { type: "reload" });
    await waitFor(() => fake.updates.length === 2, 4500);
    assert.match(fake.updates[1].activity.assets.large_image, /jade\.gif$/);
    assert.equal((await status(sandbox)).choices[0].gif, "jade");
  });

  test("une configuration abîmée ne montre rien, puis la réparation suffit", async (t) => {
    const sandbox = makeSandbox(t);
    const fake = await fakeDiscord(t, sandbox.discord);
    fs.writeFileSync(path.join(sandbox.runtime, "config.json"), "{ cassé");
    startDaemon(t, sandbox);
    await ready(sandbox);
    await send(sandbox.socketPath, event("UserPromptSubmit"));
    await sleep(600);
    assert.equal(fake.updates.length, 0);
    writeConfig(sandbox, { applicationId: APPLICATION_ID, gif: "campfire", hidden: [] });
    await send(sandbox.socketPath, { type: "reload" });
    await waitFor(() => fake.updates.length === 1);
    fs.writeFileSync(path.join(sandbox.runtime, "config.json"), "{ cassé");
    await send(sandbox.socketPath, { type: "reload" });
    await sleep(300);
    assert.equal((await status(sandbox)).card.details, "alpha");
  });

  test("stop efface la carte, supprime le socket et quitte", async (t) => {
    const sandbox = makeSandbox(t);
    const fake = await fakeDiscord(t, sandbox.discord);
    const daemon = startDaemon(t, sandbox);
    await ready(sandbox);
    await send(sandbox.socketPath, event("UserPromptSubmit"));
    await waitFor(() => fake.updates.length === 1);
    await sleep(4100);
    assert.deepEqual(await ask(sandbox.socketPath, { type: "stop" }), { ok: true });
    assert.equal(await daemon.exited, 0);
    assert.equal(identify(sandbox.socketPath), null);
    assert.equal(fake.updates.at(-1).activity, null);
    assert.equal(fake.sockets.size, 0);
  });

  test("des données illisibles ou énormes ne font pas tomber le démon", async (t) => {
    const sandbox = makeSandbox(t);
    startDaemon(t, sandbox);
    await ready(sandbox);
    for (const message of [null, 42, { type: "event" }, { type: "event", event: 3 }, { type: "nope" }]) {
      await send(sandbox.socketPath, message);
    }
    await send(sandbox.socketPath, event("PreToolUse", { cwd: 12, tool_name: {}, model: ["x"], pid: "abc" }));
    await send(sandbox.socketPath, { type: "event", filler: "x".repeat(300_000) }).catch(() => {});
    const now = await ready(sandbox);
    assert.equal(now.sessions.length, 1);
    assert.equal(now.sessions[0].project, null);
  });

  test("le journal est ramené à 200 Ko quand il dépasse 1 Mo", async (t) => {
    const sandbox = makeSandbox(t);
    const log = path.join(sandbox.runtime, "daemon.log");
    fs.writeFileSync(log, "ancienne ligne\n".repeat(80_000));
    startDaemon(t, sandbox);
    await ready(sandbox);
    assert.ok(fs.statSync(log).size <= 201 * 1024, `${fs.statSync(log).size} octets`);
    assert.match(fs.readFileSync(log, "utf8"), /^ancienne ligne\n/);
  });
});
