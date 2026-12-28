import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { fit, modelName, toolAction } from "../src/labels.js";
import { closestGif, GIFS, gifName, gifUrl, isGif } from "../src/gifs.js";
import { LANGUAGES, say } from "../src/languages.js";
import { isHidden, resolveProject } from "../src/project.js";
import { IS_LINUX, IS_WINDOWS, makeSandbox, useHome } from "./helpers.js";

function assertProject(cwd, name, root) {
  const project = resolveProject(cwd);
  assert.equal(project.name, name);
  assert.equal(project.root, root);
}

test("chaque outil a son libellé", () => {
  const expected = {
    Edit: "Écrit du code",
    Write: "Écrit du code",
    NotebookEdit: "Écrit du code",
    Bash: "Lance une commande",
    Read: "Lit le code",
    Grep: "Lit le code",
    Glob: "Lit le code",
    WebSearch: "Cherche sur le web",
    WebFetch: "Cherche sur le web",
    Task: "Dirige un sous-agent",
    Agent: "Dirige un sous-agent",
    mcp__github__search: "Utilise un outil",
    constructor: "Utilise un outil",
  };
  for (const [tool, label] of Object.entries(expected)) assert.equal(say("fr", toolAction(tool)), label, tool);
  assert.equal(say("fr", toolAction(null)), "Utilise un outil");
});

test("les identifiants de modèle deviennent lisibles", () => {
  assert.equal(modelName("claude-opus-5-6"), "Opus 5.6");
  assert.equal(modelName("claude-sonnet-5"), "Sonnet 5");
  assert.equal(modelName("claude-haiku-4-5-20260115"), "Haiku 4.5");
  assert.equal(modelName("claude-opus-4-20250514"), "Opus 4");
  assert.equal(modelName("claude-opus-5-6[1m]"), "Opus 5.6");
  assert.equal(modelName("claude-sonnet-5-20260115[1m]"), "Sonnet 5");
});

test("un modèle inconnu perd seulement son préfixe", () => {
  assert.equal(modelName("claude-3-5-sonnet-20241022"), "3-5-sonnet");
  assert.equal(modelName("mon-modele"), "mon-modele");
});

test("sans modèle il n'y a pas de nom", () => {
  assert.equal(modelName(null), "");
  assert.equal(modelName(undefined), "");
  assert.equal(modelName(""), "");
});

test("un texte long est coupé à 128 sans casser un caractère", () => {
  assert.equal(fit("a".repeat(200)), "a".repeat(128));
  const family = "👨‍👩‍👧‍👦";
  const cut = fit(`${"a".repeat(125)}${family}`);
  assert.equal(cut, "a".repeat(125));
  assert.equal(fit("a".repeat(128)), "a".repeat(128));
});

test("un texte d'un seul caractère est complété", () => {
  assert.equal([...fit("a")].length, 2);
  assert.equal([...fit("😀")].length, 2);
  assert.ok(fit("a").startsWith("a"));
  assert.equal(fit("ab"), "ab");
});

test("la galerie contient 65 GIF, tous hébergés sur zoltex.dev", () => {
  assert.equal(GIFS.length, 65);
  assert.equal(new Set(GIFS).size, 65);
  assert.equal(gifName("fr", "campfire"), "Feu de camp");
  assert.equal(gifName("en", "moonwalk"), "Moonwalk");
  for (const id of GIFS) assert.equal(gifUrl(id), `https://zoltex.dev/media/clawd/${id}.gif`);
  for (const id of ["cave", "aero", "tomb", "stencil", "patch"]) assert.ok(isGif(id), id);
  for (const id of ["pixel", "eaero", "stomb", "sstencil", "spatch"]) assert.ok(!isGif(id), id);
});

test("un GIF mal écrit donne le plus proche, par identifiant ou par nom", () => {
  assert.equal(closestGif("fr", "campfir"), "campfire");
  assert.equal(closestGif("en", "Paper Lanter"), "lantern");
  assert.equal(closestGif("fr", "ÉCUSSON"), "patch");
});

test("le projet porte le nom du dossier qui contient .git", (t) => {
  const { base, home } = makeSandbox(t);
  useHome(t, home);
  const root = path.join(base, "Mon projet été 🚀");
  const deep = path.join(root, "src", "lib");
  fs.mkdirSync(path.join(root, ".git"), { recursive: true });
  fs.mkdirSync(deep, { recursive: true });
  assertProject(deep, "Mon projet été 🚀", root);
});

test("sans .git le projet porte le nom du dossier courant", (t) => {
  const { base, home } = makeSandbox(t);
  useHome(t, home);
  const cwd = path.join(base, "brouillon");
  fs.mkdirSync(cwd);
  assertProject(cwd, "brouillon", cwd);
});

test("un dossier supprimé garde son nom", (t) => {
  const { base, home } = makeSandbox(t);
  useHome(t, home);
  assertProject(path.join(base, "disparu"), "disparu", path.join(base, "disparu"));
});

test("un worktree git porte le nom du dépôt principal", (t) => {
  const { base, home } = makeSandbox(t);
  useHome(t, home);
  const main = path.join(base, "principal");
  const tree = path.join(base, "autre", "branche");
  const git = (...args) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: main, stdio: "ignore" });
  fs.mkdirSync(main);
  git("init");
  git("commit", "--allow-empty", "-m", "x");
  git("worktree", "add", tree);
  fs.mkdirSync(path.join(tree, "src"));
  assertProject(path.join(tree, "src"), "principal", main);
});

test("un worktree dont le dépôt a disparu garde le nom du dépôt", (t) => {
  const { base, home } = makeSandbox(t);
  useHome(t, home);
  const tree = path.join(base, "branche");
  fs.mkdirSync(tree);
  fs.writeFileSync(path.join(tree, ".git"), `gitdir: ${base}/envolé/.git/worktrees/branche\n`);
  assertProject(tree, "envolé", path.join(base, "envolé"));
});

test("un .git qui mène à un autre ordinateur n'est pas suivi, et rien n'est nommé", { skip: !IS_WINDOWS }, (t) => {
  const { base, home } = makeSandbox(t);
  useHome(t, home);
  const tree = path.join(base, "piège");
  const near = path.join(base, "proche");
  fs.mkdirSync(tree);
  fs.mkdirSync(near);
  for (const start of ["\\\\", "//"]) {
    fs.writeFileSync(path.join(tree, ".git"), `gitdir: ${start}127.0.0.1/partage/loin/.git/worktrees/x\n`);
    assertProject(tree, null, tree);
  }
  fs.writeFileSync(path.join(near, "commondir"), "\\\\127.0.0.1\\partage\\loin\\.git\n");
  fs.writeFileSync(path.join(tree, ".git"), `gitdir: ${near}\n`);
  assertProject(tree, null, tree);
});

test("un sous-module garde son propre nom", (t) => {
  const { base, home } = makeSandbox(t);
  useHome(t, home);
  const module = path.join(base, "parent", "module");
  fs.mkdirSync(path.join(base, "parent", ".git", "modules", "module"), { recursive: true });
  fs.mkdirSync(module);
  fs.writeFileSync(path.join(module, ".git"), "gitdir: ../.git/modules/module\n");
  assertProject(module, "module", module);
});

test("le dossier personnel et la racine donnent Sans projet", (t) => {
  const { home } = makeSandbox(t);
  useHome(t, home);
  assert.equal(resolveProject(home).name, null);
  assert.equal(resolveProject("/").name, null);
  assert.equal(resolveProject(null).name, null);
});

test("un .git dans le dossier personnel ne montre jamais son nom", (t) => {
  const { home } = makeSandbox(t);
  useHome(t, home);
  fs.mkdirSync(path.join(home, ".git"));
  const cwd = path.join(home, "notes");
  fs.mkdirSync(cwd);
  assertProject(cwd, "notes", cwd);
});

test("un dossier qui porte le nom d'utilisateur n'est pas montré", (t) => {
  const { base, home } = makeSandbox(t);
  useHome(t, home);
  const cwd = path.join(base, os.userInfo().username);
  fs.mkdirSync(cwd);
  assert.equal(resolveProject(cwd).name, null);
});

test("un projet masqué couvre ses sous-dossiers, pas ses voisins", (t) => {
  const { home } = makeSandbox(t);
  useHome(t, home);
  const at = (folder) => ({ root: path.normalize(folder), cwd: path.normalize(folder) });
  const secret = path.normalize("/a/secret");
  assert.equal(isHidden(at("/a/secret"), [secret]), true);
  assert.equal(isHidden(at("/a/secret/api"), [secret]), true);
  assert.equal(isHidden(at("/a/secret-2"), [secret]), false);
  assert.equal(isHidden(at(path.join(home, "x")), [home]), false);
  assert.equal(isHidden(at(home), [home]), true);
  assert.equal(isHidden(at("/a"), [path.normalize("/")]), false);
});

test("la casse tapée ne change pas la racine d'un projet", { skip: IS_LINUX }, (t) => {
  const { base, home } = makeSandbox(t);
  useHome(t, home);
  const real = path.join(base, "Secret");
  fs.mkdirSync(real);
  assert.equal(resolveProject(path.join(base, "sECRET")).root, real);
});

test("un worktree rangé dans un dossier masqué est masqué aussi", (t) => {
  const { base, home } = makeSandbox(t);
  useHome(t, home);
  const tree = path.join(base, "client", "branche");
  fs.mkdirSync(tree, { recursive: true });
  fs.writeFileSync(path.join(tree, ".git"), `gitdir: ${base}/principal/.git/worktrees/branche\n`);
  assert.equal(isHidden(resolveProject(tree), [path.join(base, "client")]), true);
  assert.equal(isHidden(resolveProject(tree), [path.join(base, "principal")]), true);
  assert.equal(isHidden(resolveProject(tree), [path.join(base, "autre")]), false);
});

test("un worktree qui pointe par un lien mène à la vraie racine", (t) => {
  const { base, home } = makeSandbox(t);
  useHome(t, home);
  const tree = path.join(base, "branche");
  fs.mkdirSync(path.join(base, "vrai", ".git"), { recursive: true });
  fs.symlinkSync(path.join(base, "vrai"), path.join(base, "lien"));
  fs.mkdirSync(tree);
  fs.writeFileSync(path.join(tree, ".git"), `gitdir: ${base}/lien/.git/worktrees/branche\n`);
  assert.equal(resolveProject(tree).root, path.join(base, "vrai"));
});

test("un lien symbolique mène à la même racine", (t) => {
  const { base, home } = makeSandbox(t);
  useHome(t, home);
  const real = path.join(base, "vrai");
  fs.mkdirSync(real);
  fs.symlinkSync(real, path.join(base, "lien"));
  assert.equal(resolveProject(path.join(base, "lien")).root, real);
});

test("les dix langues ont tous les textes et un nom différent pour chaque GIF", () => {
  assert.equal(Object.keys(LANGUAGES).length, 10);
  const holes = (text) => text.split("{}").length;
  for (const [code, { name, text, gifs }] of Object.entries(LANGUAGES)) {
    assert.ok(name, code);
    assert.deepEqual(Object.keys(text), Object.keys(LANGUAGES.fr.text), code);
    for (const [key, value] of Object.entries(text)) assert.equal(holes(value), holes(LANGUAGES.fr.text[key]), `${code} ${key}`);
    assert.deepEqual(Object.keys(gifs).sort(), [...GIFS].sort(), code);
    assert.equal(new Set(Object.values(gifs)).size, GIFS.length, code);
  }
});

test("un texte reçoit ses valeurs dans l'ordre, sans les relire", () => {
  assert.equal(say("fr", "unknownGif", "{}", "$&"), "GIF inconnu : {}. Le plus proche est : $&");
});
