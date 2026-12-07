import { Pressable, Text, View } from "react-native"

import { SymbolIcon } from "./internal/symbol"
import type { SegmentedControlProps } from "./segmented-control.types"
import { useTheme } from "./theme"

/** A segmented control built from React Native views. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel = "Options",
  disabled,
}: SegmentedControlProps<T>) {
  const { colors, radius } = useTheme()
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: "row",
        padding: 3,
        borderRadius: radius.lg,
        backgroundColor: colors.muted,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            disabled={disabled}
            accessibilityRole="tab"
            accessibilityState={{ selected, disabled: !!disabled }}
            style={{
              flex: 1,
              alignItems: "center",
              paddingVertical: 6,
              borderRadius: radius.md,
              backgroundColor: selected ? colors.background : "transparent",
            }}
          >
            {option.icon ? (
              <SymbolIcon
                icon={option.icon}
                size={16}
                color={selected ? colors.foreground : colors.mutedForeground}
              />
            ) : (
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "500",
                  color: selected ? colors.foreground : colors.mutedForeground,
                }}
              >
                {option.label}
              </Text>
            )}
          </Pressable>
        )
      })}
    </View>
  )
}
