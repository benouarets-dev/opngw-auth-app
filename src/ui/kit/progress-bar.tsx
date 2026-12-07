import { Text, View } from "react-native"
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated"

import { clampProgress, formatPercent, progressColor } from "./progress-bar.shared"
import type { ProgressBarProps } from "./progress-bar.types"
import { useTheme } from "./theme"

/** A linear progress bar built from React Native views. */
export function ProgressBar({
  value,
  label,
  showValue,
  tone = "neutral",
  accessibilityLabel,
}: ProgressBarProps) {
  const { colors, radius } = useTheme()
  const progress = clampProgress(value)
  const percent = formatPercent(progress)
  const sweep = useSharedValue(0)
  const indeterminate = useAnimatedStyle(() => ({
    left: `${sweep.value * 130 - 30}%`,
  }))
  const color = progressColor(colors, tone)
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? label ?? "Progress"}
      accessibilityValue={
        progress === null ? undefined : { min: 0, max: 100, now: Math.round(progress * 100) }
      }
      style={{ gap: 6 }}
    >
      {label || (showValue && percent) ? (
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 13, fontWeight: "500", color: colors.foreground }}>{label}</Text>
          {showValue && percent ? (
            <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{percent}</Text>
          ) : null}
        </View>
      ) : null}
      <View
        style={{
          height: 6,
          borderRadius: radius.full,
          overflow: "hidden",
          backgroundColor: colors.muted,
        }}
      >
        {progress === null ? (
          <Animated.View
            ref={(node: object | null) => {
              // Starts the sweep once the bar mounts (no effect needed).
              if (node) {
                sweep.value = withRepeat(
                  withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
                  -1
                )
              }
            }}
            style={[
              { position: "absolute", top: 0, bottom: 0, width: "30%", borderRadius: radius.full, backgroundColor: color },
              indeterminate,
            ]}
          />
        ) : (
          <View
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              borderRadius: radius.full,
              backgroundColor: color,
            }}
          />
        )}
      </View>
    </View>
  )
}
