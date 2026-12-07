import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect"
import type { ReactNode } from "react"
import {
  type ColorValue,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native"

import { useTheme } from "../theme"

type GlassProps = {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  tint?: ColorValue
  interactive?: boolean
  variant?: "regular" | "clear"
}

/**
 * A Liquid Glass layer (iOS 26+). Falls back to a bordered card surface where
 * the glass effect API is not available (older iOS).
 */
export function Glass({
  children,
  style,
  tint,
  interactive,
  variant = "regular",
}: GlassProps) {
  const { colors } = useTheme()
  if (isLiquidGlassAvailable()) {
    return (
      <GlassView
        glassEffectStyle={variant}
        tintColor={tint}
        isInteractive={interactive}
        style={style}
      >
        {children}
      </GlassView>
    )
  }
  return (
    <View
      style={[
        {
          backgroundColor: tint ?? colors.card,
          borderColor: colors.border,
          borderWidth: StyleSheet.hairlineWidth,
        },
        style,
      ]}
    >
      {children}
    </View>
  )
}
