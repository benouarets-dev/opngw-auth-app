import { Pressable } from "react-native"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated"

import type { GlassCardProps } from "./glass-card.types"
import { m3Shape, m3Spring, useTheme } from "./theme"

/**
 * A Material 3 Expressive tonal surface: a large rounded container that
 * squashes on press with the fast spatial spring.
 */
export function GlassCard({
  children,
  padding = 16,
  tint,
  onPress,
  accessibilityLabel,
  style,
}: GlassCardProps) {
  const { colors } = useTheme()
  const scale = useSharedValue(1)
  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))
  const card = (
    <Animated.View
      style={[
        {
          backgroundColor: tint ?? colors.secondary,
          borderRadius: m3Shape.extraLarge,
          padding,
        },
        animated,
        style,
      ]}
    >
      {children}
    </Animated.View>
  )
  if (!onPress) return card
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.97, m3Spring.fastSpatial)
      }}
      onPressOut={() => {
        scale.value = withSpring(1, m3Spring.fastSpatial)
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      android_ripple={{ color: colors.border, foreground: true }}
    >
      {card}
    </Pressable>
  )
}
