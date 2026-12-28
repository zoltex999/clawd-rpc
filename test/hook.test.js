import assert from "node:assert/strict";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { spawn } from "node:child_process";
import { describe, test } from "node:test";
import { identify } from "../src/system.js";
import { ask, IS_WINDOWS, makeSandbox, NODE, ROOT, run, waitFor } from "./helpers.js";

const SECRET = "motdepasse-très-secret";

const payload = {
  hook_event_name: "PreToolUse",
  session_id: "s1",
  cwd: "/tmp/été 🚀",
  model: "claude-opus-5-6",
  tool_name: "Bash",
  tool_input: { command: SECRET },
  prompt: SECRET,
  message: SECRET,
  last_assistant_message: SECRET,
  transcript_path: `/x/${SECRET}.jsonl`,
};

async function listen(t, sandbox) {
  const received = { text: "" };
  const server = net.createServer((socket) => socket.on("data", (chunk) => (received.text += chunk)));
  await new Promise((resolve) => server.listen(sandbox.socketPath, resolve));
  t.after(() => server.close());
  return received;
}

const hook = (sandbox, input) => run("src/hook.js", { env: sandbox.env, input });
const silent = { code: 0, stdout: "", stderr: "" };

describe("hook", { concurrency: true }, () => {
  test("seuls les champs autorisés sont transmis", async (t) => {
    const sandbox = makeSandbox(t);
    const received = await listen(t, sandbox);
    const before = Date.now();
    assert.deepEqual(await hook(sandbox, JSON.stringify(payload)), silent);
    await waitFor(() => received.text.endsWith("\n"));
    assert.ok(!received.text.includes(SECRET));
    const { type, event } = JSON.parse(received.text);
    assert.equal(type, "event");
    const { time, pid, ...rest } = event;
    assert.ok(time >= before - 50 && time <= Date.now());
    assert.equal(pid, process.pid);
    assert.deepEqual(rest, {
      event: "PreToolUse",
      session_id: "s1",
      cwd: "/tmp/été 🚀",
      model: "claude-opus-5-6",
      tool_name: "Bash",
    });
  });

  test("les champs propres à chaque événement passent", async (t) => {
    const sandbox = makeSandbox(t);
    const received = await listen(t, sandbox);
    await hook(sandbox, JSON.stringify({ hook_event_name: "PostModelSwitch", session_id: "a", to_model: "m" }));
    await hook(sandbox, JSON.stringify({ hook_event_name: "Notification", session_id: "b", notification_type: "n" }));
    await hook(sandbox, JSON.stringify({ hook_event_name: "SessionStart", session_id: "c", source: "clear" }));
    await hook(sandbox, JSON.stringify({ hook_event_name: "SessionEnd", session_id: "d", reason: "other" }));
    await waitFor(() => received.text.trim().split("\n").length === 4);
    const events = received.text.trim().split("\n").map((line) => JSON.parse(line).event);
    assert.equal(events[0].to_model, "m");
    assert.equal(events[1].notification_type, "n");
    assert.equal(events[2].source, "clear");
    assert.equal(events[3].reason, "other");
  });

  test("un JSON cassé ou vide ne fait rien et sort en silence", async (t) => {
    const sandbox = makeSandbox(t);
    for (const input of ["", "{ cassé", "null", "[]", "42", "{}"]) {
      assert.deepEqual(await hook(sandbox, input), silent, input);
    }
    assert.equal(identify(sandbox.socketPath), null);
  });

  test("une entrée de 5 Mo passe, sans son contenu", async (t) => {
    const sandbox = makeSandbox(t);
    const received = await listen(t, sandbox);
    const big = JSON.stringify({ ...payload, tool_input: { content: "x".repeat(5 * 1024 * 1024) } });
    assert.deepEqual(await hook(sandbox, big), silent);
    await waitFor(() => received.text.endsWith("\n"));
    assert.ok(received.text.length < 1000);
  });

  test("sans démon, le hook le démarre et l'événement arrive", async (t) => {
    const sandbox = makeSandbox(t);
    assert.deepEqual(await hook(sandbox, JSON.stringify(payload)), silent);
    const status = await waitFor(() => ask(sandbox.socketPath, { type: "status" }).catch(() => null));
    assert.equal(status.sessions.length, 1);
    assert.equal(status.sessions[0].action, "run");
    const log = fs.readFileSync(path.join(sandbox.runtime, "daemon.log"), "utf8");
    assert.ok(!log.includes(SECRET));
  });

  test("SessionEnd ne démarre jamais le démon et sort vite", async (t) => {
    const sandbox = makeSandbox(t);
    const start = Date.now();
    const end = JSON.stringify({ ...payload, hook_event_name: "SessionEnd", reason: "other" });
    assert.deepEqual(await hook(sandbox, end), silent);
    assert.ok(Date.now() - start < 1000);
    assert.equal(fs.existsSync(path.join(sandbox.runtime, "daemon.log")), false);
  });

  test("un dossier d'exécution inutilisable n'empêche pas de sortir en silence", async (t) => {
    const sandbox = makeSandbox(t, null);
    fs.writeFileSync(sandbox.runtime, "pas un dossier");
    assert.deepEqual(await hook(sandbox, JSON.stringify(payload)), silent);
  });

  test("une entrée jamais fermée n'accroche pas le hook", async (t) => {
    const sandbox = makeSandbox(t);
    const child = spawn(NODE, [path.join(ROOT, "src/hook.js")], { env: sandbox.env, stdio: ["pipe", "ignore", "ignore"] });
    const code = await new Promise((resolve) => child.on("exit", resolve));
    assert.equal(code, 0);
  });

  test("derrière un shell, le pid est celui de claude", { skip: IS_WINDOWS }, async (t) => {
    const sandbox = makeSandbox(t);
    const received = await listen(t, sandbox);
    const claude = path.join(sandbox.bin, "claude");
    fs.symlinkSync(NODE, claude);
    const script = `
      const { spawnSync } = require("node:child_process");
      const command = ${JSON.stringify(`"${NODE}" "${path.join(ROOT, "src/hook.js")}"; true`)};
      spawnSync("/bin/sh", ["-c", command], { input: ${JSON.stringify(JSON.stringify(payload))} });
    `;
    const child = spawn(claude, ["-e", script], { env: sandbox.env, stdio: "ignore" });
    await waitFor(() => received.text.endsWith("\n"));
    assert.equal(JSON.parse(received.text).event.pid, child.pid);
  });

  test("derrière un shell sans claude au-dessus, le pid est nul", { skip: IS_WINDOWS }, async (t) => {
    const sandbox = makeSandbox(t);
    const received = await listen(t, sandbox);
    const child = spawn("/bin/sh", ["-c", `"${NODE}" "${path.join(ROOT, "src/hook.js")}"; true`], { env: sandbox.env });
    child.stdin.end(JSON.stringify(payload));
    await waitFor(() => received.text.endsWith("\n"));
    assert.equal(JSON.parse(received.text).event.pid, null);
  });
});
