import { Box, Column, FlowRow, Row, Text } from "@expo/ui/jetpack-compose"
import { background, clip, fillMaxWidth, Shapes, size, weight } from "@expo/ui/jetpack-compose/modifiers"

import { ComposeRoot } from "./internal/compose"
import type { LegendItem, LegendProps } from "./legend.types"
import { useTheme } from "./theme"

/** Colour dots with labels (and values): one per line, or wrapping side by side. */
export function Legend({ items, layout = "column" }: LegendProps) {
  const { colors } = useTheme()
  const entry = (item: LegendItem, spread: boolean) => (
    <Row key={item.label} horizontalArrangement={{ spacedBy: 6 }} verticalAlignment="center" modifiers={spread ? [fillMaxWidth()] : []}>
      <Box modifiers={[size(8, 8), clip(Shapes.Circle), background(item.color as string)]} />
      <Text style={{ typography: "bodySmall" }} color={colors.foreground} modifiers={spread ? [weight(1)] : []}>
        {item.label}
      </Text>
      {item.value ? (
        <Text style={{ typography: "bodySmall" }} color={colors.mutedForeground}>
          {item.value}
        </Text>
      ) : null}
    </Row>
  )
  return (
    <ComposeRoot>
      {layout === "row" ? (
        <FlowRow horizontalArrangement={{ spacedBy: 14 }}>{items.map((item) => entry(item, false))}</FlowRow>
      ) : (
        <Column verticalArrangement={{ spacedBy: 6 }} modifiers={[fillMaxWidth()]}>
          {items.map((item) => entry(item, true))}
        </Column>
      )}
    </ComposeRoot>
  )
}
