import { Text, View } from "react-native"

import type { GaugeProps } from "./gauge.types"
import { formatPercent, progressColor } from "./progress-bar.shared"
import { toneContainer, useTheme } from "./theme"

/** A ring drawn with two half borders, the value in the middle. */
export function Gauge({ value, label, valueLabel, tone = "neutral", size = 64, accessibilityLabel }: GaugeProps) {
  const { colors } = useTheme()
  const clamped = Math.min(1, Math.max(0, value))
  const text = valueLabel ?? formatPercent(clamped) ?? ""
  const stroke = Math.max(4, size / 10)
  const color = progressColor(colors, tone)
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? label ?? "Gauge"}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100), text }}
      style={{ alignItems: "center", gap: 6 }}
    >
      <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
        <View
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: stroke,
            borderColor: toneContainer(colors, tone),
          }}
        />
        <View
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: stroke,
            borderColor: "transparent",
            borderTopColor: color,
            borderRightColor: clamped > 0.25 ? color : "transparent",
            borderBottomColor: clamped > 0.5 ? color : "transparent",
            borderLeftColor: clamped > 0.75 ? color : "transparent",
            transform: [{ rotate: "-45deg" }],
          }}
        />
        <Text style={{ fontSize: size * 0.2, fontWeight: "600", color: colors.foreground }}>{text}</Text>
      </View>
      {label ? <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{label}</Text> : null}
    </View>
  )
}
