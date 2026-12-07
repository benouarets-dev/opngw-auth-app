import { Pressable, Share, Text } from "react-native"

import { SymbolIcon } from "./internal/symbol"
import type { ShareButtonProps } from "./share-button.types"
import { radius, useTheme } from "./theme"

/** A button that opens the platform's share dialog. */
export function ShareButton({ item, label, icon, subject }: ShareButtonProps) {
  const { colors } = useTheme()
  return (
    <Pressable
      onPress={() => void Share.share({ message: item, title: subject })}
      accessibilityRole="button"
      accessibilityLabel={label ?? "Share"}
      style={{
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 6,
        height: 38,
        paddingHorizontal: label ? 14 : 10,
        borderRadius: radius.full,
        backgroundColor: colors.secondary,
      }}
    >
      <SymbolIcon icon={icon ?? { sf: "square.and.arrow.up", md: "share" }} size={18} color={colors.foreground} />
      {label ? <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>{label}</Text> : null}
    </Pressable>
  )
}
