import type { Tone } from "./theme"

export type StatusBadgeProps = {
  /** Defaults to `neutral`. */
  tone?: Tone
  /** The visible text. Defaults to a label for the tone, such as "Healthy". */
  label?: string
  /** `small` for dense rows and table cells; defaults to `regular`. */
  size?: "small" | "regular"
  /** Shows a leading status dot. Defaults to true. */
  dot?: boolean
  /** Defaults to "Status: <label>". */
  accessibilityLabel?: string
  testID?: string
}
