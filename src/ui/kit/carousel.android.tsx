import { Card, Column, HorizontalMultiBrowseCarousel, Text } from "@expo/ui/jetpack-compose"
import { clickable, clip, fillMaxWidth, height, paddingAll, semantics, Shapes } from "@expo/ui/jetpack-compose/modifiers"

import type { CarouselProps } from "./carousel.types"
import { ComposeRoot, ComposeSymbol } from "./internal/compose"
import { m3Shape, toneColor, useTheme } from "./theme"

/** The Material 3 multi-browse `Carousel`: the focused card large, the next ones shrinking. */
export function Carousel({ items, itemWidth = 240, accessibilityLabel }: CarouselProps) {
  const { colors } = useTheme()
  return (
    <ComposeRoot>
      <HorizontalMultiBrowseCarousel
        preferredItemWidth={itemWidth}
        itemSpacing={8}
        modifiers={[fillMaxWidth(), height(140), ...(accessibilityLabel ? [semantics({ contentDescription: accessibilityLabel })] : [])]}
      >
        {items.map((item) => {
          const color = item.tone && item.tone !== "neutral" ? toneColor(colors, item.tone) : colors.foreground
          return (
            <Card
              key={item.key}
              colors={{ containerColor: colors.secondary, contentColor: colors.foreground }}
              modifiers={[
                height(140),
                clip(Shapes.RoundedCorner(m3Shape.extraLarge)),
                ...(item.onPress ? [clickable(item.onPress)] : []),
              ]}
            >
              <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 4 }}>
                {item.icon ? <ComposeSymbol icon={item.icon} size={24} color={color} /> : null}
                {item.value ? (
                  <Text style={{ typography: "headlineSmall", fontWeight: "700" }} color={color} maxLines={1}>
                    {item.value}
                  </Text>
                ) : null}
                <Text style={{ typography: "titleSmall" }} color={colors.foreground} maxLines={1}>
                  {item.title}
                </Text>
                {item.subtitle ? (
                  <Text style={{ typography: "bodySmall" }} color={colors.mutedForeground} maxLines={1}>
                    {item.subtitle}
                  </Text>
                ) : null}
              </Column>
            </Card>
          )
        })}
      </HorizontalMultiBrowseCarousel>
    </ComposeRoot>
  )
}
