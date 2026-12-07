import { Button, HStack, ScrollView } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  buttonBorderShape,
  buttonStyle,
  controlSize,
} from "@expo/ui/swift-ui/modifiers"

import type { ChipGroupProps } from "./chip-group.types"
import { SwiftUIRoot } from "./internal/apple"

/**
 * A horizontally scrolling row of capsule buttons: selected ones in the prominent (accent) style,
 * the others bordered, like the filter tokens of Mail and Photos.
 */
export function ChipGroup({ chips, selected, onChange, multiple, accessibilityLabel }: ChipGroupProps) {
  const toggle = (key: string) => {
    const on = selected.includes(key)
    if (multiple) onChange(on ? selected.filter((k) => k !== key) : [...selected, key])
    else onChange(on ? [] : [key])
  }
  return (
    <SwiftUIRoot>
      <ScrollView axes="horizontal" showsIndicators={false}>
        <HStack spacing={8} modifiers={accessibilityLabel ? [a11yLabel(accessibilityLabel)] : []}>
          {chips.map((chip) => (
            <Button
              key={chip.key}
              label={chip.label}
              systemImage={chip.icon?.sf}
              onPress={() => toggle(chip.key)}
              modifiers={[
                buttonStyle(selected.includes(chip.key) ? "borderedProminent" : "bordered"),
                buttonBorderShape("capsule"),
                controlSize("small"),
              ]}
            />
          ))}
        </HStack>
      </ScrollView>
    </SwiftUIRoot>
  )
}
