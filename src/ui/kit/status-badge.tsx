import { Text, View } from "react-native"

import { TONE_LABELS } from "./status-badge.shared"
import type { StatusBadgeProps } from "./status-badge.types"
import { toneColor, toneContainer, useTheme } from "./theme"

/** A status pill built from React Native views. */
export function StatusBadge({
  tone = "neutral",
  label = TONE_LABELS[tone],
  dot = true,
  size = "regular",
  accessibilityLabel,
  testID,
}: StatusBadgeProps) {
  const { colors, radius } = useTheme()
  const color = toneColor(colors, tone)
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel ?? `Status: ${label}`}
      style={{
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: size === "small" ? 6 : 8,
        paddingVertical: size === "small" ? 1 : 2,
        borderRadius: radius.full,
        backgroundColor: toneContainer(colors, tone),
      }}
    >
      {dot ? (
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
      ) : null}
      <Text style={{ color, fontSize: size === "small" ? 10 : 12, fontWeight: "500" }}>{label}</Text>
    </View>
  )
}
