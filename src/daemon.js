import fs from "node:fs";
import net from "node:net";
import { readConfig, runtimePath } from "./config.js";
import { createDiscord } from "./discord.js";
import { resolveProject } from "./project.js";
import { applyEvent, buildCard, changeGifs, createStore, describeSessions, shouldExit, tick } from "./sessions.js";
import { daemonAddress, discordAddresses, identify, IS_WINDOWS } from "./system.js";

const TICK = 5000;
const SETTLE = 250;
const GOODBYE = 200;
const MAX_MESSAGE = 64 * 1024;
const CLIENT_TIMEOUT = 2000;
const LOG_LIMIT = 1024 * 1024;
const LOG_KEPT = 200 * 1024;
const TEXT_FIELDS = ["event", "session_id", "cwd", "model", "to_model", "tool_name", "notification_type", "source"];

const socketPath = daemonAddress();
const logPath = runtimePath("daemon.log");
const store = createStore(Date.now());

let config = null;
let discord = null;
let socketInode = null;
let settled = false;

function log(text) {
  try {
    fs.appendFileSync(logPath, `${new Date().toISOString()} ${text}\n`, { mode: 0o600 });
    if (fs.statSync(logPath).size <= LOG_LIMIT) return;
    const kept = fs.readFileSync(logPath).subarray(-LOG_KEPT);
    fs.writeFileSync(logPath, kept.subarray(kept.indexOf("\n") + 1));
  } catch {
    return;
  }
}

function currentCard() {
  return config && buildCard(store, { ...config, resolveProject }, Date.now());
}

function refresh(resend = false) {
  if (config) changeGifs(store, config, Date.now());
  discord?.setCard(currentCard(), resend);
}

function connect() {
  discord?.close();
  discord = null;
  if (!settled || !config?.applicationId || !config.connected) return;
  discord = createDiscord({ applicationId: config.applicationId, addresses: discordAddresses(), log });
}

function loadConfig() {
  const previous = config;
  try {
    config = readConfig();
  } catch (error) {
    log(error.message);
    return;
  }
  if (config.applicationId !== previous?.applicationId || config.connected !== previous.connected) connect();
}

function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

function ownsSocket() {
  return identify(socketPath) === socketInode;
}

function quit(reason) {
  log(`Arrêt : ${reason}`);
  if (IS_WINDOWS) server.close();
  else if (ownsSocket()) fs.unlinkSync(socketPath);
  discord?.close();
  setTimeout(() => process.exit(0), GOODBYE);
}

function receiveEvent(raw) {
  const event = { time: raw?.time, pid: Number.isInteger(raw?.pid) && raw.pid > 1 ? raw.pid : null };
  for (const field of TEXT_FIELDS) event[field] = typeof raw?.[field] === "string" ? raw[field] : null;
  if (!event.event || !event.session_id) return;
  applyEvent(store, event, Date.now());
  const action = store.sessions.get(event.session_id)?.action ?? "terminée";
  log(`Session ${event.session_id.slice(0, 8)} : ${event.event}, ${action}`);
  refresh();
}

function describe() {
  return {
    pid: process.pid,
    memory: process.memoryUsage().rss,
    accounts: discord?.status().accounts ?? 0,
    sessions: [...store.sessions.values()].map(({ cwd, action }) => ({ project: resolveProject(cwd).name, action })),
    choices: config ? describeSessions(store, { ...config, resolveProject }, Date.now()) : [],
    card: currentCard(),
  };
}

function handle(socket, line) {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return;
  }
  if (message?.type === "event") receiveEvent(message.event);
  if (message?.type === "reload") {
    loadConfig();
    refresh(message.resend === true);
    socket.end();
  }
  if (message?.type === "status") socket.end(`${JSON.stringify(describe())}\n`);
  if (message?.type === "stop") {
    socket.end(`${JSON.stringify({ ok: true })}\n`);
    quit("demandé");
  }
}

function onClient(socket) {
  let buffer = "";
  socket.setEncoding("utf8");
  socket.setTimeout(CLIENT_TIMEOUT, () => socket.destroy());
  socket.on("error", () => {});
  socket.on("data", (chunk) => {
    buffer += chunk;
    if (buffer.length > MAX_MESSAGE) {
      socket.destroy();
      return;
    }
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines) handle(socket, line);
  });
}

function onTick() {
  if (!ownsSocket()) {
    quit("un autre démon a pris la place");
    return;
  }
  tick(store, Date.now(), isAlive);
  refresh();
  if (shouldExit(store, Date.now())) quit("aucune session depuis 10 minutes");
}

function onListening() {
  if (!IS_WINDOWS) fs.chmodSync(socketPath, 0o600);
  socketInode = identify(socketPath);
  log(`Démarrage, pid ${process.pid}`);
  loadConfig();
  setInterval(onTick, TICK);
  setTimeout(() => {
    if (!ownsSocket()) {
      quit("un autre démon a pris la place");
      return;
    }
    settled = true;
    connect();
    refresh();
  }, SETTLE);
}

function takeOver(server) {
  const probe = net.connect(socketPath);
  probe.on("connect", () => process.exit(0));
  probe.on("error", (error) => {
    if (error.code === "ECONNREFUSED") fs.rmSync(socketPath, { force: true });
    server.listen(socketPath);
  });
}

process.on("uncaughtException", (error) => {
  log(`Erreur : ${error.stack}`);
  process.exit(1);
});

process.umask(0o077);
fs.mkdirSync(runtimePath(), { recursive: true, mode: 0o700 });
fs.chmodSync(runtimePath(), 0o700);

const server = net.createServer(onClient);
server.on("listening", onListening);
server.on("error", (error) => {
  if (error.code !== "EADDRINUSE") throw error;
  takeOver(server);
});
server.listen(socketPath);
