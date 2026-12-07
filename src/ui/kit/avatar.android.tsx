import { Box, Text } from "@expo/ui/jetpack-compose"
import { background, clip, semantics, Shapes, size as sizeModifier } from "@expo/ui/jetpack-compose/modifiers"

import { initials, nameTone } from "./avatar.shared"
import type { AvatarProps } from "./avatar.types"
import { ComposeRoot } from "./internal/compose"
import { toneColor, useTheme } from "./theme"

/** Initials on a Material circle in a tone colour. */
export function Avatar({ name, size = 40, tone }: AvatarProps) {
  const { colors } = useTheme()
  return (
    <ComposeRoot hug>
      <Box
        contentAlignment="center"
        modifiers={[
          sizeModifier(size, size),
          clip(Shapes.Circle),
          background(toneColor(colors, tone ?? nameTone(name))),
          semantics({ contentDescription: name }),
        ]}
      >
        <Text style={{ fontSize: size * 0.4, fontWeight: "600" }} color="#ffffff">
          {initials(name)}
        </Text>
      </Box>
    </ComposeRoot>
  )
}
