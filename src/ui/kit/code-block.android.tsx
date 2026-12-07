import { Card, Column, IconButton, Row, Text } from "@expo/ui/jetpack-compose"
import { clip, fillMaxWidth, paddingAll, semantics, Shapes, weight } from "@expo/ui/jetpack-compose/modifiers"
import { Share } from "react-native"

import type { CodeBlockProps } from "./code-block.types"
import { ComposeRoot, ComposeSymbol } from "./internal/compose"
import { m3Shape, useTheme } from "./theme"

/** Monospaced code on a tonal card, with a share button. */
export function CodeBlock({ code, title, shareable = true }: CodeBlockProps) {
  const { colors } = useTheme()
  return (
    <ComposeRoot>
      <Card
        colors={{ containerColor: colors.muted, contentColor: colors.foreground }}
        modifiers={[fillMaxWidth(), clip(Shapes.RoundedCorner(m3Shape.medium))]}
      >
        <Column modifiers={[paddingAll(12)]}>
          {title || shareable ? (
            <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
              <Text style={{ typography: "labelMedium" }} color={colors.mutedForeground} modifiers={[weight(1)]}>
                {title ?? ""}
              </Text>
              {shareable ? (
                <IconButton
                  onClick={() => void Share.share({ message: code })}
                  modifiers={[semantics({ contentDescription: "Share" })]}
                >
                  <ComposeSymbol icon={{ sf: "square.and.arrow.up", md: "share" }} size={20} color={colors.foreground} />
                </IconButton>
              ) : null}
            </Row>
          ) : null}
          <Text style={{ fontFamily: "monospace", fontSize: 13 }} color={colors.foreground}>
            {code}
          </Text>
        </Column>
      </Card>
    </ComposeRoot>
  )
}
