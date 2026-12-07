import type { Icon } from "./icon"

export type EmptyStateProps = {
  /** Defaults to a tray. */
  icon?: Icon
  /** Defaults to "Nothing here yet". */
  title?: string
  /** Supporting text below the title; nothing is shown when it is undefined or empty. */
  description?: string
  /** A call to action; shown when `onAction` is set. Defaults to "Create". */
  actionLabel?: string
  onAction?: () => void
  /** Fill the parent (e.g. a whole screen) and centre the content in it. */
  fill?: boolean
  /** A small inline version (inside a section) instead of the screen-sized one. */
  compact?: boolean
}

export const EMPTY_ICON: Icon = { sf: "tray", md: "inbox" }
