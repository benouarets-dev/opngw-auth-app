import { HStack, Image, Spacer, Text, VStack } from "@expo/ui/swift-ui"
import {
  accessibilityElement,
  font,
  foregroundStyle,
  lineLimit,
  padding,
} from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot, system, toneSystemColor } from "./internal/apple"
import type { StatusHeroProps } from "./status-hero.types"

/** The overall state as a list row: a large SF Symbol in the tone, a headline and a summary. */
export function StatusHero({ title, subtitle, icon, tone = "neutral" }: StatusHeroProps) {
  return (
    <SwiftUIRoot>
      <HStack spacing={14} modifiers={[padding({ vertical: 6 }), accessibilityElement("combine")]}>
        <Image
          systemName={icon.sf}
          size={40}
          modifiers={[foregroundStyle(tone === "neutral" ? system.secondaryLabel : toneSystemColor(tone))]}
        />
        <VStack alignment="leading" spacing={3}>
          <Text modifiers={[font({ textStyle: "title3", weight: "semibold" }), lineLimit(2)]}>{title}</Text>
          {subtitle ? (
            <Text
              modifiers={[font({ textStyle: "subheadline" }), foregroundStyle(system.secondaryLabel), lineLimit(2)]}
            >
              {subtitle}
            </Text>
          ) : null}
        </VStack>
        <Spacer />
      </HStack>
    </SwiftUIRoot>
  )
}
