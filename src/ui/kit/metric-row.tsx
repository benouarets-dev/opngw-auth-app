import { View } from "react-native"

import { MetricTile } from "./metric-tile"
import type { MetricRowProps } from "./metric-row.types"

/** Metric tiles side by side with equal widths. */
export function MetricRow({ items }: MetricRowProps) {
  return (
    <View style={{ flexDirection: "row", gap: 10 }}>
      {items.map(({ key, ...item }) => (
        <View key={key ?? item.label} style={{ flex: 1 }}>
          <MetricTile {...item} />
        </View>
      ))}
    </View>
  )
}
