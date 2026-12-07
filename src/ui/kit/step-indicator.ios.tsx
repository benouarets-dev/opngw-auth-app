import { Capsule, HStack, Text, VStack } from "@expo/ui/swift-ui"
import {
  accessibilityElement,
  accessibilityLabel as a11yLabel,
  font,
  foregroundStyle,
  frame,
} from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot, system } from "./internal/apple"
import type { StepIndicatorProps } from "./step-indicator.types"

/** "Step 2 of 4 · Name" over capsule segments: done and current in the accent, the rest quiet. */
export function StepIndicator({ steps, current }: StepIndicatorProps) {
  const label = `Step ${current + 1} of ${steps.length}`
  return (
    <SwiftUIRoot>
      <VStack alignment="leading" spacing={8} modifiers={[accessibilityElement("ignore"), a11yLabel(`${label}: ${steps[current] ?? ""}`)]}>
        <Text modifiers={[font({ textStyle: "footnote" }), foregroundStyle(system.secondaryLabel)]}>
          {`${label} · `}
          <Text modifiers={[font({ textStyle: "footnote", weight: "semibold" }), foregroundStyle(system.label)]}>{steps[current] ?? ""}</Text>
        </Text>
        <HStack spacing={4}>
          {steps.map((step, i) => (
            <Capsule
              key={step}
              modifiers={[frame({ minHeight: 4, maxHeight: 4, maxWidth: Infinity }), foregroundStyle(i <= current ? system.blue : system.separator)]}
            />
          ))}
        </HStack>
      </VStack>
    </SwiftUIRoot>
  )
}
