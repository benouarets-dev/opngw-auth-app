import { Pressable } from "react-native"

import { Glass } from "./internal/glass"
import type { GlassCardProps } from "./glass-card.types"
import { useTheme } from "./theme"

/** A Liquid Glass surface (`GlassView`) for grouping content. */
export function GlassCard({
  children,
  padding = 16,
  tint,
  onPress,
  accessibilityLabel,
  style,
}: GlassCardProps) {
  const { radius } = useTheme()
  const card = (
    <Glass
      tint={tint}
      interactive={!!onPress}
      style={[{ borderRadius: radius["3xl"], padding }, style]}
    >
      {children}
    </Glass>
  )
  if (!onPress) return card
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      {card}
    </Pressable>
  )
}
