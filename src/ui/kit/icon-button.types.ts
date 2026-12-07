import type { Icon } from "./icon"

export type IconButtonVariant = "standard" | "filled" | "tonal" | "outlined"

export type IconButtonProps = {
  icon: Icon
  /** Read by screen readers; icon buttons have no visible label. */
  accessibilityLabel: string
  onPress?: () => void
  /** Defaults to `standard`. */
  variant?: IconButtonVariant
  /** A toggled-on state, shown filled. */
  selected?: boolean
  disabled?: boolean
  testID?: string
}
