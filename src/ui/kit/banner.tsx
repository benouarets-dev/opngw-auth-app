import { Pressable, Text, View } from "react-native"

import { BANNER_ICON } from "./banner.shared"
import type { BannerProps } from "./banner.types"
import { SymbolIcon } from "./internal/symbol"
import { radius, toneColor, toneContainer, useTheme } from "./theme"

/** An inline notice in the tone's container colour. */
export function Banner({ title, message, tone = "info", icon, actionLabel, onAction, onDismiss }: BannerProps) {
  const { colors } = useTheme()
  const color = toneColor(colors, tone)
  return (
    <View
      accessibilityRole="alert"
      style={{
        flexDirection: "row",
        gap: 12,
        padding: 14,
        borderRadius: radius.xl,
        backgroundColor: toneContainer(colors, tone),
      }}
    >
      <SymbolIcon icon={icon ?? BANNER_ICON[tone]} size={22} color={color} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>{title}</Text>
        {message ? <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{message}</Text> : null}
        {actionLabel && onAction ? (
          <Pressable onPress={onAction} accessibilityRole="button">
            <Text style={{ fontSize: 13, fontWeight: "600", color }}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
      {onDismiss ? (
        <Pressable onPress={onDismiss} accessibilityRole="button" accessibilityLabel="Dismiss">
          <SymbolIcon icon={{ sf: "xmark", md: "close" }} size={18} color={colors.mutedForeground} />
        </Pressable>
      ) : null}
    </View>
  )
}
