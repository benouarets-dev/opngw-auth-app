import { FilterChip, FlowRow, Text } from "@expo/ui/jetpack-compose"
import { semantics } from "@expo/ui/jetpack-compose/modifiers"

import type { ChipGroupProps } from "./chip-group.types"
import { ComposeRoot, ComposeSymbol } from "./internal/compose"
import { useTheme } from "./theme"

/** Material 3 `FilterChip`s in a `FlowRow`: selected ones filled with a check. */
export function ChipGroup({ chips, selected, onChange, multiple, accessibilityLabel }: ChipGroupProps) {
  const { colors } = useTheme()
  const toggle = (key: string) => {
    const on = selected.includes(key)
    if (multiple) onChange(on ? selected.filter((k) => k !== key) : [...selected, key])
    else onChange(on ? [] : [key])
  }
  return (
    <ComposeRoot>
      <FlowRow
        horizontalArrangement={{ spacedBy: 8 }}
        modifiers={accessibilityLabel ? [semantics({ contentDescription: accessibilityLabel })] : []}
      >
        {chips.map((chip) => {
          const on = selected.includes(chip.key)
          return (
            <FilterChip key={chip.key} selected={on} onClick={() => toggle(chip.key)}>
              <FilterChip.Label>
                <Text>{chip.label}</Text>
              </FilterChip.Label>
              {on || chip.icon ? (
                <FilterChip.LeadingIcon>
                  <ComposeSymbol
                    icon={on ? { sf: "checkmark", md: "check" } : chip.icon!}
                    size={18}
                    color={colors.foreground}
                  />
                </FilterChip.LeadingIcon>
              ) : null}
            </FilterChip>
          )
        })}
      </FlowRow>
    </ComposeRoot>
  )
}
