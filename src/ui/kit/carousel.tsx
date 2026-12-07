import { Pressable, ScrollView, Text, View } from "react-native"

import type { CarouselProps } from "./carousel.types"
import { SymbolIcon } from "./internal/symbol"
import { radius, toneColor, useTheme } from "./theme"

/** Cards in a horizontal ScrollView that snaps card by card. */
export function Carousel({ items, itemWidth = 240, accessibilityLabel }: CarouselProps) {
  const { colors } = useTheme()
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={itemWidth + 12}
      decelerationRate="fast"
      accessibilityLabel={accessibilityLabel}
      contentContainerStyle={{ gap: 12, paddingVertical: 4 }}
    >
      {items.map((item) => {
        const color = item.tone && item.tone !== "neutral" ? toneColor(colors, item.tone) : colors.foreground
        return (
          <Pressable
            key={item.key}
            onPress={item.onPress}
            disabled={!item.onPress}
            style={{ width: itemWidth, height: 128, padding: 14, gap: 4, borderRadius: radius["3xl"], borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card }}
          >
            {item.icon ? <SymbolIcon icon={item.icon} size={22} color={color} /> : null}
            <View style={{ flex: 1 }} />
            {item.value ? <Text style={{ fontSize: 22, fontWeight: "700", color }}>{item.value}</Text> : null}
            <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>{item.title}</Text>
            {item.subtitle ? <Text numberOfLines={1} style={{ fontSize: 13, color: colors.mutedForeground }}>{item.subtitle}</Text> : null}
          </Pressable>
        )
      })}
    </ScrollView>
  )
}
