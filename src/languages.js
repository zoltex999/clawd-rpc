import fs from "node:fs";
import path from "node:path";

export const DEFAULT_LANGUAGE = "fr";

export const LANGUAGES = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../shared/languages.json"), "utf8"));

export function isLanguage(code) {
  return Object.hasOwn(LANGUAGES, code);
}

export function say(language, key, ...values) {
  return LANGUAGES[language].text[key].replaceAll("{}", () => values.shift());
}
