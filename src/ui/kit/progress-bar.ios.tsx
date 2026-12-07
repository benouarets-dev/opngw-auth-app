import { HStack, ProgressView, Spacer, Text, VStack } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  accessibilityValue,
  font,
  foregroundStyle,
  monospacedDigit,
  progressViewStyle,
  tint,
} from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot, system, toneSystemColor } from "./internal/apple"
import { clampProgress, formatPercent } from "./progress-bar.shared"
import type { ProgressBarProps } from "./progress-bar.types"

/** A SwiftUI linear `ProgressView`, determinate or indeterminate. */
export function ProgressBar({
  value,
  label,
  showValue,
  tone = "neutral",
  accessibilityLabel,
}: ProgressBarProps) {
  const progress = clampProgress(value)
  const percent = formatPercent(progress)
  const secondary = foregroundStyle(system.secondaryLabel)
  return (
    <SwiftUIRoot>
      <VStack alignment="leading" spacing={6}>
        {label || (showValue && percent) ? (
          <HStack>
            {label ? <Text modifiers={[font({ textStyle: "subheadline" })]}>{label}</Text> : null}
            <Spacer />
            {showValue && percent ? (
              <Text modifiers={[font({ textStyle: "subheadline" }), monospacedDigit(), secondary]}>
                {percent}
              </Text>
            ) : null}
          </HStack>
        ) : null}
        <ProgressView
          value={progress}
          modifiers={[
            progressViewStyle("linear"),
            // neutral keeps the accent colour; other tones take their system colour.
            ...(tone === "neutral" ? [] : [tint(toneSystemColor(tone))]),
            a11yLabel(accessibilityLabel ?? label ?? "Progress"),
            ...(percent ? [accessibilityValue(percent)] : []),
          ]}
        />
      </VStack>
    </SwiftUIRoot>
  )
}
