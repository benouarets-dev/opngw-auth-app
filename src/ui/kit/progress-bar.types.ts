import type { Tone } from "./theme"

export type ProgressBarProps = {
  /** 0–1; leave it out (or pass null) for an indeterminate bar. */
  value?: number | null
  /** A caption above the bar. */
  label?: string
  /** Shows the percentage next to the label. */
  showValue?: boolean
  /** Defaults to `neutral` (the primary color). */
  tone?: Tone
  /** Defaults to the label, then "Progress". */
  accessibilityLabel?: string
}
