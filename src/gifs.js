import fs from "node:fs";
import path from "node:path";
import { LANGUAGES } from "./languages.js";

export const DEFAULT_GIF = "campfire";

const { base, gifs } = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../shared/gifs.json"), "utf8"));

export const GIFS = gifs;

export function isGif(id) {
  return GIFS.includes(id);
}

function draw(ids) {
  return ids[Math.floor(Math.random() * ids.length)];
}

export function nextGif(playlist, seen) {
  const pool = playlist.length > 0 ? playlist : GIFS;
  const fresh = pool.filter((id) => !seen.includes(id));
  if (fresh.length > 0) return [...seen, draw(fresh)];
  const others = pool.filter((id) => id !== seen.at(-1));
  return [draw(others.length > 0 ? others : pool)];
}

export function gifName(language, id) {
  return LANGUAGES[language].gifs[id];
}

export function gifUrl(id) {
  return `${base}/${id}.gif`;
}

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const swap = row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      next.push(Math.min(row[j] + 1, next[j - 1] + 1, swap));
    }
    row = next;
  }
  return row[b.length];
}

export function closestGif(language, input) {
  const wanted = input.toLowerCase().slice(0, 64);
  let best = { id: DEFAULT_GIF, score: Infinity };
  for (const id of GIFS) {
    const score = Math.min(distance(wanted, id), distance(wanted, gifName(language, id).toLowerCase()));
    if (score < best.score) best = { id, score };
  }
  return best.id;
}
