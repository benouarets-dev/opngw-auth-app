import { Box, Column, Row, Text } from "@expo/ui/jetpack-compose"
import { background, clip, fillMaxWidth, height, semantics, Shapes, weight } from "@expo/ui/jetpack-compose/modifiers"

import { ComposeRoot } from "./internal/compose"
import type { StepIndicatorProps } from "./step-indicator.types"
import { useTheme } from "./theme"

/** "Step 2 of 4 · Name" over pill segments in the primary colour. */
export function StepIndicator({ steps, current }: StepIndicatorProps) {
  const { colors } = useTheme()
  const label = `Step ${current + 1} of ${steps.length}`
  return (
    <ComposeRoot>
      <Column
        verticalArrangement={{ spacedBy: 8 }}
        modifiers={[fillMaxWidth(), semantics({ contentDescription: `${label}: ${steps[current] ?? ""}` })]}
      >
        <Text style={{ typography: "labelLarge" }} color={colors.mutedForeground}>
          {`${label} · ${steps[current] ?? ""}`}
        </Text>
        <Row horizontalArrangement={{ spacedBy: 4 }} modifiers={[fillMaxWidth()]}>
          {steps.map((step, i) => (
            <Box
              key={step}
              modifiers={[weight(1), height(4), clip(Shapes.RoundedCorner(2)), background(i <= current ? colors.primary : colors.muted)]}
            />
          ))}
        </Row>
      </Column>
    </ComposeRoot>
  )
}
