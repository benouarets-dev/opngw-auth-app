import { useState } from "react"
import { Pressable, Text, View } from "react-native"

import type { InfoButtonProps } from "./info-button.types"
import { SymbolIcon } from "./internal/symbol"
import { radius, useTheme } from "./theme"

/** An info icon that shows the explanation in a small card below it. */
export function InfoButton({ text, title, accessibilityLabel = "More information" }: InfoButtonProps) {
  const { colors } = useTheme()
  const [open, setOpen] = useState(false)
  return (
    <View style={{ alignSelf: "flex-start" }}>
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityLabel={accessibilityLabel} hitSlop={8}>
        <SymbolIcon icon={{ sf: "info.circle", md: "info" }} size={18} color={colors.mutedForeground} />
      </Pressable>
      {open ? (
        <View style={{ marginTop: 6, maxWidth: 280, gap: 4, padding: 12, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card }}>
          {title ? <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>{title}</Text> : null}
          <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{text}</Text>
        </View>
      ) : null}
    </View>
  )
}
