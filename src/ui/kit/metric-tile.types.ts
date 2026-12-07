import type { ColorValue, StyleProp, ViewStyle } from "react-native"

import type { Icon } from "./icon"
import type { Tone } from "./theme"

export type MetricTileProps = {
  /** Defaults to "Metric". */
  label?: string
  /** The figure, already formatted. Defaults to "—". */
  value?: string
  /** Colours the figure, e.g. a status colour. Defaults to the primary label colour. */
  valueColor?: ColorValue
  /** A change against the previous period, e.g. "+4.2%". */
  delta?: string
  /** Colors the delta. Defaults to `neutral`. */
  deltaTone?: Tone
  /** A note under the value, e.g. "last 24 h". */
  caption?: string
  icon?: Icon
  /** Recent values, oldest first: a sparkline under the figure in the delta's tone. */
  trend?: number[]
  onPress?: () => void
  /** Defaults to "<label>: <value>". */
  accessibilityLabel?: string
  /** Layout of the tile among React Native views; ignored when it is a row of a `ListScreen` on iOS. */
  style?: StyleProp<ViewStyle>
}
