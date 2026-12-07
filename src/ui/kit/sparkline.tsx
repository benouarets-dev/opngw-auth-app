import { View } from "react-native"

import { progressColor } from "./progress-bar.shared"
import { describe, fitToHeight } from "./sparkline.shared"
import type { SparklineProps } from "./sparkline.types"
import { useTheme } from "./theme"

/** Rounded bars scaled to the full height, the latest in full colour and the earlier lighter. */
export function Sparkline({ data, tone = "neutral", height = 32, accessibilityLabel }: SparklineProps) {
  const { colors } = useTheme()
  const color = progressColor(colors, tone)
  const values = fitToHeight(data)
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel ?? describe(data)}
      style={{ flexDirection: "row", alignItems: "flex-end", gap: 3, height }}
    >
      {values.map((v, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height: v * height,
            borderRadius: 3,
            backgroundColor: color,
            opacity: i === values.length - 1 ? 1 : 0.35 + 0.4 * (i / Math.max(1, values.length - 1)),
          }}
        />
      ))}
    </View>
  )
}
