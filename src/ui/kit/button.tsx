import { Pressable, Text } from "react-native"

import type { ButtonProps } from "./button.types"
import { SymbolIcon } from "./internal/symbol"
import { useTheme } from "./theme"

/** A pill button built from React Native views (web and other platforms). */
export function Button({
  label = "Continue",
  variant = "filled",
  icon,
  onPress,
  disabled,
  size = "large",
  fullWidth,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const { colors, radius } = useTheme()
  const palette = {
    filled: { bg: colors.primary, fg: colors.primaryForeground, border: colors.primary },
    tonal: { bg: colors.secondary, fg: colors.secondaryForeground, border: colors.secondary },
    outlined: { bg: "transparent", fg: colors.foreground, border: colors.border },
    text: { bg: "transparent", fg: colors.foreground, border: "transparent" },
    destructive: { bg: colors.destructive, fg: "#ffffff", border: colors.destructive },
  }[variant]
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        alignSelf: fullWidth ? "stretch" : "flex-start",
        justifyContent: "center",
        gap: 8,
        height: { small: 32, regular: 38, large: 44 }[size],
        paddingHorizontal: { small: 12, regular: 16, large: 20 }[size],
        borderRadius: radius.full,
        borderWidth: 1,
        borderColor: palette.border,
        backgroundColor: palette.bg,
        opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
      })}
    >
      {icon ? <SymbolIcon icon={icon} size={18} color={palette.fg} /> : null}
      <Text style={{ color: palette.fg, fontSize: size === "small" ? 13 : 15, fontWeight: "600" }}>
        {label}
      </Text>
    </Pressable>
  )
}
