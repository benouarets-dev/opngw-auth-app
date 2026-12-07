import type { ReactNode } from "react"
import type { ColorValue, StyleProp, ViewStyle } from "react-native"

import type { Icon } from "./icon"

export type ListScreenProps = {
  /** `ListSection` elements (and other rows, such as a row of `MetricTile`s). */
  children: ReactNode
  /** Enables pull to refresh; the indicator stays until the promise settles. */
  onRefresh?: () => Promise<unknown> | void
  /**
   * The screen title. iOS sets it as the SwiftUI navigation title (shown when the list is in a
   * SwiftUI navigation stack; in a React Navigation stack, set the header title there); Android
   * and the web draw it as a heading above the first section.
   */
  title?: string
  style?: StyleProp<ViewStyle>
}

export type ListSectionProps = {
  /** A header above the group, in sentence case. */
  title?: string
  /** A note below the group. */
  footer?: string
  /**
   * `ListRow` elements. On iOS the section is a SwiftUI `Section` of a `ListScreen`; on Android
   * the rows render inside the section's Compose tree.
   */
  children: ReactNode
}

/** An action of a row: in its long-press menu or behind a swipe. */
export type RowAction = {
  label: string
  icon?: Icon
  /** Red, and last in a menu. */
  destructive?: boolean
  onPress: () => void
}

export type ListRowProps = {
  title: string
  subtitle?: string
  /** Text on the trailing edge. */
  value?: string
  /** A count or short label in a badge on the trailing edge (unread, pending). */
  badge?: string | number
  valueColor?: ColorValue
  icon?: Icon
  /** A person's or team's name: their initials in a circle instead of the icon. */
  avatar?: string
  /** The icon colour; on a tile, the tile's fill (the glyph is white). Defaults to the accent colour. */
  iconColor?: ColorValue
  /** Draws the icon white on a rounded, filled square, like the rows of the Settings app. */
  iconTile?: boolean
  /** A monospaced title, for ids, hashes and image names. */
  mono?: boolean
  /** Shows a disclosure chevron (navigation rows). */
  chevron?: boolean
  onPress?: () => void
  /** A trailing switch; the whole row toggles it. */
  switchValue?: boolean
  onSwitchChange?: (value: boolean) => void
  /** Draws the title in the destructive color. */
  destructive?: boolean
  disabled?: boolean
  /** Overrides what screen readers announce for the row. */
  accessibilityLabel?: string
  accessibilityHint?: string
  /**
   * Actions on a long press: a SwiftUI context menu on iOS (lifting the row), a Material
   * dropdown menu on Android.
   */
  menu?: RowAction[]
  /**
   * Actions revealed by swiping the row from its trailing edge (iOS, a full swipe runs the
   * first); on Android they join the long-press menu.
   */
  swipeActions?: RowAction[]
}
