import { Text, View } from "react-native"

import type { DetailListProps } from "./detail-list.types"
import { useTheme } from "./theme"

/** Label and value pairs in rows, the value trailing in the muted colour. */
export function DetailList({ items }: DetailListProps) {
  const { colors } = useTheme()
  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
      {items.map((item) => (
        <View key={item.label} accessible style={{ flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 6 }}>
          <Text style={{ fontSize: 15, color: colors.foreground }}>{item.label}</Text>
          <Text
            selectable
            numberOfLines={1}
            style={{ flexShrink: 1, fontSize: 15, color: item.valueColor ?? colors.mutedForeground, fontFamily: item.mono ? "monospace" : undefined }}
          >
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  )
}
