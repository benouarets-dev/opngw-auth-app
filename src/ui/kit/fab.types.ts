import type { Icon } from "./icon"

export type FABProps = {
  icon: Icon
  /** A visible label turns the FAB into an extended FAB. */
  label?: string
  /** Shows the label of an extended FAB; collapse it while scrolling. Defaults to true. */
  expanded?: boolean
  /** Defaults to `regular`. */
  size?: "small" | "regular" | "large"
  onPress?: () => void
  /** Defaults to the label, then "Create". */
  accessibilityLabel?: string
  testID?: string
}
