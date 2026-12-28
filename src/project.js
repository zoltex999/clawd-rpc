import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function realPath(folder) {
  try {
    return fs.realpathSync.native(folder);
  } catch {
    const parent = path.dirname(folder);
    return parent === folder ? folder : path.join(realPath(parent), path.basename(folder));
  }
}

function isBoundary(folder) {
  return folder === path.parse(folder).root || folder === realPath(os.homedir());
}

function isOnOtherShare(target, folder) {
  const { root } = path.parse(target);
  return root.startsWith("\\\\") && root.toLowerCase() !== path.parse(folder).root.toLowerCase();
}

function mainRepo(folder, gitFile) {
  const target = fs.readFileSync(gitFile, "utf8").match(/^gitdir: (.+)$/m)?.[1].trim();
  if (!target) return folder;
  const gitDir = path.resolve(folder, target);
  if (isOnOtherShare(gitDir, folder)) return null;
  try {
    const common = path.resolve(gitDir, fs.readFileSync(path.join(gitDir, "commondir"), "utf8").trim());
    if (isOnOtherShare(common, folder)) return null;
    return path.basename(common) === ".git" ? path.dirname(common) : common;
  } catch {
    return gitDir.match(/^(.+)[\\/]\.git[\\/]worktrees[\\/][^\\/]+$/)?.[1] ?? folder;
  }
}

function findRoot(start) {
  for (let folder = start; !isBoundary(folder); folder = path.dirname(folder)) {
    const git = path.join(folder, ".git");
    try {
      return fs.statSync(git).isDirectory() ? folder : mainRepo(folder, git);
    } catch {
      continue;
    }
  }
  return start;
}

export function resolveProject(cwd) {
  if (!cwd) return { name: null, root: null, cwd: null };
  const folder = realPath(path.resolve(cwd));
  const found = findRoot(folder);
  if (!found) return { name: null, root: folder, cwd: folder };
  const root = realPath(found);
  const name = path.basename(root).replace(/(.)\.git$/, "$1");
  const isPrivateName = name.toLowerCase() === os.userInfo().username.toLowerCase();
  return { name: isBoundary(root) || isPrivateName ? null : name, root, cwd: folder };
}

export function isHidden({ root, cwd }, hidden) {
  return hidden.some((entry) =>
    [root, cwd].some((folder) => folder === entry || (!isBoundary(entry) && folder?.startsWith(entry + path.sep))),
  );
}
