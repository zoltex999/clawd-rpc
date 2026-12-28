import { execFileSync, spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { daemonAddress, IS_WINDOWS, NODE } from "./system.js";

const CONNECT_TIMEOUT = 300;
const RETRY_LIMIT = 500;
const RETRY_PAUSE = 40;
const HARD_LIMIT = 2000;
const SHELLS = ["sh", "bash", "zsh", "dash", "fish", "ksh", "tcsh"];
const FIELDS = [
  "session_id",
  "cwd",
  "model",
  "to_model",
  "tool_name",
  "notification_type",
  "source",
  "reason",
];

function quit() {
  process.exit(0);
}

process.on("uncaughtException", quit);
process.on("unhandledRejection", quit);
setTimeout(quit, HARD_LIMIT);

function readProcess(pid) {
  const line = execFileSync("/bin/ps", ["-o", "ppid=,comm=", "-p", String(pid)], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    timeout: 300,
  });
  const [, parent, command] = line.match(/^\s*(\d+)\s+(.+?)\s*$/m);
  return { parent: Number(parent), command };
}

function isShell(command) {
  return SHELLS.includes(path.basename(command).replace(/^-/, ""));
}

function findClaudePid() {
  if (IS_WINDOWS) return process.ppid;
  try {
    let pid = process.ppid;
    let { parent, command } = readProcess(pid);
    if (!isShell(command)) return pid;
    while (isShell(command) && parent > 1) {
      pid = parent;
      ({ parent, command } = readProcess(pid));
    }
    return /claude/i.test(command) ? pid : null;
  } catch {
    return null;
  }
}

function deliver(line) {
  return new Promise((resolve) => {
    const socket = net.connect(daemonAddress());
    const finish = (delivered) => {
      clearTimeout(timer);
      socket.destroy();
      resolve(delivered);
    };
    const timer = setTimeout(finish, CONNECT_TIMEOUT, false);
    socket.on("error", () => finish(false));
    socket.on("connect", () => socket.end(line, () => finish(true)));
  });
}

function startDaemon() {
  const { HOME, USERPROFILE, TMPDIR, XDG_RUNTIME_DIR, PATH } = process.env;
  const known = { HOME, USERPROFILE, TMPDIR, XDG_RUNTIME_DIR, PATH };
  const env = Object.fromEntries(Object.entries(known).filter(([, value]) => value));
  const daemon = spawn(NODE, [path.join(import.meta.dirname, "daemon.js")], {
    cwd: "/",
    detached: true,
    env,
    stdio: "ignore",
    windowsHide: true,
  });
  daemon.on("error", () => {});
  daemon.unref();
}

async function readInput() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

const input = await readInput();
if (!input?.hook_event_name || !input.session_id) quit();

const event = { event: input.hook_event_name, time: performance.timeOrigin, pid: findClaudePid() };
for (const field of FIELDS) {
  if (typeof input[field] === "string") event[field] = input[field];
}
const line = `${JSON.stringify({ type: "event", event })}\n`;

if (!(await deliver(line)) && event.event !== "SessionEnd") {
  startDaemon();
  const limit = performance.now() + RETRY_LIMIT;
  while (performance.now() < limit) {
    await new Promise((resolve) => setTimeout(resolve, RETRY_PAUSE));
    if (await deliver(line)) break;
  }
}
quit();
