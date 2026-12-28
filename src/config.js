import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { DEFAULT_GIF, isGif } from "./gifs.js";
import { ACTIVITY_TYPES, isButton } from "./labels.js";
import { DEFAULT_LANGUAGE, isLanguage, say } from "./languages.js";
import { realPath } from "./project.js";
import { daemonAddress, identify } from "./system.js";

const DAEMON_TIMEOUT = 2000;
const MAX_BUTTONS = 2;
const DELAYS = [0, 5, 15, 30];
const DEFAULT_ACTIVITY = "playing";
const SHOW = { project: true, sessions: true, action: true, model: true, time: true };

export function runtimePath(...parts) {
  return path.join(os.homedir(), ".clawd-rp", ...parts);
}

export function isApplicationId(value) {
  return typeof value === "string" && /^\d{17,20}$/.test(value);
}

function isShow(value) {
  const isObject = value !== null && typeof value === "object" && !Array.isArray(value);
  return isObject && Object.values(value).every((entry) => typeof entry === "boolean");
}

export function readConfig() {
  const file = runtimePath("config.json");
  let text;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return {
      applicationId: null,
      gif: DEFAULT_GIF,
      hidden: [],
      show: SHOW,
      activity: DEFAULT_ACTIVITY,
      buttons: [],
      random: false,
      every: 0,
      playlist: [],
      pause: 0,
      session: null,
      compact: false,
      connected: true,
      language: DEFAULT_LANGUAGE,
    };
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  const { hidden = [], show = {}, connected = true } = data ?? {};
  const language = isLanguage(data?.language) ? data.language : DEFAULT_LANGUAGE;
  const isHiddenValid = Array.isArray(hidden) && hidden.every((entry) => typeof entry === "string");
  if (!data || !isHiddenValid || !isShow(show) || typeof connected !== "boolean") {
    throw new Error(say(language, "damaged", file));
  }
  const buttons = Array.isArray(data.buttons) ? data.buttons.filter(isButton).slice(0, MAX_BUTTONS) : [];
  return {
    applicationId: isApplicationId(data.applicationId) ? data.applicationId : null,
    gif: isGif(data.gif) ? data.gif : DEFAULT_GIF,
    hidden: hidden.map(realPath),
    show: { ...SHOW, ...show },
    activity: Object.hasOwn(ACTIVITY_TYPES, data.activity) ? data.activity : DEFAULT_ACTIVITY,
    buttons: buttons.map(({ label, url }) => ({ label, url })),
    random: data.random === true,
    every: DELAYS.includes(data.every) ? data.every : 0,
    playlist: Array.isArray(data.playlist) ? [...new Set(data.playlist.filter(isGif))] : [],
    pause: DELAYS.includes(data.pause) ? data.pause : 0,
    session: typeof data.session === "string" ? data.session : null,
    compact: data.compact === true,
    connected,
    language,
  };
}

export function translate(key, ...values) {
  let language;
  try {
    language = readConfig().language;
  } catch {
    language = DEFAULT_LANGUAGE;
  }
  return say(language, key, ...values);
}

export function writeConfig(config) {
  fs.mkdirSync(runtimePath(), { recursive: true, mode: 0o700 });
  fs.chmodSync(runtimePath(), 0o700);
  const temporary = runtimePath(`config.json.${process.pid}.tmp`);
  fs.writeFileSync(temporary, `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600 });
  fs.renameSync(temporary, runtimePath("config.json"));
}

export function askDaemon(message) {
  return new Promise((resolve) => {
    const socket = net.connect(daemonAddress());
    let text = "";
    socket.setTimeout(DAEMON_TIMEOUT, () => socket.destroy());
    socket.on("connect", () => socket.write(`${JSON.stringify(message)}\n`));
    socket.on("data", (chunk) => (text += chunk));
    socket.on("error", () => {});
    socket.on("close", () => {
      try {
        resolve(JSON.parse(text));
      } catch {
        resolve(null);
      }
    });
  });
}

export async function stopDaemon() {
  const answer = await askDaemon({ type: "stop" });
  const limit = Date.now() + DAEMON_TIMEOUT;
  while (answer && identify(daemonAddress()) && Date.now() < limit) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return Boolean(answer);
}
