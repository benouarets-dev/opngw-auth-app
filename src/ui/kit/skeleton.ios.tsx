import { HStack, Image, Spacer, Text, VStack } from "@expo/ui/swift-ui"
import { accessibilityLabel as a11yLabel, font, redacted } from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot } from "./internal/apple"
import { useNativeTree } from "./internal/tree"
import type { SkeletonProps } from "./skeleton.types"

const SAMPLES = [
  ["shop-web production", "main · 4e1b9d2 · 2 min ago"],
  ["api gateway", "eu-central · 3 replicas"],
  ["nightly backup job", "succeeded · 12 s"],
  ["billing worker", "queue · 0 pending"],
]

/** Placeholder rows drawn by SwiftUI's `redacted(reason: .placeholder)` while data loads. */
export function Skeleton({ rows = 3, icon }: SkeletonProps) {
  const inList = useNativeTree() === "swiftui"
  const items = Array.from({ length: rows }, (_, i) => {
    const [title, subtitle] = SAMPLES[i % SAMPLES.length]
    return (
      <HStack key={i} spacing={12} modifiers={[redacted("placeholder"), a11yLabel("Loading")]}>
        {icon ? <Image systemName="square.fill" modifiers={[font({ textStyle: "title2" })]} /> : null}
        <VStack alignment="leading" spacing={2}>
          <Text>{title}</Text>
          <Text modifiers={[font({ textStyle: "footnote" })]}>{subtitle}</Text>
        </VStack>
        {/* Fills the row, so the placeholders sit leading wherever the rows end up. */}
        <Spacer />
      </HStack>
    )
  })
  if (inList) return <>{items}</>
  return (
    <SwiftUIRoot>
      <VStack alignment="leading" spacing={14}>
        {items}
      </VStack>
    </SwiftUIRoot>
  )
}
