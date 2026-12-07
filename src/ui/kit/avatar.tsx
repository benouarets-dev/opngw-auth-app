import { Text, View } from "react-native"

import { initials, nameTone } from "./avatar.shared"
import type { AvatarProps } from "./avatar.types"
import { toneColor, useTheme } from "./theme"

/** Initials on a circle in a tone colour. */
export function Avatar({ name, size = 40, tone }: AvatarProps) {
  const { colors } = useTheme()
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={name}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: toneColor(colors, tone ?? nameTone(name)),
      }}
    >
      <Text style={{ fontSize: size * 0.4, fontWeight: "600", color: "#ffffff" }}>{initials(name)}</Text>
    </View>
  )
}
