import {
  Host,
  SegmentedButton,
  SingleChoiceSegmentedButtonRow,
  Text,
} from "@expo/ui/jetpack-compose"
import { fillMaxWidth, semantics } from "@expo/ui/jetpack-compose/modifiers"

import { ComposeSymbol } from "./internal/compose"
import type { SegmentedControlProps } from "./segmented-control.types"
import { useTheme } from "./theme"

/** A Material 3 single-choice segmented button row (Jetpack Compose). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel = "Options",
  disabled,
}: SegmentedControlProps<T>) {
  const { colors } = useTheme()
  return (
    <Host matchContents={{ vertical: true }}>
      <SingleChoiceSegmentedButtonRow
        modifiers={[fillMaxWidth(), semantics({ contentDescription: accessibilityLabel })]}
      >
        {options.map((option) => (
          <SegmentedButton
            key={option.value}
            selected={option.value === value}
            onClick={() => onChange(option.value)}
            enabled={!disabled}
            colors={{
              activeContainerColor: colors.primary,
              activeContentColor: colors.primaryForeground,
              activeBorderColor: colors.primary,
              inactiveBorderColor: colors.ring,
              inactiveContentColor: colors.foreground,
            }}
          >
            <SegmentedButton.Label>
              {option.icon ? (
                <ComposeSymbol icon={option.icon} size={20} color={option.value === value ? colors.primaryForeground : colors.foreground} />
              ) : (
                <Text>{option.label}</Text>
              )}
            </SegmentedButton.Label>
          </SegmentedButton>
        ))}
      </SingleChoiceSegmentedButtonRow>
    </Host>
  )
}
