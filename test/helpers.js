import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { IS_LINUX, IS_WINDOWS, NODE } from "../src/system.js";

export { IS_LINUX, IS_WINDOWS, NODE };
export const ROOT = path.resolve(import.meta.dirname, "..");
export const APPLICATION_ID = "123456789012345678";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function waitFor(check, timeout = 5000) {
  const limit = Date.now() + timeout;
  while (Date.now() < limit) {
    const value = await check();
    if (value) return value;
    await sleep(20);
  }
  throw new Error(`Condition jamais remplie après ${timeout} ms : ${check}`);
}

export function makeSandbox(t, config = { applicationId: APPLICATION_ID, gif: "campfire", hidden: [] }) {
  const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), "rp-")));
  const home = path.join(base, "h");
  const tmp = path.join(base, "t");
  const bin = path.join(base, "b");
  for (const folder of [home, tmp, bin]) fs.mkdirSync(folder);
  const runtime = path.join(home, ".clawd-rp");
  if (config) {
    fs.mkdirSync(runtime, { mode: 0o700 });
    fs.writeFileSync(path.join(runtime, "config.json"), JSON.stringify(config));
  }
  const discord = IS_WINDOWS ? `\\\\.\\pipe\\${path.basename(base)}-discord-ipc-` : path.join(tmp, "discord-ipc-");
  const socketPath = IS_WINDOWS
    ? `\\\\.\\pipe\\clawd-rp-${home.replace(/[\\/:]/g, "-")}`
    : path.join(runtime, "daemon.sock");
  const env = IS_WINDOWS
    ? { USERPROFILE: home, CLAWD_RP_DISCORD: discord, CLAWD_RP_LANGUAGE: "fr", PATH: [bin, process.env.PATH].join(";") }
    : { HOME: home, TMPDIR: tmp, XDG_RUNTIME_DIR: tmp, CLAWD_RP_LANGUAGE: "fr", PATH: `${bin}:/usr/bin:/bin` };
  t.after(async () => {
    await ask(socketPath, { type: "stop" }).catch(() => {});
    await sleep(100);
    fs.rmSync(base, { recursive: true, force: true, maxRetries: 20 });
  });
  return { base, home, bin, runtime, discord, socketPath, env };
}

export function writeExecutable(file, lines) {
  fs.writeFileSync(file, `#!/bin/sh\n${lines}\n`, { mode: 0o755 });
}

export function useHome(t, home) {
  const wanted = { [IS_WINDOWS ? "USERPROFILE" : "HOME"]: home, CLAWD_RP_LANGUAGE: "fr" };
  const previous = { ...process.env };
  Object.assign(process.env, wanted);
  t.after(() => {
    for (const key of Object.keys(wanted)) {
      if (key in previous) process.env[key] = previous[key];
      else delete process.env[key];
    }
  });
}

export function killListener(port) {
  if (!IS_WINDOWS) {
    process.kill(Number(execFileSync(IS_LINUX ? "lsof" : "/usr/sbin/lsof", ["-ti", `tcp:${port}`, "-sTCP:LISTEN"], { encoding: "utf8" })));
    return;
  }
  const lines = execFileSync("netstat", ["-ano", "-p", "tcp"], { encoding: "utf8" }).split("\r\n");
  const line = lines.find((entry) => entry.includes(`127.0.0.1:${port} `) && entry.includes("0.0.0.0:0"));
  process.kill(Number(line.trim().split(/\s+/).at(-1)));
}

export function run(script, { args = [], env, input = "", cwd } = {}) {
  return new Promise((resolve) => {
    const child = spawn(NODE, [path.resolve(ROOT, script), ...args], { env, cwd });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.stdin.on("error", () => {});
    child.on("close", (code) => resolve({ code, stdout, stderr }));
    child.stdin.end(input);
  });
}

export function startDaemon(t, sandbox) {
  const child = spawn(NODE, [path.join(ROOT, "src/daemon.js")], { env: sandbox.env, stdio: "ignore" });
  child.exited = new Promise((resolve) => child.on("exit", resolve));
  t.after(() => child.kill("SIGKILL"));
  return child;
}

export function ask(socketPath, message) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(socketPath);
    let text = "";
    socket.on("connect", () => socket.write(`${JSON.stringify(message)}\n`));
    socket.setTimeout(1000, () => socket.destroy());
    socket.on("data", (chunk) => (text += chunk));
    socket.on("error", reject);
    socket.on("close", () => {
      try {
        resolve(JSON.parse(text));
      } catch {
        resolve(null);
      }
    });
  });
}

export function send(socketPath, message) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(socketPath, () => socket.end(`${JSON.stringify(message)}\n`));
    socket.on("error", reject);
    socket.on("close", resolve);
    socket.resume();
  });
}

export function frame(opcode, payload) {
  const body = Buffer.from(JSON.stringify(payload));
  const header = Buffer.alloc(8);
  header.writeUInt32LE(opcode, 0);
  header.writeUInt32LE(body.length, 4);
  return Buffer.concat([header, body]);
}

export async function fakeDiscord(t, address, index = 0, userId = "user-1") {
  const file = `${address}${index}`;
  const fake = { file, frames: [], updates: [], handshakes: 0, sockets: new Set() };
  const server = net.createServer((socket) => {
    fake.sockets.add(socket);
    let buffer = Buffer.alloc(0);
    socket.on("error", () => {});
    socket.on("close", () => fake.sockets.delete(socket));
    socket.on("data", (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 8 && buffer.length >= 8 + buffer.readUInt32LE(4)) {
        const opcode = buffer.readUInt32LE(0);
        const end = 8 + buffer.readUInt32LE(4);
        const payload = JSON.parse(buffer.subarray(8, end).toString("utf8"));
        buffer = buffer.subarray(end);
        fake.frames.push({ opcode, payload });
        if (opcode === 0) {
          fake.handshakes += 1;
          fake.greet(socket);
        }
        if (opcode === 1 && payload.cmd === "SET_ACTIVITY") {
          fake.updates.push({ at: Date.now(), activity: payload.args.activity ?? null, payload });
          fake.answer(socket, payload);
        }
      }
    });
  });
  fake.greet = (socket) =>
    socket.write(frame(1, { cmd: "DISPATCH", evt: "READY", data: { v: 1, user: { id: userId } } }));
  fake.answer = (socket, payload) =>
    socket.write(frame(1, { cmd: "SET_ACTIVITY", evt: null, data: {}, nonce: payload.nonce }));
  fake.stop = async () => {
    for (const socket of fake.sockets) socket.destroy();
    if (server.listening) await new Promise((resolve) => server.close(resolve));
  };
  await new Promise((resolve) => server.listen(file, resolve));
  t.after(fake.stop);
  return fake;
}
