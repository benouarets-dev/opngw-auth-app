import { Pressable, Text, View } from "react-native"

import type { RadioGroupProps } from "./radio-group.types"
import { useTheme } from "./theme"

/** Rows with a radio circle; the whole row selects. */
export function RadioGroup<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
  disabled,
}: RadioGroupProps<T>) {
  const { colors } = useTheme()
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
      {options.map((option) => {
        const on = option.value === value
        return (
          <Pressable
            key={option.value}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on, disabled: !!disabled }}
            style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 10, opacity: disabled ? 0.4 : 1 }}
          >
            <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: on ? colors.primary : colors.mutedForeground, alignItems: "center", justifyContent: "center" }}>
              {on ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary }} /> : null}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, color: colors.foreground }}>{option.label}</Text>
              {option.description ? (
                <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{option.description}</Text>
              ) : null}
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}
