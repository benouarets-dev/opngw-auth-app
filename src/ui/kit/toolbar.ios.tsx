import {
  Button as SwiftButton,
  GlassEffectContainer,
  HStack,
  Host,
} from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  buttonBorderShape,
  buttonStyle,
  controlSize,
  disabled as disabledModifier,
  foregroundStyle,
  frame,
  glassEffect,
  labelStyle,
  padding,
  tint,
} from "@expo/ui/swift-ui/modifiers"

import type { ToolbarProps } from "./toolbar.types"
import { system } from "./internal/apple"

/**
 * A floating Liquid Glass toolbar: icon buttons on one interactive glass
 * capsule, with the primary action as a separate prominent glass circle that
 * blends with it inside a `GlassEffectContainer`.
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
      <GlassEffectContainer spacing={12} modifiers={[a11yLabel(accessibilityLabel)]}>
        <HStack spacing={12}>
          <HStack
            spacing={2}
            modifiers={[
              padding({ horizontal: 6, vertical: 4 }),
              glassEffect({
                glass: {
                  variant: "regular",
                  interactive: true,
                  ...(emphasis === "vibrant" ? { tint: system.blue } : {}),
                },
                shape: "capsule",
              }),
            ]}
          >
            {items.map((item) => (
              <SwiftButton
                key={item.key}
                label={item.label}
                systemImage={item.icon.sf}
                onPress={item.onPress}
                modifiers={[
                  labelStyle("iconOnly"),
                  buttonStyle("borderless"),
                  frame({ width: 44, height: 44 }),
                  item.selected
                    ? foregroundStyle(emphasis === "vibrant" ? system.white : system.blue)
                    : foregroundStyle(emphasis === "vibrant" ? system.white : system.label),
                  disabledModifier(!!item.disabled),
                  a11yLabel(item.label),
                ]}
              />
            ))}
          </HStack>
          {primaryAction ? (
            <SwiftButton
              label={primaryAction.label}
              systemImage={primaryAction.icon.sf}
              onPress={primaryAction.onPress}
              modifiers={[
                labelStyle("iconOnly"),
                buttonStyle("glassProminent"),
                buttonBorderShape("circle"),
                controlSize("extraLarge"),
                tint(system.blue),
                a11yLabel(primaryAction.label),
              ]}
            />
          ) : null}
        </HStack>
      </GlassEffectContainer>
    </Host>
  )
}
