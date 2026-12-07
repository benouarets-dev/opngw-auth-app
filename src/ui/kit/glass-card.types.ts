import type { ReactNode } from "react"
import type { ColorValue, StyleProp, ViewStyle } from "react-native"

export type GlassCardProps = {
  children?: ReactNode
  /** Inner padding in points. Defaults to 16. */
  padding?: number
  /** Tints the glass (iOS) or the container (Android, web). */
  tint?: ColorValue
  /** Makes the card pressable: interactive glass on iOS, a spring on Android. */
  onPress?: () => void
  /** Read by screen readers when the card is pressable. */
  accessibilityLabel?: string
  style?: StyleProp<ViewStyle>
}
