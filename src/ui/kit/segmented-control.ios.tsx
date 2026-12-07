import { Image, Picker, Text } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  disabled as disabledModifier,
  pickerStyle,
  tag,
} from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot } from "./internal/apple"
import type { SegmentedControlProps } from "./segmented-control.types"

/** A SwiftUI segmented picker (Liquid Glass on iOS 26). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel = "Options",
  disabled,
}: SegmentedControlProps<T>) {
  return (
    <SwiftUIRoot>
      <Picker<string>
        label={accessibilityLabel}
        selection={value}
        onSelectionChange={(selection) => onChange(selection as T)}
        modifiers={[
          pickerStyle("segmented"),
          disabledModifier(!!disabled),
          a11yLabel(accessibilityLabel),
        ]}
      >
        {options.map((option) =>
          option.icon ? (
            <Image
              key={option.value}
              systemName={option.icon.sf}
              modifiers={[tag(option.value), a11yLabel(option.label)]}
            />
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
