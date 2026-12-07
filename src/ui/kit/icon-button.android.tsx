import {
  FilledIconButton,
  FilledTonalIconButton,
  Host,
  IconButton as StandardIconButton,
  OutlinedIconButton,
} from "@expo/ui/jetpack-compose"
import { semantics, testID as testTag } from "@expo/ui/jetpack-compose/modifiers"

import type { IconButtonProps } from "./icon-button.types"
import { ComposeSymbol } from "./internal/compose"
import { useTheme } from "./theme"

const COMPONENT = {
  standard: StandardIconButton,
  filled: FilledIconButton,
  tonal: FilledTonalIconButton,
  outlined: OutlinedIconButton,
}

/** A Material 3 icon button (Jetpack Compose); `selected` shows it filled. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = "standard",
  selected,
  disabled,
  testID,
}: IconButtonProps) {
  const { colors } = useTheme()
  const Component = selected ? FilledIconButton : COMPONENT[variant]
  const filled = selected || variant === "filled"
  const content = filled ? colors.primaryForeground : colors.foreground
  return (
    <Host matchContents>
      <Component
        onClick={onPress}
        enabled={!disabled}
        colors={
          filled
            ? { containerColor: colors.primary, contentColor: content }
            : variant === "tonal"
              ? { containerColor: colors.secondary, contentColor: content }
              : undefined
        }
        modifiers={[
          semantics({ contentDescription: accessibilityLabel }),
          ...(testID ? [testTag(testID)] : []),
        ]}
      >
        <ComposeSymbol icon={icon} size={24} color={content} />
      </Component>
    </Host>
  )
}
