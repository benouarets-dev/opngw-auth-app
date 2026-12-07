import { Button as SwiftButton, Host } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  buttonBorderShape,
  buttonStyle,
  controlSize,
  labelStyle,
  tint,
} from "@expo/ui/swift-ui/modifiers"

import type { FABProps } from "./fab.types"
import { system } from "./internal/apple"

const CONTROL_SIZE = {
  small: "regular",
  regular: "large",
  large: "extraLarge",
} as const

/**
 * A prominent Liquid Glass action button, circular or (with a label) capsule
 * shaped. iOS has no FAB; this is its closest native equivalent.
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
  const extended = !!label && expanded
  const a11y = accessibilityLabel ?? label ?? "Create"
  return (
    <Host matchContents>
      <SwiftButton
        label={label ?? a11y}
        systemImage={icon.sf}
        onPress={onPress}
        testID={testID}
        modifiers={[
          labelStyle(extended ? "titleAndIcon" : "iconOnly"),
          buttonStyle("glassProminent"),
          buttonBorderShape(extended ? "capsule" : "circle"),
          controlSize(CONTROL_SIZE[size]),
          tint(system.blue),
          a11yLabel(a11y),
        ]}
      />
    </Host>
  )
}
