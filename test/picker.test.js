import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { describe, test } from "node:test";
import { GIFS, gifName, gifUrl } from "../src/gifs.js";
import { IS_LINUX, IS_WINDOWS, killListener, makeSandbox, run, waitFor, writeExecutable } from "./helpers.js";

async function openPicker(t, config) {
  const sandbox = makeSandbox(t, config);
  const opened = path.join(sandbox.base, "ouvert");
  if (!IS_WINDOWS) writeExecutable(path.join(sandbox.bin, IS_LINUX ? "xdg-open" : "open"), `echo "$1" > "${opened}"`);
  const result = await run("bin/clawd-rp.js", { args: ["gif"], env: sandbox.env });
  assert.equal(result.code, 0, result.stderr);
  const url = new URL(result.stdout.match(/http:\S+/)[0]);
  t.after(() => killListener(url.port));
  if (!IS_WINDOWS) await waitFor(() => fs.existsSync(opened) && fs.readFileSync(opened, "utf8").trim() === url.href);
  const saved = () => JSON.parse(fs.readFileSync(path.join(sandbox.runtime, "config.json"), "utf8"));
  const current = () => saved().gif;
  return { url, current, saved };
}

function request(url, { method = "GET", headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, headers }, (res) => {
      let text = "";
      res.on("data", (chunk) => (text += chunk));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, text }));
    });
    req.on("error", reject);
    req.end(body);
  });
}

describe("galerie", { concurrency: true }, () => {
  test("la page liste les 65 GIF et n'autorise que leurs images", async (t) => {
    const { url } = await openPicker(t);
    assert.equal(url.hostname, "127.0.0.1");
    assert.ok(url.searchParams.get("t").length >= 32);
    const page = await request(url);
    assert.equal(page.status, 200);
    for (const id of GIFS) {
      assert.ok(page.text.includes(gifUrl(id)), id);
      assert.ok(page.text.includes(gifName("fr", id)), id);
    }
    const { remaining, afterChoice } = JSON.parse(page.text.match(/const \{.+\} = (\{.+\});/)[1]);
    assert.ok(remaining > 9 * 60_000 && remaining <= 10 * 60_000);
    assert.equal(afterChoice, 60_000);
    assert.match(page.headers["content-security-policy"], /default-src 'none'/);
    assert.match(page.headers["content-security-policy"], /img-src https:\/\/zoltex\.dev;/);
    assert.equal(page.headers["referrer-policy"], "same-origin");
    assert.equal(page.headers["cache-control"], "no-store");
  });

  test("un choix valide est enregistré et arrête le hasard", async (t) => {
    const { url, current, saved } = await openPicker(t, { applicationId: "123456789012345678", gif: "campfire", hidden: [], random: true });
    assert.match((await request(url)).text, /"current":null/);
    const target = new URL(`/gif${url.search}`, url);
    const answer = await request(target, { method: "POST", headers: { Origin: url.origin }, body: '{"id":"pinata"}' });
    assert.equal(answer.status, 200);
    assert.deepEqual(JSON.parse(answer.text), { id: "pinata", name: "Piñata de fête" });
    assert.equal(current(), "pinata");
    assert.equal(saved().random, false);
  });

  test("les requêtes étrangères sont refusées et ne changent rien", async (t) => {
    const { url, current } = await openPicker(t);
    const target = new URL(`/gif${url.search}`, url);
    const post = (to, headers, body = `{"id":"pinata"}`) => request(to, { method: "POST", headers, body });
    const origin = { Origin: url.origin };
    const wrongToken = new URL(`/gif?t=${"0".repeat(url.searchParams.get("t").length)}`, url);
    const refused = {
      "GET sans jeton": await request(new URL("/", url)),
      "GET mauvais Host": await request(url, { headers: { Host: "evil.test" } }),
      "GET localhost": await request(url, { headers: { Host: `localhost:${url.port}` } }),
      "POST sans jeton": await post(new URL("/gif", url), origin),
      "POST mauvais jeton": await post(wrongToken, origin),
      "POST sans Origin": await post(target, {}),
      "POST autre Origin": await post(target, { Origin: "https://evil.test" }),
      "POST Origin nulle": await post(target, { Origin: "null" }),
      "POST mauvais Host": await post(target, { ...origin, Host: "evil.test" }),
    };
    for (const [name, answer] of Object.entries(refused)) assert.equal(answer.status, 403, name);
    assert.equal((await request(new URL(`/autre${url.search}`, url))).status, 404);
    assert.equal((await post(target, origin, `{"id":"constructor"}`)).status, 400);
    assert.equal((await post(target, origin, "{ cassé")).status, 400);
    assert.equal((await post(target, origin, `{"id":"${"x".repeat(5000)}"}`)).status, 413);
    assert.equal(current(), "campfire");
  });
});
