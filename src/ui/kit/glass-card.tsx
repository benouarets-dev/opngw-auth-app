import { Pressable, StyleSheet, View } from "react-native"

import type { GlassCardProps } from "./glass-card.types"
import { useTheme } from "./theme"

/** A bordered card surface (web and other platforms). */
export function GlassCard({
  children,
  padding = 16,
  tint,
  onPress,
  accessibilityLabel,
  style,
}: GlassCardProps) {
  const { colors, radius } = useTheme()
  const card = (
    <View
      style={[
        {
          backgroundColor: tint ?? colors.card,
          borderColor: colors.border,
          borderWidth: StyleSheet.hairlineWidth,
          borderRadius: radius.xl,
          padding,
        },
        style,
      ]}
    >
      {children}
    </View>
  )
  if (!onPress) return card
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
    >
      {card}
    </Pressable>
  )
}
