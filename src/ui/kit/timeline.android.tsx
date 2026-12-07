import { Column, Row, Text } from "@expo/ui/jetpack-compose"
import { fillMaxWidth, padding, semantics, weight } from "@expo/ui/jetpack-compose/modifiers"

import { ComposeRoot, ComposeSymbol } from "./internal/compose"
import { STEP } from "./timeline.shared"
import type { TimelineProps } from "./timeline.types"
import { toneColor, useTheme } from "./theme"

/** Steps under each other with their state symbol in the state's colour. */
export function Timeline({ steps }: TimelineProps) {
  const { colors } = useTheme()
  return (
    <ComposeRoot>
      <Column verticalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth(), padding(16, 12, 16, 12)]}>
        {steps.map((step) => {
          const look = STEP[step.state]
          const muted = step.state === "pending" || step.state === "skipped"
          return (
            <Row
              key={step.key}
              horizontalArrangement={{ spacedBy: 12 }}
              modifiers={[semantics({ contentDescription: `${step.title}, ${look.label}` })]}
            >
              <ComposeSymbol
                icon={look.icon}
                size={22}
                color={muted ? colors.mutedForeground : toneColor(colors, look.tone)}
              />
              <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                <Text
                  style={{ typography: "bodyLarge", fontWeight: step.state === "active" ? "600" : "400" }}
                  color={muted ? colors.mutedForeground : colors.foreground}
                >
                  {step.title}
                </Text>
                {step.detail ? (
                  <Text style={{ typography: "bodySmall" }} color={colors.mutedForeground}>
                    {step.detail}
                  </Text>
                ) : null}
              </Column>
            </Row>
          )
        })}
      </Column>
    </ComposeRoot>
  )
}
