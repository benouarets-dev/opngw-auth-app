import { Box, Column, Row } from "@expo/ui/jetpack-compose"
import { background, clip, fillMaxWidth, height, padding, semantics, Shapes, size, width } from "@expo/ui/jetpack-compose/modifiers"

import { ComposeRoot } from "./internal/compose"
import type { SkeletonProps } from "./skeleton.types"
import { useTheme } from "./theme"

const WIDTHS = [180, 140, 200, 120]

/** Muted rounded bars in the shape of list rows while data loads. */
export function Skeleton({ rows = 3, icon }: SkeletonProps) {
  const { colors } = useTheme()
  const bar = (w: number, h: number) => (
    <Box modifiers={[width(w), height(h), clip(Shapes.RoundedCorner(h / 2)), background(colors.muted)]} />
  )
  return (
    <ComposeRoot>
      <Column
        verticalArrangement={{ spacedBy: 16 }}
        modifiers={[fillMaxWidth(), padding(16, 12, 16, 12), semantics({ contentDescription: "Loading" })]}
      >
        {Array.from({ length: rows }, (_, i) => (
          <Row key={i} horizontalArrangement={{ spacedBy: 16 }} verticalAlignment="center">
            {icon ? <Box modifiers={[size(40, 40), clip(Shapes.RoundedCorner(12)), background(colors.muted)]} /> : null}
            <Column verticalArrangement={{ spacedBy: 6 }}>
              {bar(WIDTHS[i % WIDTHS.length], 14)}
              {bar(WIDTHS[(i + 1) % WIDTHS.length] - 40, 10)}
            </Column>
          </Row>
        ))}
      </Column>
    </ComposeRoot>
  )
}
