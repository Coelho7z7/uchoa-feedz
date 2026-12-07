// Characters that take no space on screen: formatting marks, zero-width characters, fillers and blank Braille.
// The database's canonical_text() drops the same ones.
const INVISIBLE_CHARACTERS =
  /[­͏؜ᅟᅠ឴឵᠋-᠏​-‏‪-‮⁠-⁯⠀ㅤ︀-️﻿ﾠ]/g;

// What a reader actually sees: look-alike forms unified, invisible characters dropped and spacing collapsed.
export function toVisibleText(text: string) {
  return text.normalize("NFKC").replace(INVISIBLE_CHARACTERS, "").replace(/\s+/g, " ").trim();
}

export function hasVisibleText(text: string) {
  return toVisibleText(text) !== "";
}

// Text with nothing visible counts as empty, so it is refused like an empty field.
export function trimToVisibleText(text: string) {
  return hasVisibleText(text) ? text.trim() : "";
}
