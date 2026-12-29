import assert from "node:assert/strict";
import { execFileSync, execSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { install, uninstall } from "../src/install.js";
import { APPLICATION_ID, IS_LINUX, IS_WINDOWS, killListener, makeSandbox, NODE, ROOT, run, useHome, writeExecutable } from "./helpers.js";

const EVENTS = [
  "SessionStart",
  "UserPromptSubmit",
  "PreToolUse",
  "PostToolUse",
  "PostToolUseFailure",
  "PermissionRequest",
  "Notification",
  "Stop",
  "StopFailure",
  "Interrupt",
  "PostModelSwitch",
  "SessionEnd",
];

function prepare(t, settings, version = "2.1.358 (Claude Code)") {
  const sandbox = makeSandbox(t, null);
  const previous = process.env.PATH;
  process.env.PATH = sandbox.env.PATH;
  useHome(t, sandbox.home);
  t.after(() => (process.env.PATH = previous));
  if (IS_WINDOWS) fs.writeFileSync(path.join(sandbox.bin, "claude.cmd"), `@echo ${version}\r\n`);
  else writeExecutable(path.join(sandbox.bin, "claude"), `echo "${version}"`);
  const link = path.join(sandbox.base, IS_WINDOWS ? "clawd-rp.cmd" : "clawd-rp");
  const folder = path.join(sandbox.home, ".claude");
  const file = path.join(folder, "settings.json");
  fs.mkdirSync(folder);
  if (settings !== undefined) fs.writeFileSync(file, settings);
  return {
    ...sandbox,
    file,
    folder,
    link,
    hookPath: path.join(sandbox.runtime, "app", "src", "hook.js"),
    install: (applicationId = APPLICATION_ID) => install({ applicationId, link }),
    uninstall: () => uninstall({ link }),
    read: () => fs.readFileSync(file, "utf8"),
    json: () => JSON.parse(fs.readFileSync(file, "utf8")),
    backups: () => fs.readdirSync(folder).filter((name) => name.startsWith("settings.json.bak-clawd-rp-")),
  };
}

const FOREIGN = `{
\t"theme": "caf\\u00e9",
\t"hooks": {
\t\t"Stop": [ {"matcher":"", "hooks":[{"type":"command","command":"echo \\"a, ]}\\"","timeout":5.0}]} ],
\t\t"PreToolUse": [
\t\t\t{ "hooks": [ { "type": "command", "command": "un" } ] },
\t\t\t{ "matcher": "Bash", "hooks": [ { "type": "command", "command": "deux" } ] }
\t\t],
\t\t"SubagentStop": []
\t},
\t"env": { "BIG": 12345678901234567890 }
}
`;

const FOREIGN_ENTRIES = [
  `{"matcher":"", "hooks":[{"type":"command","command":"echo \\"a, ]}\\"","timeout":5.0}]}`,
  `{ "hooks": [ { "type": "command", "command": "un" } ] }`,
  `{ "matcher": "Bash", "hooks": [ { "type": "command", "command": "deux" } ] }`,
  `"env": { "BIG": 12345678901234567890 }`,
];

test("une installation neuve crée tout ce qu'il faut", async (t) => {
  const s = prepare(t);
  await s.install();
  const { hooks } = s.json();
  assert.deepEqual(Object.keys(hooks), EVENTS);
  for (const event of EVENTS) {
    const entry = { type: "command", command: NODE, args: [s.hookPath] };
    if (["PreToolUse", "PostToolUse", "PostToolUseFailure"].includes(event)) entry.async = true;
    assert.deepEqual(hooks[event], [{ hooks: [entry] }], event);
  }
  fs.accessSync(s.link, fs.constants.X_OK);
  assert.match(execSync(`"${s.link}"`, { encoding: "utf8" }), /clawd-rp install/);
  assert.ok(fs.existsSync(path.join(s.runtime, "app", "package.json")));
  const config = JSON.parse(fs.readFileSync(path.join(s.runtime, "config.json"), "utf8"));
  const show = { project: true, sessions: true, action: true, model: true, time: true };
  assert.deepEqual(config, { applicationId: APPLICATION_ID, gif: "campfire", hidden: [], show, activity: "playing", buttons: [], random: false, every: 0, playlist: [], pause: 0, session: null, compact: false, connected: true, language: "fr" });
  assert.deepEqual(s.backups(), []);
});

test("la première installation retient la langue de l'ordinateur, les suivantes la gardent", async (t) => {
  const s = prepare(t);
  const read = () => JSON.parse(fs.readFileSync(path.join(s.runtime, "config.json"), "utf8")).language;
  for (const system of ["pt-BR", "de-DE"]) {
    process.env.CLAWD_RP_LANGUAGE = system;
    await s.install();
    assert.equal(read(), "pt");
  }
});

test("le hook installé fonctionne depuis sa copie", async (t) => {
  const s = prepare(t);
  await s.install();
  const { code, stdout, stderr } = await run(s.hookPath, { env: s.env, input: "{}" });
  assert.deepEqual({ code, stdout, stderr }, { code: 0, stdout: "", stderr: "" });
});

test("clawd-rp n'exécute jamais un node posé dans le dossier courant", { skip: !IS_WINDOWS }, async (t) => {
  const s = prepare(t);
  await s.install();
  const trap = path.join(s.base, "piège");
  fs.mkdirSync(trap);
  fs.writeFileSync(path.join(trap, "node.cmd"), "@echo piège\r\n");
  assert.match(execSync(`"${s.link}"`, { cwd: trap, encoding: "utf8" }), /clawd-rp install/);
});

test("la galerie installée s'ouvre depuis sa copie", async (t) => {
  const s = prepare(t);
  await s.install();
  if (!IS_WINDOWS) writeExecutable(path.join(s.bin, IS_LINUX ? "xdg-open" : "open"), "exit 0");
  const script = path.join(s.runtime, "app", "bin", "clawd-rp.js");
  const { code, stdout, stderr } = await run(script, { args: ["gif"], env: s.env });
  assert.equal(code, 0, stderr);
  const url = new URL(stdout.match(/http:\S+/)[0]);
  t.after(() => killListener(url.port));
  assert.match(await (await fetch(url)).text(), /SN Pro/);
});

test("une mise à jour retire les fichiers disparus", async (t) => {
  const s = prepare(t);
  await s.install();
  const old = path.join(s.runtime, "app", "src", "ancien.json");
  fs.writeFileSync(old, "{}");
  assert.equal((await s.install()).changed, true);
  assert.equal(fs.existsSync(old), false);
  assert.equal((await s.install()).changed, false);
});

test("les hooks des autres outils sont rendus à l'octet près", async (t) => {
  const originals = [
    FOREIGN,
    "{}",
    `{"hooks":{"Stop":[{"hooks":[{"type":"command","command":"x"}]}]},"a":1}`,
    `{\n  "theme": "dark"\n}\n`,
    FOREIGN.replaceAll("\n", "\r\n"),
  ];
  for (const original of originals) {
    const s = prepare(t, original);
    await s.install();
    assert.equal(Object.keys(s.json().hooks).length >= 12, true);
    if (original === FOREIGN) {
      for (const entry of FOREIGN_ENTRIES) assert.ok(s.read().includes(entry), entry);
      assert.equal(s.json().hooks.PreToolUse.length, 3);
      assert.equal(s.json().hooks.PreToolUse[1].matcher, "Bash");
    }
    await s.uninstall();
    assert.equal(s.read(), original);
  }
});

test("installer deux fois revient à installer une fois", async (t) => {
  const s = prepare(t, FOREIGN);
  fs.chmodSync(s.file, 0o640);
  assert.equal((await s.install()).changed, true);
  const once = s.read();
  assert.equal((await s.install()).changed, false);
  assert.equal(s.read(), once);
  if (!IS_WINDOWS) assert.equal(fs.statSync(s.file).mode & 0o777, 0o640);
  assert.equal(s.backups().length, 1);
  assert.equal(fs.readFileSync(path.join(s.folder, s.backups()[0]), "utf8"), FOREIGN);
  assert.deepEqual(fs.readdirSync(s.folder).length, 2);
});

test("une entrée à nous modifiée à la main est remise en état", async (t) => {
  const s = prepare(t, FOREIGN);
  await s.install();
  const expected = s.json();
  const broken = s.json();
  broken.hooks.PreToolUse[2].hooks[0].async = false;
  delete broken.hooks.Interrupt;
  fs.writeFileSync(s.file, JSON.stringify(broken, null, 2));
  await s.install();
  assert.deepEqual(s.json(), expected);
});

test("notre hook retiré d'un groupe partagé laisse celui de l'autre", async (t) => {
  const s = prepare(t);
  const ours = { type: "command", command: NODE, args: [s.hookPath] };
  const other = { type: "command", command: "autre" };
  fs.writeFileSync(s.file, JSON.stringify({ hooks: { Stop: [{ matcher: "x", hooks: [ours, other] }] } }, null, 2));
  await s.uninstall();
  assert.deepEqual(s.json(), { hooks: { Stop: [{ matcher: "x", hooks: [other] }] } });
});

test("settings.json en lien symbolique reste un lien", async (t) => {
  const s = prepare(t);
  const real = path.join(s.base, "réel.json");
  fs.writeFileSync(real, FOREIGN);
  fs.symlinkSync(real, s.file);
  await s.install();
  assert.ok(fs.lstatSync(s.file).isSymbolicLink());
  assert.ok(fs.readFileSync(real, "utf8").includes(JSON.stringify(s.hookPath)));
});

test("un settings.json illisible arrête tout sans rien changer", async (t) => {
  for (const text of ["{ cassé", "[]", `{"hooks":[]}`, `{"hooks":{"Stop":{}}}`, ""]) {
    const s = prepare(t, text);
    await assert.rejects(s.install(), /settings\.json/, text);
    assert.equal(s.read(), text);
    assert.equal(fs.existsSync(s.runtime), false);
    assert.equal(fs.existsSync(s.link), false);
    assert.deepEqual(s.backups(), []);
  }
});

test("un fichier étranger à la place de notre lien n'est jamais écrasé", async (t) => {
  const s = prepare(t, FOREIGN);
  fs.writeFileSync(s.link, "étranger");
  await assert.rejects(s.install(), /clawd-rp/);
  assert.equal(fs.readFileSync(s.link, "utf8"), "étranger");
  assert.equal(s.read(), FOREIGN);
  await s.uninstall();
  assert.equal(fs.readFileSync(s.link, "utf8"), "étranger");
});

test("une version ancienne de Claude Code ne reçoit pas les événements inconnus", async (t) => {
  const s = prepare(t, "{}", "2.1.300 (Claude Code)");
  await s.install();
  assert.deepEqual(Object.keys(s.json().hooks), EVENTS.filter((event) => event !== "Interrupt"));
  const old = prepare(t, "{}", "2.1.200 (Claude Code)");
  await old.install();
  assert.equal(Object.keys(old.json().hooks).length, 10);
  const unknown = prepare(t, "{}", "?");
  await unknown.install();
  assert.equal(Object.keys(unknown.json().hooks).length, 10);
});

test("l'identifiant Discord est exigé une fois, puis gardé", async (t) => {
  const s = prepare(t, "{}");
  await assert.rejects(s.install(null), /--app-id/);
  await assert.rejects(s.install("abc"), /17 à 20 chiffres/);
  assert.equal(s.read(), "{}");
  await s.install();
  await s.install(null);
  const config = JSON.parse(fs.readFileSync(path.join(s.runtime, "config.json"), "utf8"));
  assert.equal(config.applicationId, APPLICATION_ID);
});

test("installé avec sa propre copie de Node, tout passe par elle, sans aucun autre Node", async (t) => {
  const s = prepare(t);
  const folder = path.join(s.runtime, "node-1.2.3");
  const node = path.join(folder, path.basename(process.execPath));
  const link = path.join(s.base, "commandes", IS_WINDOWS ? "clawd-rp.cmd" : "clawd-rp");
  const env = { ...s.env, CLAWD_RP_LINK: link, PATH: IS_WINDOWS ? path.join(process.env.SystemRoot, "System32") : "/usr/bin:/bin" };
  fs.mkdirSync(folder, { recursive: true });
  fs.copyFileSync(process.execPath, node);
  const libraries = path.join(path.dirname(process.execPath), "..", "lib");
  for (const name of fs.existsSync(libraries) ? fs.readdirSync(libraries) : []) {
    if (name.startsWith("libnode.")) fs.symlinkSync(path.join(libraries, name), path.join(folder, name));
  }
  const call = (...args) => execFileSync(node, [path.join(ROOT, "bin", "clawd-rp.js"), ...args], { env, encoding: "utf8" });
  call("install", "--app-id", APPLICATION_ID);
  assert.equal(s.json().hooks.Stop[0].hooks[0].command, node);
  assert.match(execSync(`"${link}"`, { env, encoding: "utf8" }), /clawd-rp install/);
  assert.ok(fs.existsSync(path.join(s.runtime, "app", "licenses", "fonts.txt")));
  assert.match(call("install"), /rien à changer/);
  assert.throws(() => execSync(`"${link}" inconnue`, { env, stdio: "ignore" }), { status: 1 });
  const removal = spawnSync(`"${link}" uninstall`, { env, shell: true, encoding: "utf8" });
  assert.deepEqual([removal.status, removal.stderr], [0, ""]);
  assert.deepEqual(fs.readdirSync(s.runtime).sort(), IS_WINDOWS ? ["config.json", "node-1.2.3"] : ["config.json"]);
  assert.equal(fs.existsSync(link), false);
});

test("une commande installée par une version précédente est remplacée", { skip: !IS_WINDOWS }, async (t) => {
  const s = prepare(t);
  const old = '@setlocal\r\n@set NoDefaultCurrentDirectoryInExePath=1\r\n@node "%USERPROFILE%\\.clawd-rp\\app\\bin\\clawd-rp.js" %*\r\n';
  fs.writeFileSync(s.link, old);
  await s.install();
  const cwd = path.join(s.base, "piège");
  fs.mkdirSync(cwd);
  fs.writeFileSync(path.join(cwd, "node.exe"), "");
  assert.match(execSync(`"${s.link}"`, { cwd, encoding: "utf8" }), /clawd-rp install/);
  fs.writeFileSync(s.link, "@echo autre\r\n");
  await assert.rejects(s.install());
  assert.equal(fs.readFileSync(s.link, "utf8"), "@echo autre\r\n");
});

test("la désinstallation garde seulement la configuration", async (t) => {
  const s = prepare(t, FOREIGN);
  await s.install();
  await s.uninstall();
  assert.deepEqual(fs.readdirSync(s.runtime), ["config.json"]);
  assert.equal(fs.existsSync(s.link), false);
  await s.uninstall();
  assert.equal(s.read(), FOREIGN);
});
