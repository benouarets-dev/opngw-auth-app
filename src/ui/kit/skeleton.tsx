import { View } from "react-native"

import type { SkeletonProps } from "./skeleton.types"
import { useTheme } from "./theme"

const WIDTHS = [180, 140, 200, 120]

/** Muted rounded bars in the shape of list rows while data loads. */
export function Skeleton({ rows = 3, icon }: SkeletonProps) {
  const { colors } = useTheme()
  return (
    <View accessibilityRole="progressbar" accessibilityLabel="Loading" style={{ gap: 16, paddingHorizontal: 16, paddingVertical: 12 }}>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          {icon ? <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.muted }} /> : null}
          <View style={{ gap: 6 }}>
            <View style={{ width: WIDTHS[i % WIDTHS.length], height: 14, borderRadius: 7, backgroundColor: colors.muted }} />
            <View style={{ width: WIDTHS[(i + 1) % WIDTHS.length] - 40, height: 10, borderRadius: 5, backgroundColor: colors.muted }} />
          </View>
        </View>
      ))}
    </View>
  )
}
