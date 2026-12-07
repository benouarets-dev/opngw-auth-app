import { Column, Host, LinearWavyProgressIndicator, Row, Text } from "@expo/ui/jetpack-compose"
import { fillMaxWidth, semantics, weight } from "@expo/ui/jetpack-compose/modifiers"

import { clampProgress, formatPercent, progressColor } from "./progress-bar.shared"
import type { ProgressBarProps } from "./progress-bar.types"
import { toneContainer, useTheme } from "./theme"

/** The Material 3 Expressive wavy linear progress indicator (Jetpack Compose). */
export function ProgressBar({
  value,
  label,
  showValue,
  tone = "neutral",
  accessibilityLabel,
}: ProgressBarProps) {
  const { colors } = useTheme()
  const progress = clampProgress(value)
  const percent = formatPercent(progress)
  const name = accessibilityLabel ?? label ?? "Progress"
  return (
    <Host matchContents={{ vertical: true }}>
      <Column verticalArrangement={{ spacedBy: 6 }} modifiers={[fillMaxWidth()]}>
        {label || (showValue && percent) ? (
          <Row modifiers={[fillMaxWidth()]}>
            <Text
              style={{ typography: "labelLarge" }}
              color={colors.foreground}
              modifiers={[weight(1)]}
            >
              {label ?? ""}
            </Text>
            {showValue && percent ? (
              <Text style={{ typography: "labelLarge" }} color={colors.mutedForeground}>
                {percent}
              </Text>
            ) : null}
          </Row>
        ) : null}
        <LinearWavyProgressIndicator
          progress={progress}
          color={progressColor(colors, tone)}
          trackColor={toneContainer(colors, tone)}
          modifiers={[
            fillMaxWidth(),
            semantics({ contentDescription: percent ? `${name}, ${percent}` : name }),
          ]}
        />
      </Column>
    </Host>
  )
}
