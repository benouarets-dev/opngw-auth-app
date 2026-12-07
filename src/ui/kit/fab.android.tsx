import {
  ExtendedFloatingActionButton,
  FloatingActionButton,
  Host,
  LargeFloatingActionButton,
  SmallFloatingActionButton,
  Text,
} from "@expo/ui/jetpack-compose"
import { semantics, testID as testTag } from "@expo/ui/jetpack-compose/modifiers"

import type { FABProps } from "./fab.types"
import { ComposeSymbol } from "./internal/compose"

const SIZED = {
  small: SmallFloatingActionButton,
  regular: FloatingActionButton,
  large: LargeFloatingActionButton,
}

/**
 * A Material 3 Expressive FAB (Jetpack Compose) in the small, regular and
 * large sizes, or an extended FAB when it has a label.
 */
export function FAB({
  icon,
  label,
  expanded = true,
  size = "regular",
  onPress,
  accessibilityLabel,
  testID,
}: FABProps) {
  const modifiers = [
    semantics({ contentDescription: accessibilityLabel ?? label ?? "Create" }),
    ...(testID ? [testTag(testID)] : []),
  ]
  const iconSize = size === "large" ? 36 : 24
  if (label) {
    return (
      <Host matchContents>
        <ExtendedFloatingActionButton
          expanded={expanded}
          onClick={onPress}
          modifiers={modifiers}
        >
          <ExtendedFloatingActionButton.Icon>
            <ComposeSymbol icon={icon} size={24} />
          </ExtendedFloatingActionButton.Icon>
          <ExtendedFloatingActionButton.Text>
            <Text>{label}</Text>
          </ExtendedFloatingActionButton.Text>
        </ExtendedFloatingActionButton>
      </Host>
    )
  }
  const Component = SIZED[size]
  return (
    <Host matchContents>
      <Component onClick={onPress} modifiers={modifiers}>
        <Component.Icon>
          <ComposeSymbol icon={icon} size={iconSize} />
        </Component.Icon>
      </Component>
    </Host>
  )
}
