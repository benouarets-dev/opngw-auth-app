import { HStack, Image, Spacer, Text, VStack } from "@expo/ui/swift-ui"
import {
  accessibilityElement,
  accessibilityLabel as a11yLabel,
  font,
  foregroundStyle,
  frame,
} from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot, system, toneSystemColor } from "./internal/apple"
import { STEP } from "./timeline.shared"
import type { TimelineProps } from "./timeline.types"

/** Steps under each other, each with its state symbol in the state's system colour. */
export function Timeline({ steps }: TimelineProps) {
  return (
    <SwiftUIRoot>
      <VStack alignment="leading" spacing={12}>
        {steps.map((step) => {
          const look = STEP[step.state]
          const muted = step.state === "pending" || step.state === "skipped"
          return (
            <HStack
              key={step.key}
              alignment="top"
              spacing={12}
              modifiers={[accessibilityElement("combine"), a11yLabel(`${step.title}, ${look.label}`)]}
            >
              <Image
                systemName={look.icon.sf}
                modifiers={[
                  font({ textStyle: "title3" }),
                  foregroundStyle(muted ? system.tertiaryLabel : toneSystemColor(look.tone)),
                  frame({ width: 24 }),
                ]}
              />
              <VStack alignment="leading" spacing={2}>
                <Text
                  modifiers={[
                    font({ textStyle: "body", weight: step.state === "active" ? "semibold" : "regular" }),
                    ...(muted ? [foregroundStyle(system.secondaryLabel)] : []),
                  ]}
                >
                  {step.title}
                </Text>
                {step.detail ? (
                  <Text modifiers={[font({ textStyle: "footnote" }), foregroundStyle(system.secondaryLabel)]}>
                    {step.detail}
                  </Text>
                ) : null}
              </VStack>
              <Spacer />
            </HStack>
          )
        })}
      </VStack>
    </SwiftUIRoot>
  )
}
