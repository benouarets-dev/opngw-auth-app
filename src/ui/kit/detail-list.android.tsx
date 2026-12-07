import { Column, Row, Text } from "@expo/ui/jetpack-compose"
import { fillMaxWidth, padding, semantics, weight } from "@expo/ui/jetpack-compose/modifiers"

import type { DetailListProps } from "./detail-list.types"
import { ComposeRoot } from "./internal/compose"
import { useTheme } from "./theme"

/** Label and value pairs in rows, the value trailing in the muted colour. */
export function DetailList({ items }: DetailListProps) {
  const { colors } = useTheme()
  return (
    <ComposeRoot>
      <Column verticalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth(), padding(16, 12, 16, 12)]}>
        {items.map((item) => (
          <Row
            key={item.label}
            horizontalArrangement={{ spacedBy: 12 }}
            modifiers={[fillMaxWidth(), semantics({ contentDescription: `${item.label}: ${item.value}` })]}
          >
            <Text style={{ typography: "bodyLarge" }} color={colors.foreground} modifiers={[weight(1)]}>
              {item.label}
            </Text>
            <Text
              style={{ typography: "bodyLarge", ...(item.mono ? { fontFamily: "monospace" } : {}) }}
              color={(item.valueColor as string | undefined) ?? colors.mutedForeground}
              maxLines={1}
            >
              {item.value}
            </Text>
          </Row>
        ))}
      </Column>
    </ComposeRoot>
  )
}
