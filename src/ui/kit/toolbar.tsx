import { Pressable, StyleSheet, View } from "react-native"

import { SymbolIcon } from "./internal/symbol"
import type { ToolbarProps } from "./toolbar.types"
import { useTheme } from "./theme"

/** A floating toolbar built from React Native views. */
export function Toolbar({
  items,
  primaryAction,
  emphasis = "standard",
  accessibilityLabel = "Toolbar",
  style,
}: ToolbarProps) {
  const { colors, radius } = useTheme()
  const vibrant = emphasis === "vibrant"
  return (
    <View
      accessibilityRole="toolbar"
      accessibilityLabel={accessibilityLabel}
      style={[{ flexDirection: "row", alignItems: "center", gap: 8 }, style]}
    >
      <View
        style={{
          flexDirection: "row",
          gap: 2,
          padding: 4,
          borderRadius: radius.full,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          backgroundColor: vibrant ? colors.primary : colors.card,
        }}
      >
        {items.map((item) => (
          <Pressable
            key={item.key}
            onPress={item.onPress}
            disabled={item.disabled}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: !!item.selected, disabled: !!item.disabled }}
            style={({ pressed }) => ({
              width: 40,
              height: 40,
              borderRadius: 20,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: item.selected ? colors.accent : "transparent",
              opacity: item.disabled ? 0.4 : pressed ? 0.7 : 1,
            })}
          >
            <SymbolIcon
              icon={item.icon}
              size={20}
              color={vibrant && !item.selected ? colors.primaryForeground : colors.foreground}
            />
          </Pressable>
        ))}
      </View>
      {primaryAction ? (
        <Pressable
          onPress={primaryAction.onPress}
          accessibilityRole="button"
          accessibilityLabel={primaryAction.label}
          style={({ pressed }) => ({
            width: 48,
            height: 48,
            borderRadius: 16,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.primary,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <SymbolIcon icon={primaryAction.icon} size={22} color={colors.primaryForeground} />
        </Pressable>
      ) : null}
    </View>
  )
}
