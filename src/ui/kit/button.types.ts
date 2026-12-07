import type { Icon } from "./icon"

export type ButtonVariant =
  | "filled"
  | "tonal"
  | "outlined"
  | "text"
  | "destructive"

export type ButtonProps = {
  /** The visible label. Defaults to "Continue". */
  label?: string
  /** Emphasis, from `filled` (highest) to `text`. Defaults to `filled`. */
  variant?: ButtonVariant
  /** A leading icon. */
  icon?: Icon
  onPress?: () => void
  disabled?: boolean
  /** `small` for dense rows, `regular`, `large` (default) for the main action of a screen. */
  size?: "small" | "regular" | "large"
  /** Takes the whole width (the main action at the bottom of a sheet). */
  fullWidth?: boolean
  /** Overrides the label for screen readers. */
  accessibilityLabel?: string
  testID?: string
}
