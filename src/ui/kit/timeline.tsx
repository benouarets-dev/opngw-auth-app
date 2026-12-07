import { Text, View } from "react-native"

import { SymbolIcon } from "./internal/symbol"
import { STEP } from "./timeline.shared"
import type { TimelineProps } from "./timeline.types"
import { toneColor, useTheme } from "./theme"

/** Steps under each other with their state symbol, joined by a line. */
export function Timeline({ steps }: TimelineProps) {
  const { colors } = useTheme()
  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
      {steps.map((step, index) => {
        const look = STEP[step.state]
        const muted = step.state === "pending" || step.state === "skipped"
        return (
          <View
            key={step.key}
            accessible
            accessibilityLabel={`${step.title}, ${look.label}`}
            style={{ flexDirection: "row", gap: 12 }}
          >
            <View style={{ alignItems: "center", width: 22 }}>
              <SymbolIcon icon={look.icon} size={20} color={muted ? colors.mutedForeground : toneColor(colors, look.tone)} />
              {index < steps.length - 1 ? (
                <View style={{ flex: 1, width: 2, minHeight: 14, marginVertical: 2, backgroundColor: colors.border }} />
              ) : null}
            </View>
            <View style={{ flex: 1, paddingBottom: 12, gap: 2 }}>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: step.state === "active" ? "600" : "400",
                  color: muted ? colors.mutedForeground : colors.foreground,
                }}
              >
                {step.title}
              </Text>
              {step.detail ? <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{step.detail}</Text> : null}
            </View>
          </View>
        )
      })}
    </View>
  )
}
