import { Button, HStack, Image, ScrollView, Spacer, Text, VStack } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  background,
  buttonStyle,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  listRowBackground,
  listRowInsets,
  padding,
  scrollTargetBehavior,
  scrollTargetLayout,
  shapes,
} from "@expo/ui/swift-ui/modifiers"

import type { CarouselItem, CarouselProps } from "./carousel.types"
import { SwiftUIRoot, system, toneSystemColor } from "./internal/apple"
import { useNativeTree } from "./internal/tree"

function Card({ item, width }: { item: CarouselItem; width: number }) {
  const color = item.tone && item.tone !== "neutral" ? toneSystemColor(item.tone) : system.label
  const card = (
    <VStack
      alignment="leading"
      spacing={6}
      modifiers={[
        frame({ width, height: 104, alignment: "topLeading" }),
        padding({ all: 14 }),
        // The grouped row colour on the list's background: a card like the list's own sections, no glass.
        background(system.secondaryGroupedBackground, shapes.roundedRectangle({ cornerRadius: 20 })),
      ]}
    >
      <HStack>
        {item.icon ? (
          <Image systemName={item.icon.sf} modifiers={[font({ textStyle: "title3" }), foregroundStyle(color)]} />
        ) : null}
        <Spacer />
      </HStack>
      <Spacer />
      {item.value ? (
        <Text modifiers={[font({ textStyle: "title2", weight: "bold" }), foregroundStyle(color), lineLimit(1)]}>{item.value}</Text>
      ) : null}
      <Text modifiers={[font({ textStyle: "subheadline", weight: "semibold" }), lineLimit(1)]}>{item.title}</Text>
      {item.subtitle ? (
        <Text modifiers={[font({ textStyle: "footnote" }), foregroundStyle(system.secondaryLabel), lineLimit(1)]}>{item.subtitle}</Text>
      ) : null}
    </VStack>
  )
  return item.onPress ? (
    <Button onPress={item.onPress} modifiers={[buttonStyle("plain")]}>
      {card}
    </Button>
  ) : (
    card
  )
}

/** Cards in the grouped row colour in a horizontal `ScrollView` that snaps card by card (`viewAligned`). */
export function Carousel({ items, itemWidth = 240, accessibilityLabel }: CarouselProps) {
  // As a row of a ListScreen it stands on the list's background: no cell fill, the list's margins.
  const row =
    useNativeTree() === "swiftui"
      ? [listRowBackground("clear"), listRowInsets({ top: 4, leading: 0, bottom: 4, trailing: 0 })]
      : []
  return (
    <SwiftUIRoot>
      <ScrollView
        axes="horizontal"
        showsIndicators={false}
        modifiers={[
          scrollTargetBehavior("viewAligned"),
          ...row,
          ...(accessibilityLabel ? [a11yLabel(accessibilityLabel)] : []),
        ]}
      >
        <HStack spacing={12} modifiers={[scrollTargetLayout(), padding({ vertical: 6 })]}>
          {items.map((item) => (
            <Card key={item.key} item={item} width={itemWidth} />
          ))}
        </HStack>
      </ScrollView>
    </SwiftUIRoot>
  )
}
