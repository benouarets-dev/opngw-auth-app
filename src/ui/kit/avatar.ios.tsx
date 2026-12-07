import { Text } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  background,
  font,
  foregroundStyle,
  frame,
  shapes,
} from "@expo/ui/swift-ui/modifiers"

import { initials, nameTone } from "./avatar.shared"
import type { AvatarProps } from "./avatar.types"
import { SwiftUIRoot, system, toneSystemColor } from "./internal/apple"

/** Initials on a circle in a system colour, like a contact without a photo. */
export function Avatar({ name, size = 40, tone }: AvatarProps) {
  return (
    <SwiftUIRoot hug>
      <Text
        modifiers={[
          font({ size: size * 0.4, weight: "semibold", design: "rounded" }),
          foregroundStyle(system.white),
          frame({ width: size, height: size }),
          background(toneSystemColor(tone ?? nameTone(name)), shapes.circle()),
          a11yLabel(name),
        ]}
      >
        {initials(name)}
      </Text>
    </SwiftUIRoot>
  )
}
