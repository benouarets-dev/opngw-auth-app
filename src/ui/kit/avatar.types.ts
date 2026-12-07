import type { Tone } from "./theme"

export type AvatarProps = {
  /** A person's or a team's name; its initials are shown. */
  name: string
  /** Diameter in points (defaults to 40). */
  size?: number
  /** The fill; defaults to a tone derived from the name, so a name keeps its colour. */
  tone?: Tone
}
