import { Box, Column, Row, Text } from "@expo/ui/jetpack-compose"
import {
  background,
  clip,
  fillMaxWidth,
  padding,
  semantics,
  Shapes,
  size,
  weight,
} from "@expo/ui/jetpack-compose/modifiers"

import { ComposeRoot, ComposeSymbol } from "./internal/compose"
import type { StatusHeroProps } from "./status-hero.types"
import { toneColor, toneContainer, useTheme } from "./theme"

/** The overall state: the symbol in a tone-coloured cookie shape, a headline and a summary. */
export function StatusHero({ title, subtitle, icon, tone = "neutral" }: StatusHeroProps) {
  const { colors } = useTheme()
  return (
    <ComposeRoot>
      <Row
        verticalAlignment="center"
        horizontalArrangement={{ spacedBy: 16 }}
        modifiers={[
          fillMaxWidth(),
          padding(16, 12, 16, 12),
          semantics({ contentDescription: [title, subtitle].filter(Boolean).join(". ") }),
        ]}
      >
        <Box
          contentAlignment="center"
          modifiers={[size(56, 56), clip(Shapes.RoundedCorner(18)), background(toneContainer(colors, tone))]}
        >
          <ComposeSymbol icon={icon} size={30} color={toneColor(colors, tone)} />
        </Box>
        <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
          <Text style={{ typography: "titleLarge" }} color={colors.foreground} maxLines={2}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={{ typography: "bodyMedium" }} color={colors.mutedForeground} maxLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </Column>
      </Row>
    </ComposeRoot>
  )
}
