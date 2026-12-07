import { Pressable } from "react-native"

import type { IconButtonProps } from "./icon-button.types"
import { SymbolIcon } from "./internal/symbol"
import { useTheme } from "./theme"

/** A circular icon button built from React Native views. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = "standard",
  selected,
  disabled,
  testID,
}: IconButtonProps) {
  const { colors } = useTheme()
  const filled = selected || variant === "filled"
  const bg = filled
    ? colors.primary
    : variant === "tonal"
      ? colors.secondary
      : "transparent"
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled, selected: !!selected }}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: bg,
        borderWidth: variant === "outlined" ? 1 : 0,
        borderColor: colors.border,
        opacity: disabled ? 0.5 : pressed ? 0.7 : 1,
      })}
    >
      <SymbolIcon
        icon={icon}
        size={22}
        color={filled ? colors.primaryForeground : colors.foreground}
      />
    </Pressable>
  )
}
