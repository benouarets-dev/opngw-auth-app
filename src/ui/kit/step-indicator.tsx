import { Text, View } from "react-native"

import type { StepIndicatorProps } from "./step-indicator.types"
import { useTheme } from "./theme"

/** "Step 2 of 4 · Name" over pill segments. */
export function StepIndicator({ steps, current }: StepIndicatorProps) {
  const { colors } = useTheme()
  const label = `Step ${current + 1} of ${steps.length}`
  return (
    <View accessible accessibilityLabel={`${label}: ${steps[current] ?? ""}`} style={{ gap: 8 }}>
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
        {`${label} · `}
        <Text style={{ fontWeight: "600", color: colors.foreground }}>{steps[current] ?? ""}</Text>
      </Text>
      <View style={{ flexDirection: "row", gap: 4 }}>
        {steps.map((step, i) => (
          <View key={step} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= current ? colors.primary : colors.muted }} />
        ))}
      </View>
    </View>
  )
}
