import { Card, Column, Row, Text, TextButton, IconButton } from "@expo/ui/jetpack-compose"
import { clip, fillMaxWidth, paddingAll, semantics, Shapes, weight } from "@expo/ui/jetpack-compose/modifiers"

import { BANNER_ICON } from "./banner.shared"
import type { BannerProps } from "./banner.types"
import { ComposeRoot, ComposeSymbol } from "./internal/compose"
import { m3Shape, toneColor, toneContainer, useTheme } from "./theme"

/** A Material 3 card in the tone's container colour with the tone's symbol and an action. */
export function Banner({ title, message, tone = "info", icon, actionLabel, onAction, onDismiss }: BannerProps) {
  const { colors } = useTheme()
  const color = toneColor(colors, tone)
  return (
    <ComposeRoot>
      <Card
        colors={{ containerColor: toneContainer(colors, tone), contentColor: colors.foreground }}
        modifiers={[
          fillMaxWidth(),
          clip(Shapes.RoundedCorner(m3Shape.large)),
          semantics({ contentDescription: [title, message].filter(Boolean).join(". ") }),
        ]}
      >
        <Row modifiers={[paddingAll(14)]} horizontalArrangement={{ spacedBy: 12 }}>
          <ComposeSymbol icon={icon ?? BANNER_ICON[tone]} size={24} color={color} />
          <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 4 }}>
            <Text style={{ typography: "titleSmall" }} color={colors.foreground}>
              {title}
            </Text>
            {message ? (
              <Text style={{ typography: "bodyMedium" }} color={colors.mutedForeground}>
                {message}
              </Text>
            ) : null}
            {actionLabel && onAction ? (
              <TextButton onClick={onAction}>
                <Text color={color}>{actionLabel}</Text>
              </TextButton>
            ) : null}
          </Column>
          {onDismiss ? (
            <IconButton onClick={onDismiss} modifiers={[semantics({ contentDescription: "Dismiss" })]}>
              <ComposeSymbol icon={{ sf: "xmark", md: "close" }} size={20} color={colors.mutedForeground} />
            </IconButton>
          ) : null}
        </Row>
      </Card>
    </ComposeRoot>
  )
}
