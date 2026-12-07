import { Box, CircularProgressIndicator, Column, Text } from "@expo/ui/jetpack-compose"
import { semantics, size as sizeModifier } from "@expo/ui/jetpack-compose/modifiers"

import type { GaugeProps } from "./gauge.types"
import { ComposeRoot } from "./internal/compose"
import { formatPercent, progressColor } from "./progress-bar.shared"
import { toneContainer, useTheme } from "./theme"

/** A Material 3 circular progress indicator with the value in the middle. */
export function Gauge({ value, label, valueLabel, tone = "neutral", size = 64, accessibilityLabel }: GaugeProps) {
  const { colors } = useTheme()
  const clamped = Math.min(1, Math.max(0, value))
  const text = valueLabel ?? formatPercent(clamped) ?? ""
  return (
    <ComposeRoot hug>
      <Column
        horizontalAlignment="center"
        verticalArrangement={{ spacedBy: 6 }}
        modifiers={[semantics({ contentDescription: `${accessibilityLabel ?? label ?? "Gauge"}, ${text}` })]}
      >
        <Box contentAlignment="center" modifiers={[sizeModifier(size, size)]}>
          <CircularProgressIndicator
            progress={clamped}
            color={progressColor(colors, tone)}
            trackColor={toneContainer(colors, tone)}
            strokeWidth={size / 10}
            gapSize={4}
            modifiers={[sizeModifier(size, size)]}
          />
          <Text style={{ typography: "labelMedium", fontWeight: "600" }} color={colors.foreground}>
            {text}
          </Text>
        </Box>
        {label ? (
          <Text style={{ typography: "labelSmall" }} color={colors.mutedForeground}>
            {label}
          </Text>
        ) : null}
      </Column>
    </ComposeRoot>
  )
}
