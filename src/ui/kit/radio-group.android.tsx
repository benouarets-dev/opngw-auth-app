import { Column, ListItem, RadioButton, Text } from "@expo/ui/jetpack-compose"
import { alpha, clickable, fillMaxWidth, semantics } from "@expo/ui/jetpack-compose/modifiers"

import { ComposeRoot } from "./internal/compose"
import type { RadioGroupProps } from "./radio-group.types"
import { useTheme } from "./theme"

/** Material 3 list items with a leading `RadioButton`; the whole row selects. */
export function RadioGroup<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
  disabled,
}: RadioGroupProps<T>) {
  const { colors } = useTheme()
  return (
    <ComposeRoot>
      <Column
        modifiers={[
          fillMaxWidth(),
          ...(accessibilityLabel ? [semantics({ contentDescription: accessibilityLabel })] : []),
        ]}
      >
        {options.map((option) => (
          <ListItem
            key={option.value}
            colors={{ containerColor: "transparent" }}
            modifiers={disabled ? [alpha(0.38)] : [clickable(() => onChange(option.value))]}
          >
            <ListItem.HeadlineContent>
              <Text color={colors.foreground}>{option.label}</Text>
            </ListItem.HeadlineContent>
            {option.description ? (
              <ListItem.SupportingContent>
                <Text color={colors.mutedForeground}>{option.description}</Text>
              </ListItem.SupportingContent>
            ) : null}
            <ListItem.LeadingContent>
              <RadioButton
                selected={option.value === value}
                enabled={!disabled}
                onClick={() => onChange(option.value)}
                colors={{ selectedColor: colors.primary }}
              />
            </ListItem.LeadingContent>
          </ListItem>
        ))}
      </Column>
    </ComposeRoot>
  )
}
