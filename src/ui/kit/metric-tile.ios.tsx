import { Button, HStack, Image, Text, VStack } from "@expo/ui/swift-ui"
import {
  accessibilityElement,
  accessibilityLabel as a11yLabel,
  background,
  buttonStyle,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  minimumScaleFactor,
  monospacedDigit,
  padding,
  shapes,
} from "@expo/ui/swift-ui/modifiers"

import { Sparkline } from "./sparkline.ios"
import { SwiftUIRoot, system, toneSystemColor } from "./internal/apple"
import type { MetricTileProps } from "./metric-tile.types"

/**
 * A key figure as a SwiftUI `VStack` on a quiet system fill (`tertiarySystemFill`), not glass, so
 * rows of figures stay calm and legible: a caption label, the value
 * in `title2` with monospaced digits and the change in the tone's system colour. A row of a
 * `ListScreen` as it is (put several in an `HStack` row), anywhere else in its own `Host`.
 */
export function MetricTile({
  label = "Metric",
  value = "—",
  valueColor,
  delta,
  deltaTone = "neutral",
  caption,
  icon,
  trend,
  onPress,
  accessibilityLabel,
  style,
}: MetricTileProps) {
  const tile = (
    <VStack
      alignment="leading"
      spacing={4}
      modifiers={[
        frame({ maxWidth: Infinity, alignment: "leading" }),
        padding({ all: 12 }),
        background(system.tertiaryFill, shapes.roundedRectangle({ cornerRadius: 14 })),
        accessibilityElement("combine"),
        a11yLabel(
          accessibilityLabel ?? [`${label}: ${value}`, delta, caption].filter(Boolean).join(", ")
        ),
      ]}
    >
      <HStack spacing={4}>
        {icon ? (
          <Image
            systemName={icon.sf}
            modifiers={[font({ textStyle: "caption" }), foregroundStyle(system.secondaryLabel)]}
          />
        ) : null}
        <Text
          modifiers={[
            font({ textStyle: "caption", weight: "medium" }),
            foregroundStyle(system.secondaryLabel),
            lineLimit(1),
          ]}
        >
          {label}
        </Text>
      </HStack>
      <Text
        modifiers={[
          font({ textStyle: "title2", weight: "bold" }),
          monospacedDigit(),
          lineLimit(1),
          minimumScaleFactor(0.6),
          foregroundStyle(valueColor ?? system.label),
        ]}
      >
        {value}
      </Text>
      {delta || caption ? (
        <HStack spacing={4}>
          {delta ? (
            <Text
              modifiers={[
                font({ textStyle: "footnote", weight: "semibold" }),
                monospacedDigit(),
                foregroundStyle(
                  deltaTone === "neutral" ? system.secondaryLabel : toneSystemColor(deltaTone)
                ),
              ]}
            >
              {delta}
            </Text>
          ) : null}
          {caption ? (
            <Text
              modifiers={[
                font({ textStyle: "footnote" }),
                foregroundStyle(system.secondaryLabel),
                lineLimit(1),
              ]}
            >
              {caption}
            </Text>
          ) : null}
        </HStack>
      ) : null}
      {trend && trend.length > 1 ? <Sparkline data={trend} tone={deltaTone} height={28} /> : null}
    </VStack>
  )
  return (
    <SwiftUIRoot style={style}>
      {onPress ? (
        <Button onPress={onPress} modifiers={[buttonStyle("plain")]}>
          {tile}
        </Button>
      ) : (
        tile
      )}
    </SwiftUIRoot>
  )
}
