import { Pressable, StyleSheet, Text, View } from "react-native"

import { SymbolIcon } from "./internal/symbol"
import { Sparkline } from "./sparkline"
import type { MetricTileProps } from "./metric-tile.types"
import { toneColor, useTheme } from "./theme"

/** A key figure on a bordered card built from React Native views. */
export function MetricTile({
  label = "Metric",
  value = "—",
  valueColor,
  delta,
  deltaTone = "neutral",
  caption,
  icon,
  trend,
  onPress,
  accessibilityLabel,
  style,
}: MetricTileProps) {
  const { colors, radius } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessible
      accessibilityRole={onPress ? "button" : "summary"}
      accessibilityLabel={
        accessibilityLabel ?? [`${label}: ${value}`, delta, caption].filter(Boolean).join(", ")
      }
      style={[
        {
          gap: 4,
          padding: 16,
          borderRadius: radius.xl,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          backgroundColor: colors.card,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        {icon ? <SymbolIcon icon={icon} size={14} color={colors.mutedForeground} /> : null}
        <Text style={{ color: colors.mutedForeground, fontSize: 13, fontWeight: "500" }}>
          {label}
        </Text>
      </View>
      <Text
        style={{
          color: valueColor ?? colors.foreground,
          fontSize: 26,
          fontWeight: "600",
          fontVariant: ["tabular-nums"],
        }}
      >
        {value}
      </Text>
      {delta || caption ? (
        <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
          {delta ? (
            <Text style={{ color: toneColor(colors, deltaTone), fontWeight: "600" }}>{delta}</Text>
          ) : null}
          {delta && caption ? " " : null}
          {caption}
        </Text>
      ) : null}
      {trend && trend.length > 1 ? <Sparkline data={trend} tone={deltaTone} height={28} /> : null}
    </Pressable>
  )
}
