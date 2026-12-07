import { Pressable, Text, View } from "react-native"

import type { ChipGroupProps } from "./chip-group.types"
import { radius, useTheme } from "./theme"

/** Pill toggles in a wrapping row. */
export function ChipGroup({ chips, selected, onChange, multiple, accessibilityLabel }: ChipGroupProps) {
  const { colors } = useTheme()
  const toggle = (key: string) => {
    const on = selected.includes(key)
    if (multiple) onChange(on ? selected.filter((k) => k !== key) : [...selected, key])
    else onChange(on ? [] : [key])
  }
  return (
    <View accessibilityLabel={accessibilityLabel} style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {chips.map((chip) => {
        const on = selected.includes(chip.key)
        return (
          <Pressable
            key={chip.key}
            onPress={() => toggle(chip.key)}
            accessibilityRole={multiple ? "checkbox" : "radio"}
            accessibilityState={{ checked: on }}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: radius.full,
              borderWidth: 1,
              borderColor: on ? colors.primary : colors.border,
              backgroundColor: on ? colors.primary : "transparent",
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: "500", color: on ? colors.primaryForeground : colors.foreground }}>
              {on ? `✓ ${chip.label}` : chip.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
