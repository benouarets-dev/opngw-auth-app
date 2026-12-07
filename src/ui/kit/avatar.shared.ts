import type { Tone } from "./theme"

/** One or two initials of a name ("Ada Lovelace" → "AL", "shop-web" → "SW"). */
export function initials(name: string): string {
  const words = name.trim().split(/[\s._-]+/).filter(Boolean)
  const letters = words.length > 1 ? [words[0][0], words[words.length - 1][0]] : [name.trim()[0] ?? "?"]
  return letters.join("").toUpperCase()
}

const TONES: Tone[] = ["info", "success", "warning", "danger", "neutral"]

/** A stable tone for a name. */
export function nameTone(name: string): Tone {
  let hash = 0
  for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) | 0
  return TONES[Math.abs(hash) % TONES.length]
}
