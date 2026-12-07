import { Box, Row } from "@expo/ui/jetpack-compose"
import { fillMaxWidth, weight } from "@expo/ui/jetpack-compose/modifiers"

import { ComposeRoot } from "./internal/compose"
import { NativeTreeProvider } from "./internal/tree"
import { MetricTile } from "./metric-tile.android"
import type { MetricRowProps } from "./metric-row.types"

/** Material metric cards side by side with equal widths. */
export function MetricRow({ items }: MetricRowProps) {
  return (
    <ComposeRoot>
      <NativeTreeProvider tree="compose">
        <Row horizontalArrangement={{ spacedBy: 10 }} modifiers={[fillMaxWidth()]}>
          {items.map(({ key, ...item }) => (
            <Box key={key ?? item.label} modifiers={[weight(1)]}>
              <MetricTile {...item} />
            </Box>
          ))}
        </Row>
      </NativeTreeProvider>
    </ComposeRoot>
  )
}
