import {
  FilledIconButton,
  Host,
  HorizontalFloatingToolbar,
  IconButton,
} from "@expo/ui/jetpack-compose"
import { semantics } from "@expo/ui/jetpack-compose/modifiers"

import { ComposeSymbol } from "./internal/compose"
import type { ToolbarProps } from "./toolbar.types"

/**
 * The Material 3 Expressive horizontal floating toolbar (Jetpack Compose),
 * with the primary action in its FAB slot.
 */
export function Toolbar({
  items,
  primaryAction,
  emphasis = "standard",
  accessibilityLabel = "Toolbar",
  style,
}: ToolbarProps) {
  return (
    <Host matchContents style={style}>
      <HorizontalFloatingToolbar
        variant={emphasis}
        modifiers={[semantics({ contentDescription: accessibilityLabel })]}
      >
        {items.map((item) => {
          const Component = item.selected ? FilledIconButton : IconButton
          return (
            <Component
              key={item.key}
              onClick={item.onPress}
              enabled={!item.disabled}
              modifiers={[semantics({ contentDescription: item.label })]}
            >
              <ComposeSymbol icon={item.icon} size={24} />
            </Component>
          )
        })}
        {primaryAction ? (
          <HorizontalFloatingToolbar.FloatingActionButton onPress={primaryAction.onPress}>
            <ComposeSymbol icon={primaryAction.icon} size={24} />
          </HorizontalFloatingToolbar.FloatingActionButton>
        ) : null}
      </HorizontalFloatingToolbar>
    </Host>
  )
}
