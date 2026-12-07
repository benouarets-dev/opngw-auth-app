import type { Icon } from "./icon"
import type { Tone } from "./theme"

export type StatusHeroProps = {
  /** The overall state in a few words ("All systems operational"). */
  title: string
  /** One line of detail. */
  subtitle?: string
  icon: Icon
  /** Colours the symbol; defaults to `neutral`. */
  tone?: Tone
}
