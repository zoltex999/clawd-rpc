import { randomBytes, timingSafeEqual } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { askDaemon, readConfig, writeConfig } from "./config.js";
import { GIFS, gifName, gifUrl, isGif } from "./gifs.js";
import { LANGUAGES } from "./languages.js";
import { openInBrowser } from "./system.js";

const LIFETIME = 10 * 60_000;
const AFTER_CHOICE = 60_000;
const MAX_BODY = 1024;

const token = randomBytes(24).toString("hex");
const page = fs.readFileSync(path.join(import.meta.dirname, "picker.html"), "utf8");
const font = fs.readFileSync(path.join(import.meta.dirname, "../shared/font.css"), "utf8");
let host = "";
let closing = null;

function hasToken(url) {
  const given = Buffer.from(url.searchParams.get("t") ?? "");
  return given.length === token.length && timingSafeEqual(given, Buffer.from(token));
}

function reply(response, status, type, body, headers = {}) {
  response.writeHead(status, {
    "Content-Type": `${type}; charset=utf-8`,
    "Cache-Control": "no-store",
    "Referrer-Policy": "same-origin",
    "X-Content-Type-Options": "nosniff",
    ...headers,
  });
  response.end(body);
}

function sendPage(response) {
  const nonce = randomBytes(16).toString("base64");
  const { gif, language, random } = readConfig();
  const current = random ? null : gif;
  const { text } = LANGUAGES[language];
  const gifs = GIFS.map((id) => ({ id, name: gifName(language, id), url: gifUrl(id) }));
  const remaining = Math.max(0, Math.round(LIFETIME - performance.now()));
  const data = JSON.stringify({ gifs, current, remaining, afterChoice: AFTER_CHOICE, language, text });
  const policy = [
    "default-src 'none'",
    "img-src https://zoltex.dev",
    "font-src data:",
    `style-src 'nonce-${nonce}'`,
    `script-src 'nonce-${nonce}'`,
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
  const body = page.replaceAll("__NONCE__", nonce).replace("__FONT__", () => font).replace("__DATA__", () => data);
  reply(response, 200, "text/html", body, { "Content-Security-Policy": policy });
}

async function readBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > MAX_BODY) return null;
  }
  return body;
}

function parseId(body) {
  try {
    return JSON.parse(body).id;
  } catch {
    return null;
  }
}

async function choose(request, response) {
  const body = await readBody(request);
  if (body === null) {
    reply(response, 413, "text/plain", "Requête trop longue", { Connection: "close" });
    return;
  }
  const id = parseId(body);
  if (!isGif(id)) {
    reply(response, 400, "text/plain", "GIF inconnu");
    return;
  }
  const config = readConfig();
  writeConfig({ ...config, gif: id, random: false });
  await askDaemon({ type: "reload" });
  reply(response, 200, "application/json", JSON.stringify({ id, name: gifName(config.language, id) }));
  clearTimeout(closing);
  closing = setTimeout(() => process.exit(0), AFTER_CHOICE);
}

async function route(request, response) {
  const url = new URL(request.url, `http://${host}`);
  const isPost = request.method === "POST";
  if (request.headers.host !== host || !hasToken(url) || (isPost && request.headers.origin !== `http://${host}`)) {
    reply(response, 403, "text/plain", "Accès refusé");
    return;
  }
  if (request.method === "GET" && url.pathname === "/") sendPage(response);
  else if (isPost && url.pathname === "/gif") await choose(request, response);
  else reply(response, 404, "text/plain", "Page introuvable");
}

const server = http.createServer((request, response) => {
  route(request, response).catch((error) => {
    if (response.headersSent) response.destroy();
    else reply(response, 500, "text/plain", error.message);
  });
});

server.listen(0, "127.0.0.1", () => {
  host = `127.0.0.1:${server.address().port}`;
  const url = `http://${host}/?t=${token}`;
  openInBrowser(url);
  process.stdout.write(`${url}\n`);
});

setTimeout(() => process.exit(0), LIFETIME - performance.now());
