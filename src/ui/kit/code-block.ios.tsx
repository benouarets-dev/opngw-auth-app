import { HStack, Image, ScrollView, ShareLink, Spacer, Text, VStack } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  background,
  font,
  foregroundStyle,
  padding,
  shapes,
  textSelection,
} from "@expo/ui/swift-ui/modifiers"

import { PlatformColor } from "react-native"

import type { CodeBlockProps } from "./code-block.types"
import { SwiftUIRoot, system } from "./internal/apple"

const FILL = PlatformColor("tertiarySystemFill")

/** Monospaced, selectable code that scrolls sideways, with a `ShareLink` for it. */
export function CodeBlock({ code, title, shareable = true }: CodeBlockProps) {
  return (
    <SwiftUIRoot>
      <VStack alignment="leading" spacing={6}>
        {title || shareable ? (
          <HStack>
            {title ? (
              <Text modifiers={[font({ textStyle: "caption", weight: "semibold" }), foregroundStyle(system.secondaryLabel)]}>
                {title}
              </Text>
            ) : null}
            <Spacer />
            {shareable ? (
              <ShareLink item={code} modifiers={[a11yLabel("Share")]}>
                <Image systemName="square.and.arrow.up" modifiers={[font({ textStyle: "footnote" })]} />
              </ShareLink>
            ) : null}
          </HStack>
        ) : null}
        <ScrollView
          axes="horizontal"
          showsIndicators={false}
          modifiers={[background(FILL, shapes.roundedRectangle({ cornerRadius: 10 }))]}
        >
          <Text
            modifiers={[
              font({ design: "monospaced", textStyle: "footnote" }),
              textSelection(true),
              padding({ all: 12 }),
            ]}
          >
            {code}
          </Text>
        </ScrollView>
      </VStack>
    </SwiftUIRoot>
  )
}
