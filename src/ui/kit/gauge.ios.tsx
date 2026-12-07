import { Gauge as SwiftGauge, Text, VStack } from "@expo/ui/swift-ui"
import {
  accessibilityElement,
  accessibilityLabel as a11yLabel,
  accessibilityValue,
  font,
  foregroundStyle,
  gaugeStyle,
  monospacedDigit,
  scaleEffect,
  tint,
} from "@expo/ui/swift-ui/modifiers"

import { formatPercent } from "./progress-bar.shared"
import type { GaugeProps } from "./gauge.types"
import { SwiftUIRoot, system, toneSystemColor } from "./internal/apple"

/** The SwiftUI circular capacity `Gauge` (the ring of Control Center), tinted by tone. */
export function Gauge({ value, label, valueLabel, tone = "neutral", size = 64, accessibilityLabel }: GaugeProps) {
  const clamped = Math.min(1, Math.max(0, value))
  const text = valueLabel ?? formatPercent(clamped) ?? ""
  return (
    <SwiftUIRoot hug>
      <VStack
        spacing={6}
        modifiers={[
          accessibilityElement("combine"),
          a11yLabel(accessibilityLabel ?? label ?? "Gauge"),
          accessibilityValue(text),
        ]}
      >
        <SwiftGauge
          value={clamped}
          currentValueLabel={
            <Text modifiers={[font({ textStyle: "caption", weight: "semibold" }), monospacedDigit()]}>
              {text}
            </Text>
          }
          modifiers={[
            gaugeStyle("circularCapacity"),
            // The system gauge is 58 pt; scale it to the requested size.
            scaleEffect(size / 58),
            ...(tone === "neutral" ? [] : [tint(toneSystemColor(tone))]),
          ]}
        />
        {label ? (
          <Text modifiers={[font({ textStyle: "caption" }), foregroundStyle(system.secondaryLabel)]}>
            {label}
          </Text>
        ) : null}
      </VStack>
    </SwiftUIRoot>
  )
}
