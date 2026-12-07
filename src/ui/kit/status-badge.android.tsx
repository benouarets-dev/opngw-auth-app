import { Box, Host, Row, Shape, Surface, Text } from "@expo/ui/jetpack-compose"
import {
  background,
  clip,
  padding,
  semantics,
  Shapes,
  size,
  testID as testTag,
} from "@expo/ui/jetpack-compose/modifiers"

import { TONE_LABELS } from "./status-badge.shared"
import type { StatusBadgeProps } from "./status-badge.types"
import { toneColor, toneContainer, useTheme } from "./theme"

/** A tonal pill (Compose `Surface`) in the status tone's container color. */
export function StatusBadge({
  tone = "neutral",
  label = TONE_LABELS[tone],
  dot = true,
  size: badgeSize = "regular",
  accessibilityLabel,
  testID,
}: StatusBadgeProps) {
  const { colors } = useTheme()
  const color = toneColor(colors, tone)
  return (
    <Host matchContents>
      <Surface
        color={toneContainer(colors, tone)}
        contentColor={color}
        shape={Shape.Pill({})}
        modifiers={[
          semantics({ contentDescription: accessibilityLabel ?? `Status: ${label}` }),
          ...(testID ? [testTag(testID)] : []),
        ]}
      >
        <Row
          horizontalArrangement={{ spacedBy: 6 }}
          verticalAlignment="center"
          modifiers={[badgeSize === "small" ? padding(6, 2, 8, 2) : padding(10, 4, 12, 4)]}
        >
          {dot ? (
            <Box modifiers={[size(6, 6), clip(Shapes.Circle), background(color)]} />
          ) : null}
          <Text style={{ typography: badgeSize === "small" ? "labelSmall" : "labelMedium" }} color={color}>
            {label}
          </Text>
        </Row>
      </Surface>
    </Host>
  )
}
