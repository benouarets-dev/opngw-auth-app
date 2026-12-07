import { HStack } from "@expo/ui/swift-ui"

import { SwiftUIRoot } from "./internal/apple"
import { MetricTile } from "./metric-tile.ios"
import type { MetricRowProps } from "./metric-row.types"

/** Glass metric tiles side by side in one row (one list row inside a `ListScreen`). */
export function MetricRow({ items }: MetricRowProps) {
  return (
    <SwiftUIRoot>
      <HStack spacing={10}>
        {items.map(({ key, ...item }) => (
          <MetricTile key={key ?? item.label} {...item} />
        ))}
      </HStack>
    </SwiftUIRoot>
  )
}
