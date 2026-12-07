import { Card, Column, Host, Row, Text } from "@expo/ui/jetpack-compose"
import {
  clickable,
  clip,
  fillMaxWidth,
  paddingAll,
  semantics,
  Shapes,
} from "@expo/ui/jetpack-compose/modifiers"

import { ComposeSymbol } from "./internal/compose"
import { Sparkline } from "./sparkline.android"
import { NativeTreeProvider, useNativeTree } from "./internal/tree"
import type { MetricTileProps } from "./metric-tile.types"
import { m3Shape, toneColor, useTheme } from "./theme"

/** A key figure on a Material 3 Expressive card with a large corner radius. */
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
  const { colors } = useTheme()
  const tree = useNativeTree()
  const card = (
    <Card
      colors={{ containerColor: colors.secondary, contentColor: colors.foreground }}
      modifiers={[
        fillMaxWidth(),
        clip(Shapes.RoundedCorner(m3Shape.largeIncreased)),
        ...(onPress ? [clickable(onPress)] : []),
        semantics({
          contentDescription:
            accessibilityLabel ??
            [`${label}: ${value}`, delta, caption].filter(Boolean).join(", "),
        }),
      ]}
    >
      <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 4 }}>
        <Row horizontalArrangement={{ spacedBy: 6 }} verticalAlignment="center">
          {icon ? (
            <ComposeSymbol icon={icon} size={16} color={colors.mutedForeground} />
          ) : null}
          <Text style={{ typography: "labelMedium" }} color={colors.mutedForeground} maxLines={1}>
            {label}
          </Text>
        </Row>
        <Text
          style={{ typography: "headlineMedium", fontWeight: "600" }}
          color={valueColor}
          maxLines={1}
        >
          {value}
        </Text>
        {delta || caption ? (
          <Row horizontalArrangement={{ spacedBy: 6 }} verticalAlignment="center">
            {delta ? (
              <Text style={{ typography: "labelLarge" }} color={toneColor(colors, deltaTone)}>
                {delta}
              </Text>
            ) : null}
            {caption ? (
              <Text style={{ typography: "bodySmall" }} color={colors.mutedForeground}>
                {caption}
              </Text>
            ) : null}
          </Row>
        ) : null}
        {trend && trend.length > 1 ? <Sparkline data={trend} tone={deltaTone} height={28} /> : null}
      </Column>
    </Card>
  )
  // A row of a Compose ListScreen is already in a Compose tree.
  if (tree === "compose") return card
  return (
    <Host matchContents={{ vertical: true }} style={style}>
      <NativeTreeProvider tree="compose">{card}</NativeTreeProvider>
    </Host>
  )
}
