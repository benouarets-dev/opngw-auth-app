import { LabeledContent, Text, VStack } from "@expo/ui/swift-ui"
import { font, foregroundStyle, monospacedDigit, textSelection, truncationMode } from "@expo/ui/swift-ui/modifiers"

import type { DetailListProps } from "./detail-list.types"
import { SwiftUIRoot, system } from "./internal/apple"
import { useNativeTree } from "./internal/tree"

/**
 * SwiftUI `LabeledContent` rows: the label leading, the value trailing in secondary text, like
 * the About page of Settings. In a `ListScreen` every item is a list row.
 */
export function DetailList({ items }: DetailListProps) {
  const inList = useNativeTree() === "swiftui"
  const rows = items.map((item) => (
    <LabeledContent key={item.label} label={item.label}>
      <Text
        modifiers={[
          foregroundStyle(item.valueColor ?? system.secondaryLabel),
          ...(item.mono ? [font({ design: "monospaced", textStyle: "subheadline" }), truncationMode("middle")] : [monospacedDigit()]),
          textSelection(true),
        ]}
      >
        {item.value}
      </Text>
    </LabeledContent>
  ))
  if (inList) return <>{rows}</>
  return (
    <SwiftUIRoot>
      <VStack spacing={10}>{rows}</VStack>
    </SwiftUIRoot>
  )
}
