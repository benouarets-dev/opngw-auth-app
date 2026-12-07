import { Box, Row } from "@expo/ui/jetpack-compose"
import {
  alpha,
  background,
  clip,
  fillMaxWidth,
  height as heightModifier,
  semantics,
  Shapes,
  weight,
} from "@expo/ui/jetpack-compose/modifiers"

import { ComposeRoot } from "./internal/compose"
import { progressColor } from "./progress-bar.shared"
import { describe, fitToHeight } from "./sparkline.shared"
import type { SparklineProps } from "./sparkline.types"
import { useTheme } from "./theme"

/**
 * Rounded bars scaled to the full height (Compose has no chart in @expo/ui): the latest in the
 * tone's colour, the earlier ones lighter, so the trend reads like a line.
 */
export function Sparkline({ data, tone = "neutral", height = 32, accessibilityLabel }: SparklineProps) {
  const { colors } = useTheme()
  const color = progressColor(colors, tone)
  const values = fitToHeight(data)
  return (
    <ComposeRoot>
      <Row
        horizontalArrangement={{ spacedBy: 3 }}
        verticalAlignment="bottom"
        modifiers={[fillMaxWidth(), heightModifier(height), semantics({ contentDescription: accessibilityLabel ?? describe(data) })]}
      >
        {values.map((v, i) => (
          <Box
            key={i}
            modifiers={[
              weight(1),
              heightModifier(v * height),
              clip(Shapes.RoundedCorner(3)),
              background(color),
              ...(i === values.length - 1 ? [] : [alpha(0.35 + 0.4 * (i / Math.max(1, values.length - 1)))]),
            ]}
          />
        ))}
      </Row>
    </ComposeRoot>
  )
}
