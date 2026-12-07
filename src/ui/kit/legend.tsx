import { Text, View } from "react-native"

import type { LegendProps } from "./legend.types"
import { useTheme } from "./theme"

/** Colour dots with labels (and values): one per line, or wrapping side by side. */
export function Legend({ items, layout = "column" }: LegendProps) {
  const { colors } = useTheme()
  return (
    <View style={layout === "row" ? { flexDirection: "row", flexWrap: "wrap", gap: 14 } : { gap: 6 }}>
      {items.map((item) => (
        <View key={item.label} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: item.color }} />
          <Text style={{ flex: layout === "row" ? undefined : 1, fontSize: 13, color: colors.foreground }}>{item.label}</Text>
          {item.value ? <Text style={{ fontSize: 13, color: colors.mutedForeground, fontVariant: ["tabular-nums"] }}>{item.value}</Text> : null}
        </View>
      ))}
    </View>
  )
}
