import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import {
  askDaemon,
  isApplicationId,
  readConfig,
  runtimePath,
  stopDaemon,
  translate,
  writeConfig,
} from "./config.js";
import { IS_WINDOWS, NODE, OWN_NODE } from "./system.js";

const SOURCE = path.resolve(import.meta.dirname, "..");
const APP_FOLDERS = ["licenses", "shared", "src", "bin"];
const COMMAND = path.join("bin", "clawd-rp.js");
const LAUNCHED = ' "%USERPROFILE%\\.clawd-rp\\app\\bin\\clawd-rp.js" %*';
const ASYNC_EVENTS = ["PreToolUse", "PostToolUse", "PostToolUseFailure"];
const EVENTS = [
  { name: "SessionStart" },
  { name: "UserPromptSubmit" },
  { name: "PreToolUse" },
  { name: "PostToolUse" },
  { name: "PostToolUseFailure" },
  { name: "PermissionRequest" },
  { name: "Notification" },
  { name: "Stop" },
  { name: "StopFailure" },
  { name: "Interrupt", since: [2, 1, 335] },
  { name: "PostModelSwitch", since: [2, 1, 251] },
  { name: "SessionEnd" },
];

function hookPath() {
  return runtimePath("app", "src", "hook.js");
}

function claudeVersion() {
  try {
    const output = execSync("claude --version", { cwd: os.homedir(), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return output.match(/(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);
  } catch {
    return [0, 0, 0];
  }
}

function isAtLeast(version, minimum) {
  const index = version.findIndex((part, position) => part !== minimum[position]);
  return index === -1 || version[index] > minimum[index];
}

function supportedEvents() {
  const version = claudeVersion();
  return EVENTS.filter(({ since }) => !since || isAtLeast(version, since)).map(({ name }) => name);
}

function entryFor(event) {
  const hook = { type: "command", command: NODE, args: [hookPath()] };
  if (ASYNC_EVENTS.includes(event)) hook.async = true;
  return { hooks: [hook] };
}

function scan(text, from = 0) {
  const skip = (position) => {
    while (/\s/.test(text[position])) position += 1;
    return position;
  };
  const match = (pattern, position) => {
    pattern.lastIndex = position;
    return pattern.exec(text)[0].length + position;
  };
  const start = skip(from);
  const isObject = text[start] === "{";
  if (text[start] === "\"") return { start, end: match(/"(?:[^"\\]+|\\.)*"/y, start) };
  if (!isObject && text[start] !== "[") return { start, end: match(/[^\s,\]}]+/y, start) };
  const children = [];
  let position = skip(start + 1);
  while (text[position] !== "}" && text[position] !== "]") {
    const child = { start: position, key: null };
    if (isObject) {
      const key = scan(text, position);
      child.key = JSON.parse(text.slice(key.start, key.end));
      position = skip(key.end) + 1;
    }
    child.value = scan(text, position);
    child.end = child.value.end;
    children.push(child);
    position = skip(child.end);
    if (text[position] === ",") position = skip(position + 1);
  }
  return { start, end: position + 1, children, isObject };
}

function member(node, key) {
  return node?.children?.findLast((child) => child.key === key);
}

function removeChild(text, node, child) {
  const { children } = node;
  const index = children.indexOf(child);
  if (children.length === 1) return text.slice(0, node.start + 1) + text.slice(node.end - 1);
  if (index === 0) return text.slice(0, child.start) + text.slice(children[1].start);
  return text.slice(0, children[index - 1].end) + text.slice(child.end);
}

function appendChild(text, node, depth, key, value) {
  const unit = text.match(/\n([ \t]+)"/)?.[1] ?? "  ";
  const newline = text.includes("\r\n") ? "\r\n" : "\n";
  const inner = newline + unit.repeat(depth + 1);
  const body = JSON.stringify(value, null, unit).replaceAll("\n", inner);
  const snippet = inner + (key ? `${JSON.stringify(key)}: ` : "") + body;
  const last = node.children.at(-1);
  if (last) return `${text.slice(0, last.end)},${snippet}${text.slice(last.end)}`;
  return text.slice(0, node.start + 1) + snippet + newline + unit.repeat(depth) + text.slice(node.end - 1);
}

function isOurs(hook) {
  return [hook?.command, ...(Array.isArray(hook?.args) ? hook.args : [])].some(
    (part) => typeof part === "string" && part.includes(hookPath()),
  );
}

function findOurs(text) {
  const root = scan(text);
  const hooks = member(root, "hooks");
  const found = [];
  for (const event of hooks?.value.children ?? []) {
    for (const group of event.value.children ?? []) {
      const list = member(group.value, "hooks")?.value;
      for (const hook of list?.children ?? []) {
        if (isOurs(JSON.parse(text.slice(hook.value.start, hook.value.end)))) found.push({ root, hooks, event, group, list, hook });
      }
    }
  }
  return found;
}

function removeOurs(text) {
  for (;;) {
    const [first] = findOurs(text);
    if (!first) return text;
    const { root, hooks, event, group, list, hook } = first;
    if (list.children.length > 1) text = removeChild(text, list, hook);
    else if (event.value.children.length > 1) text = removeChild(text, event.value, group);
    else if (hooks.value.children.length > 1) text = removeChild(text, hooks.value, event);
    else text = removeChild(text, root, hooks);
  }
}

function addOurs(text, events) {
  for (const event of events) {
    const root = scan(text);
    const hooks = member(root, "hooks")?.value;
    const list = member(hooks, event)?.value;
    if (list) text = appendChild(text, list, 2, null, entryFor(event));
    else if (hooks) text = appendChild(text, hooks, 1, event, [entryFor(event)]);
    else text = appendChild(text, root, 0, "hooks", { [event]: [entryFor(event)] });
  }
  return text;
}

function isInstalled(text, events) {
  const found = findOurs(text).map(({ event, group }) => [
    event.key,
    JSON.parse(text.slice(group.value.start, group.value.end)),
  ]);
  const wanted = events.map((event) => [event, entryFor(event)]);
  return found.length === wanted.length && wanted.every((entry) => found.some((other) => isDeepStrictEqual(entry, other)));
}

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readSettings() {
  const file = path.join(os.homedir(), ".claude", "settings.json");
  if (!fs.lstatSync(file, { throwIfNoEntry: false })) return { file, text: null };
  let target = file;
  let text;
  let data;
  try {
    target = fs.realpathSync(file);
    text = fs.readFileSync(target, "utf8");
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(translate("settingsUnreadable", file, error.message));
  }
  const hooks = data?.hooks ?? {};
  const isValid = isPlainObject(data) && data.hooks !== null && isPlainObject(hooks);
  if (!isValid || !Object.values(hooks).every(Array.isArray)) {
    throw new Error(translate("settingsUnexpected", file));
  }
  return { file: target, text };
}

function foreignPart(text) {
  const { hooks = {}, ...rest } = JSON.parse(text);
  const groups = Object.entries(hooks).flatMap(([event, list]) =>
    list
      .filter((group) => !group?.hooks?.length || !group.hooks.every(isOurs))
      .map((group) => [event, { ...group, hooks: group?.hooks?.filter((hook) => !isOurs(hook)) }]),
  );
  return { rest, groups };
}

function backUp(file) {
  const stamp = new Date().toISOString().replace(/\D/g, "");
  const backup = path.join(os.homedir(), ".claude", `settings.json.bak-clawd-rp-${stamp}`);
  fs.copyFileSync(file, backup, fs.constants.COPYFILE_EXCL);
  return backup;
}

function writeSettings({ file, text }, next) {
  if (!isDeepStrictEqual(foreignPart(next), foreignPart(text ?? "{}"))) {
    throw new Error(translate("settingsForeign", file));
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const backup = text === null ? null : backUp(file);
  const mode = text === null ? 0o600 : fs.statSync(file).mode & 0o7777;
  const temporary = `${file}.clawd-rp-${process.pid}.tmp`;
  try {
    fs.writeFileSync(temporary, next, { mode });
    fs.chmodSync(temporary, mode);
    if (text !== null && fs.readFileSync(file, "utf8") !== text) {
      throw new Error(translate("settingsRace", file));
    }
    fs.renameSync(temporary, file);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
  return backup;
}

function linkTarget() {
  return runtimePath("app", "bin", "clawd-rp.js");
}

function readLink(link) {
  const stat = fs.lstatSync(link, { throwIfNoEntry: false });
  if (!stat) return "absent";
  if (IS_WINDOWS) return stat.isFile() && fs.readFileSync(link, "utf8").includes(LAUNCHED) ? "ours" : "foreign";
  return stat.isSymbolicLink() && fs.readlinkSync(link) === linkTarget() ? "ours" : "foreign";
}

function launcher() {
  const leaveFile = "@goto #_# 2>nul ||";
  if (NODE.startsWith(OWN_NODE)) return `${leaveFile} "%USERPROFILE%${NODE.slice(os.homedir().length)}"${LAUNCHED}\r\n`;
  const findNode = '@setlocal\r\n@for %%n in (node.exe) do @set "NODE=%%~$PATH:n"\r\n';
  return `${findNode}${leaveFile} "%NODE%"${LAUNCHED}\r\n`;
}

function createLink(link) {
  fs.mkdirSync(path.dirname(link), { recursive: true });
  if (IS_WINDOWS) fs.writeFileSync(link, launcher());
  else fs.symlinkSync(linkTarget(), link);
}

function filesIn(root) {
  return APP_FOLDERS.flatMap((folder) => {
    const target = path.join(root, folder);
    return fs.existsSync(target) ? fs.readdirSync(target).map((name) => path.join(folder, name)) : [];
  }).filter((file) => /\.(js|json|html|css|txt)$/.test(file));
}

function copyApp() {
  let changed = false;
  const files = ["package.json", "LICENSE.md", ...filesIn(SOURCE)];
  for (const file of files) {
    let content = fs.readFileSync(path.join(SOURCE, file));
    if (file === COMMAND) content = Buffer.from(content.toString().replace(/^#!.*/, `#!${NODE}`));
    const target = runtimePath("app", file);
    if (fs.existsSync(target) && fs.readFileSync(target).equals(content)) continue;
    const temporary = `${target}.tmp`;
    fs.mkdirSync(path.dirname(target), { recursive: true, mode: 0o700 });
    fs.writeFileSync(temporary, content, { mode: file === COMMAND ? 0o755 : 0o644 });
    fs.renameSync(temporary, target);
    changed = true;
  }
  for (const file of filesIn(runtimePath("app"))) {
    if (files.includes(file)) continue;
    fs.rmSync(runtimePath("app", file));
    changed = true;
  }
  return changed;
}

export async function install({ applicationId, link }) {
  if (applicationId && !isApplicationId(applicationId)) {
    throw new Error(translate("badApplicationId"));
  }
  const config = readConfig();
  const nextConfig = { ...config, applicationId: applicationId || config.applicationId };
  if (!nextConfig.applicationId) {
    throw new Error(translate("missingApplicationId", "clawd-rp install --app-id <id>"));
  }
  const settings = readSettings();
  const linkState = readLink(link);
  if (linkState === "foreign") throw new Error(translate("linkForeign", link));

  const events = supportedEvents();
  const text = settings.text ?? "{}\n";
  const isNewConfig = !isDeepStrictEqual(config, nextConfig);
  const isNewHooks = !isInstalled(text, events);

  if (isNewConfig) writeConfig(nextConfig);
  const isNewApp = copyApp();
  if (linkState === "absent" || (IS_WINDOWS && fs.readFileSync(link, "utf8") !== launcher())) createLink(link);
  const backup = isNewHooks ? writeSettings(settings, addOurs(removeOurs(text), events)) : null;
  if (isNewApp) await stopDaemon();
  else if (isNewConfig) await askDaemon({ type: "reload" });
  return { changed: isNewConfig || isNewApp || isNewHooks || linkState === "absent", backup, events };
}

export async function uninstall({ link }) {
  const settings = readSettings();
  const next = settings.text === null ? null : removeOurs(settings.text);
  const backup = next === settings.text ? null : writeSettings(settings, next);
  await stopDaemon();
  if (readLink(link) === "ours") fs.unlinkSync(link);
  fs.rmSync(runtimePath("app"), { recursive: true, force: true });
  for (const name of fs.existsSync(runtimePath()) ? fs.readdirSync(runtimePath()) : []) {
    const isRunning = IS_WINDOWS && process.execPath.startsWith(runtimePath(name));
    if (name.startsWith("node-") && !isRunning) fs.rmSync(runtimePath(name), { recursive: true, force: true });
  }
  return { backup };
}
