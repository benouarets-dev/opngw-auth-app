import type { Icon } from "./icon"
import type { RowAction } from "./list.types"

export type MenuButtonProps = {
  label: string
  icon?: Icon
  /** The menu's actions; destructive ones are shown last and in red. */
  items: RowAction[]
  /**
   * A primary action: a tap runs it and a long press opens the menu (a split button on Android).
   * Without it a tap opens the menu.
   */
  onPrimaryAction?: () => void
  accessibilityLabel?: string
}
