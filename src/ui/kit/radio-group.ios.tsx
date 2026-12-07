import { Picker, Text, VStack } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  disabled as disabledModifier,
  font,
  foregroundStyle,
  labelsHidden,
  pickerStyle,
  tag,
} from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot, system } from "./internal/apple"
import type { RadioGroupProps } from "./radio-group.types"

/**
 * A SwiftUI `Picker` in the inline style: every option is a list row and the chosen one has the
 * system checkmark (like Settings' choices). Put it in a `ListSection`.
 */
export function RadioGroup<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
  disabled,
}: RadioGroupProps<T>) {
  return (
    <SwiftUIRoot>
      <Picker<string>
        label={accessibilityLabel ?? "Options"}
        selection={value}
        onSelectionChange={(v) => onChange(v as T)}
        modifiers={[
          pickerStyle("inline"),
          labelsHidden(),
          ...(accessibilityLabel ? [a11yLabel(accessibilityLabel)] : []),
          ...(disabled ? [disabledModifier(true)] : []),
        ]}
      >
        {options.map((option) =>
          option.description ? (
            <VStack key={option.value} alignment="leading" spacing={2} modifiers={[tag(option.value)]}>
              <Text>{option.label}</Text>
              <Text modifiers={[font({ textStyle: "footnote" }), foregroundStyle(system.secondaryLabel)]}>
                {option.description}
              </Text>
            </VStack>
          ) : (
            <Text key={option.value} modifiers={[tag(option.value)]}>
              {option.label}
            </Text>
          )
        )}
      </Picker>
    </SwiftUIRoot>
  )
}
