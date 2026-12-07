import { Text, View } from "react-native"

import { SymbolIcon } from "./internal/symbol"
import type { StatusHeroProps } from "./status-hero.types"
import { radius, toneColor, toneContainer, useTheme } from "./theme"

/** The overall state: a large symbol in the tone, a headline and a summary. */
export function StatusHero({ title, subtitle, icon, tone = "neutral" }: StatusHeroProps) {
  const { colors } = useTheme()
  return (
    <View accessible style={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 14 }}>
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: radius["2xl"],
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: toneContainer(colors, tone),
        }}
      >
        <SymbolIcon icon={icon} size={28} color={toneColor(colors, tone)} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: 19, fontWeight: "600", color: colors.foreground }}>{title}</Text>
        {subtitle ? <Text style={{ fontSize: 14, color: colors.mutedForeground }}>{subtitle}</Text> : null}
      </View>
    </View>
  )
}
