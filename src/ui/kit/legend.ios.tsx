import { Circle, HStack, ScrollView, Spacer, Text, VStack } from "@expo/ui/swift-ui"
import { font, foregroundStyle, frame, monospacedDigit } from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot, system } from "./internal/apple"
import type { LegendItem, LegendProps } from "./legend.types"

function Entry({ item, spread }: { item: LegendItem; spread: boolean }) {
  return (
    <HStack spacing={6}>
      <Circle modifiers={[frame({ width: 8, height: 8 }), foregroundStyle(item.color)]} />
      <Text modifiers={[font({ textStyle: "footnote" })]}>{item.label}</Text>
      {spread ? <Spacer /> : null}
      {item.value ? (
        <Text modifiers={[font({ textStyle: "footnote" }), monospacedDigit(), foregroundStyle(system.secondaryLabel)]}>
          {item.value}
        </Text>
      ) : null}
    </HStack>
  )
}

/** Colour dots with labels (and values) for a chart: one per line, or side by side scrolling. */
export function Legend({ items, layout = "column" }: LegendProps) {
  return (
    <SwiftUIRoot>
      {layout === "row" ? (
        <ScrollView axes="horizontal" showsIndicators={false}>
          <HStack spacing={14}>
            {items.map((item) => (
              <Entry key={item.label} item={item} spread={false} />
            ))}
          </HStack>
        </ScrollView>
      ) : (
        <VStack alignment="leading" spacing={6}>
          {items.map((item) => (
            <Entry key={item.label} item={item} spread />
          ))}
        </VStack>
      )}
    </SwiftUIRoot>
  )
}
