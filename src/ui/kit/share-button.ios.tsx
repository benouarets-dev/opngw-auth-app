import { HStack, Image, ShareLink, Text } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  font,
  glassEffect,
  padding,
} from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot } from "./internal/apple"
import type { ShareButtonProps } from "./share-button.types"

/** A SwiftUI `ShareLink` (the system share sheet) on a glass capsule or circle. */
export function ShareButton({ item, label, icon, subject }: ShareButtonProps) {
  const symbol = icon?.sf ?? "square.and.arrow.up"
  return (
    <SwiftUIRoot hug>
      <ShareLink item={item} subject={subject} modifiers={[a11yLabel(label ?? "Share")]}>
        <HStack
          spacing={6}
          modifiers={[
            padding(label ? { horizontal: 14, vertical: 9 } : { all: 10 }),
            glassEffect({ glass: { variant: "regular", interactive: true }, shape: label ? "capsule" : "circle" }),
          ]}
        >
          <Image systemName={symbol} modifiers={[font({ textStyle: "body", weight: "semibold" })]} />
          {label ? <Text modifiers={[font({ textStyle: "body", weight: "semibold" })]}>{label}</Text> : null}
        </HStack>
      </ShareLink>
    </SwiftUIRoot>
  )
}
