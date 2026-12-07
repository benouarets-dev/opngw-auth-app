import type { Icon } from "./icon"
import type { Tone } from "./theme"

export type ToastProps = {
  /** Shows the toast; it hides itself after `duration` and calls `onHide`. */
  visible: boolean
  message: string
  icon?: Icon
  /** Colours the icon; defaults to `neutral`. */
  tone?: Tone
  /** Milliseconds on screen (default 2500). */
  duration?: number
  onHide: () => void
}
