import { Pressable, Text } from "react-native"

import type { FABProps } from "./fab.types"
import { SymbolIcon } from "./internal/symbol"
import { useTheme } from "./theme"

const SIZE = { small: 40, regular: 56, large: 96 }

/** A floating action button built from React Native views. */
export function FAB({
  icon,
  label,
  expanded = true,
  size = "regular",
  onPress,
  accessibilityLabel,
  testID,
}: FABProps) {
  const { colors } = useTheme()
  const extended = !!label && expanded
  const side = SIZE[size]
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label ?? "Create"}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        justifyContent: "center",
        gap: 10,
        height: extended ? 56 : side,
        minWidth: extended ? 80 : side,
        paddingHorizontal: extended ? 20 : 0,
        borderRadius: size === "large" ? 28 : 16,
        backgroundColor: colors.primary,
        opacity: pressed ? 0.85 : 1,
        shadowColor: "#000",
        shadowOpacity: 0.18,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
        elevation: 3,
      })}
    >
      <SymbolIcon
        icon={icon}
        size={size === "large" ? 36 : 24}
        color={colors.primaryForeground}
      />
      {extended ? (
        <Text style={{ color: colors.primaryForeground, fontSize: 15, fontWeight: "600" }}>
          {label}
        </Text>
      ) : null}
    </Pressable>
  )
}
