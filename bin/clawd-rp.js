#!/opt/homebrew/bin/node
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { askDaemon, readConfig, stopDaemon, translate, writeConfig } from "../src/config.js";
import { closestGif, gifName, isGif } from "../src/gifs.js";
import { install, uninstall } from "../src/install.js";
import { isHidden, resolveProject } from "../src/project.js";
import { commandLink, NODE } from "../src/system.js";

const HELP = [
  ["install [--app-id <id>]", "helpInstall"],
  ["uninstall", "helpUninstall"],
  ["gif", "helpGallery"],
  ["gif <id>", "helpGif"],
  ["hide [path]", "helpHide"],
  ["show [path]", "helpShow"],
  ["status", "helpStatus"],
  ["stop", "helpStop"],
];

function helpText() {
  return HELP.map(([command, key]) => `clawd-rp ${command.padEnd(26)}${translate(key)}`).join("\n");
}

async function saveConfig(config) {
  writeConfig(config);
  await askDaemon({ type: "reload" });
}

async function runInstall(args) {
  const isValid = args.length === 0 || (args.length === 2 && args[0] === "--app-id");
  if (!isValid) throw new Error(translate("usage", "clawd-rp install [--app-id <id>]"));
  const { changed, backup, events } = await install({ applicationId: args[1], link: commandLink() });
  if (backup) console.log(translate("backup", backup));
  console.log(changed ? translate("installed", events.length) : translate("unchanged"));
}

async function runUninstall() {
  const { backup } = await uninstall({ link: commandLink() });
  if (backup) console.log(translate("backup", backup));
  console.log(translate("uninstalled"));
}

function openGallery() {
  return new Promise((resolve, reject) => {
    const script = path.resolve(import.meta.dirname, "../src/picker.js");
    const child = spawn(NODE, [script], { detached: true, stdio: ["ignore", "pipe", "ignore"], windowsHide: true });
    child.on("error", reject);
    child.on("exit", () => reject(new Error(translate("galleryFailed"))));
    child.stdout.once("data", (chunk) => {
      console.log(translate("galleryOpen", chunk.toString().trim()));
      child.removeAllListeners("exit");
      child.stdout.destroy();
      child.unref();
      resolve();
    });
  });
}

async function runGif([id]) {
  if (!id) {
    await openGallery();
    return;
  }
  const config = readConfig();
  if (!isGif(id)) throw new Error(translate("unknownGif", id, closestGif(config.language, id)));
  await saveConfig({ ...config, gif: id, random: false });
  console.log(translate("chosenGif", gifName(config.language, id)));
}

async function runHide([folder = process.cwd()]) {
  if (!fs.existsSync(folder)) throw new Error(translate("missingFolder", folder));
  const { root } = resolveProject(folder);
  const config = readConfig();
  if (!config.hidden.includes(root)) await saveConfig({ ...config, hidden: [...config.hidden, root] });
  console.log(translate("projectHidden", root));
}

async function runShow([folder = process.cwd()]) {
  const project = resolveProject(folder);
  const { root } = project;
  const config = readConfig();
  const hidden = config.hidden.filter((entry) => entry !== root);
  if (hidden.length !== config.hidden.length) await saveConfig({ ...config, hidden });
  const parent = hidden.find((entry) => isHidden(project, [entry]));
  if (parent) throw new Error(translate("stillHidden", parent));
  console.log(translate("projectVisible", root));
}

async function runStatus() {
  const config = readConfig();
  const daemon = await askDaemon({ type: "status" });
  if (daemon) {
    const { pid, memory, accounts, sessions, card } = daemon;
    console.log(translate("daemonOn", pid, Math.round(memory / 1024 / 1024)));
    if (!config.connected) console.log(translate("discordPaused"));
    else console.log(accounts ? translate("discordOn", accounts) : translate("discordOff"));
    console.log(translate("sessions", sessions.length));
    for (const { project, action } of sessions) console.log(`  ${project ?? translate("noProject")} : ${translate(action)}`);
    const lines = card && [card.details, card.state].filter(Boolean).join(" | ");
    console.log(translate("cardStatus", card ? lines || translate("gifOnly") : translate("empty")));
  } else {
    console.log(translate("daemonOff"));
  }
  const gif = translate("gifStatus", gifName(config.language, config.gif), config.gif);
  console.log(config.random ? translate("random") : gif);
  console.log(translate("hiddenProjects", config.hidden.length));
  for (const root of config.hidden) console.log(`  ${root}`);
}

async function runStop() {
  console.log(translate((await stopDaemon()) ? "stopped" : "notRunning"));
}

const COMMANDS = new Map([
  ["install", runInstall],
  ["uninstall", runUninstall],
  ["gif", runGif],
  ["hide", runHide],
  ["show", runShow],
  ["status", runStatus],
  ["stop", runStop],
  ["help", () => console.log(helpText())],
]);

const [name = "help", ...args] = process.argv.slice(2);
try {
  const command = COMMANDS.get(name.replace(/^--/, ""));
  if (!command) throw new Error(`${translate("unknownCommand", name)}\n\n${helpText()}`);
  await command(args);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
