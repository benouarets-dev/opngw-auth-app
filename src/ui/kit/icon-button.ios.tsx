import { Button as SwiftButton, Host } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  buttonBorderShape,
  buttonStyle,
  controlSize,
  disabled as disabledModifier,
  labelStyle,
  foregroundStyle,
  tint,
} from "@expo/ui/swift-ui/modifiers"

import type { IconButtonProps } from "./icon-button.types"
import { system } from "./internal/apple"

/** A circular Liquid Glass icon button (SF Symbol). */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = "standard",
  selected,
  disabled,
  testID,
}: IconButtonProps) {
  const prominent = variant === "filled" || selected
  return (
    <Host matchContents>
      <SwiftButton
        label={accessibilityLabel}
        systemImage={icon.sf}
        onPress={onPress}
        testID={testID}
        modifiers={[
          labelStyle("iconOnly"),
          buttonStyle(
            prominent ? "glassProminent" : variant === "outlined" ? "bordered" : "glass"
          ),
          buttonBorderShape("circle"),
          controlSize("large"),
          prominent ? tint(system.blue) : foregroundStyle(system.label),
          disabledModifier(!!disabled),
          a11yLabel(accessibilityLabel),
        ]}
      />
    </Host>
  )
}
