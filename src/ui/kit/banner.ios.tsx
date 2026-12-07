import { Button, HStack, Image, Spacer, Text, VStack } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  background,
  buttonStyle,
  controlSize,
  font,
  foregroundStyle,
  listRowBackground,
  listRowInsets,
  padding,
  shapes,
} from "@expo/ui/swift-ui/modifiers"

import { BANNER_ICON } from "./banner.shared"
import type { BannerProps } from "./banner.types"
import { SwiftUIRoot, system, toneFill, toneSystemColor } from "./internal/apple"
import { useNativeTree } from "./internal/tree"

/** An inline notice: the tone's symbol and colour on its translucent fill, rounded 16 pt. */
export function Banner({ title, message, tone = "info", icon, actionLabel, onAction, onDismiss }: BannerProps) {
  const color = toneSystemColor(tone)
  // As a row of a ListScreen it stands on its own: no cell background, the list's margins only.
  const row =
    useNativeTree() === "swiftui"
      ? [listRowBackground("clear"), listRowInsets({ top: 4, leading: 0, bottom: 4, trailing: 0 })]
      : []
  return (
    <SwiftUIRoot>
      <HStack
        alignment="top"
        spacing={12}
        modifiers={[
          padding({ all: 14 }),
          background(toneFill(tone), shapes.roundedRectangle({ cornerRadius: 16 })),
          ...row,
        ]}
      >
        <Image systemName={(icon ?? BANNER_ICON[tone]).sf} modifiers={[font({ textStyle: "title3" }), foregroundStyle(color)]} />
        <VStack alignment="leading" spacing={4}>
          <Text modifiers={[font({ textStyle: "subheadline", weight: "semibold" })]}>{title}</Text>
          {message ? (
            <Text modifiers={[font({ textStyle: "footnote" }), foregroundStyle(system.secondaryLabel)]}>
              {message}
            </Text>
          ) : null}
          {actionLabel && onAction ? (
            <Button
              label={actionLabel}
              onPress={onAction}
              modifiers={[buttonStyle("bordered"), controlSize("small")]}
            />
          ) : null}
        </VStack>
        <Spacer />
        {onDismiss ? (
          <Button
            systemImage="xmark"
            onPress={onDismiss}
            modifiers={[buttonStyle("plain"), foregroundStyle(system.secondaryLabel), a11yLabel("Dismiss")]}
          />
        ) : null}
      </HStack>
    </SwiftUIRoot>
  )
}
