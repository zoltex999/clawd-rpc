import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const HOMEBREW = "/opt/homebrew/bin";
const PIPES = "\\\\.\\pipe\\";

export const IS_WINDOWS = process.platform === "win32";
export const OWN_NODE = path.join(os.homedir(), ".clawd-rp", "node-");
export const NODE = findNode();

function findNode() {
  if (process.execPath.startsWith(OWN_NODE)) return process.execPath;
  const current = fs.realpathSync.native(process.execPath);
  if (IS_WINDOWS) return current;
  const shared = path.join(HOMEBREW, "node");
  return fs.existsSync(shared) ? shared : current;
}

export function daemonAddress() {
  if (!IS_WINDOWS) return path.join(os.homedir(), ".clawd-rp", "daemon.sock");
  return `${PIPES}clawd-rp-${os.homedir().replace(/[\\/:]/g, "-")}`;
}

export function discordAddress() {
  if (IS_WINDOWS) return process.env.CLAWD_RP_DISCORD || `${PIPES}discord-ipc-`;
  const folder =
    process.env.TMPDIR || execFileSync("/usr/bin/getconf", ["DARWIN_USER_TEMP_DIR"], { encoding: "utf8" }).trim();
  return path.join(folder, "discord-ipc-");
}

export function identify(address) {
  if (IS_WINDOWS) return fs.readdirSync(PIPES).includes(address.slice(PIPES.length)) ? 1 : null;
  try {
    return fs.statSync(address).ino;
  } catch {
    return null;
  }
}

export function commandLink() {
  if (process.env.CLAWD_RP_LINK) return process.env.CLAWD_RP_LINK;
  if (!IS_WINDOWS) {
    return path.join(fs.existsSync(HOMEBREW) ? HOMEBREW : path.join(os.homedir(), ".local", "bin"), "clawd-rp");
  }
  return path.join(os.homedir(), "AppData", "Local", "Microsoft", "WindowsApps", "clawd-rp.cmd");
}

export function openInBrowser(url) {
  const [command, ...args] = IS_WINDOWS
    ? [path.join(process.env.SystemRoot, "System32", "rundll32.exe"), "url.dll,FileProtocolHandler", url]
    : ["open", url];
  spawn(command, args, { stdio: "ignore" }).on("error", () => {});
}
