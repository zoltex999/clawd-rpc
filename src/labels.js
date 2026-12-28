const ACTIONS = new Map([
  ["Edit", "edit"],
  ["MultiEdit", "edit"],
  ["Write", "edit"],
  ["NotebookEdit", "edit"],
  ["Bash", "run"],
  ["Read", "read"],
  ["Grep", "read"],
  ["Glob", "read"],
  ["LS", "read"],
  ["LSP", "read"],
  ["NotebookRead", "read"],
  ["WebSearch", "web"],
  ["WebFetch", "web"],
  ["Task", "agent"],
  ["Agent", "agent"],
]);

export const ACTIVITY_TYPES = { playing: 0, listening: 2, watching: 3 };

const MAX_LENGTH = 128;
const MAX_LABEL = 32;
const MAX_URL = 512;
const INVISIBLE = "\u200b";

export function toolAction(tool) {
  return ACTIONS.get(tool) ?? "tool";
}

export function modelName(id) {
  if (!id) return "";
  const bare = id.replace(/\[[^\]]*\]$/, "").replace(/-\d{8}$/, "");
  const known = bare.match(/^claude-([a-z]+)-(\d{1,2})(?:-(\d{1,2}))?$/);
  if (!known) return bare.replace(/^claude-/, "");
  const [, family, major, minor] = known;
  const version = minor ? `${major}.${minor}` : major;
  return `${family[0].toUpperCase()}${family.slice(1)} ${version}`;
}

export function isButton(value) {
  const { label, url } = value ?? {};
  if (typeof label !== "string" || !label.trim() || label.length > MAX_LABEL) return false;
  return typeof url === "string" && url.length <= MAX_URL && /^https?:\/\/\S+$/.test(url) && URL.canParse(url);
}

export function fit(text) {
  let result = text;
  if (text.length > MAX_LENGTH) {
    result = "";
    for (const { segment } of new Intl.Segmenter("fr").segment(text)) {
      if (result.length + segment.length > MAX_LENGTH) break;
      result += segment;
    }
  }
  while ([...result].length < 2) result += INVISIBLE;
  return result;
}
