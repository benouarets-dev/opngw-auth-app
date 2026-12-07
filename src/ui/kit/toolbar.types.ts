import type { StyleProp, ViewStyle } from "react-native"

import type { Icon } from "./icon"

export type ToolbarItem = {
  key: string
  icon: Icon
  /** Read by screen readers (toolbar items show icons only). */
  label: string
  onPress?: () => void
  /** Highlights the item, e.g. the active filter. */
  selected?: boolean
  disabled?: boolean
}

export type ToolbarProps = {
  items: ToolbarItem[]
  /** A prominent action next to the toolbar (the FAB slot on Android). */
  primaryAction?: { icon: Icon; label: string; onPress?: () => void }
  /** `vibrant` uses the high-emphasis container. Defaults to `standard`. */
  emphasis?: "standard" | "vibrant"
  /** Names the toolbar for screen readers. Defaults to "Toolbar". */
  accessibilityLabel?: string
  style?: StyleProp<ViewStyle>
}
