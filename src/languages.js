import fs from "node:fs";
import path from "node:path";

export const LANGUAGES = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../shared/languages.json"), "utf8"));

export function isLanguage(code) {
  return Object.hasOwn(LANGUAGES, code);
}

export function systemLanguage() {
  const locale = process.env.CLAWD_RP_LANGUAGE || Intl.DateTimeFormat().resolvedOptions().locale;
  const code = locale.slice(0, 2);
  return isLanguage(code) ? code : "en";
}

export function say(language, key, ...values) {
  return LANGUAGES[language].text[key].replaceAll("{}", () => values.shift());
}
