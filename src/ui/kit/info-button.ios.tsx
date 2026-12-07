import { Button, Popover, Text, VStack } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  buttonStyle,
  font,
  foregroundStyle,
  frame,
  padding,
} from "@expo/ui/swift-ui/modifiers"
import { useState } from "react"

import type { InfoButtonProps } from "./info-button.types"
import { SwiftUIRoot, system } from "./internal/apple"

/** An ⓘ button that shows the explanation in a SwiftUI popover (a sheet on iPhone). */
export function InfoButton({ text, title, accessibilityLabel = "More information" }: InfoButtonProps) {
  const [open, setOpen] = useState(false)
  return (
    <SwiftUIRoot hug>
      <Popover isPresented={open} onIsPresentedChange={setOpen} arrowEdge="top">
        <Popover.Trigger>
          <Button
            systemImage="info.circle"
            onPress={() => setOpen(true)}
            modifiers={[buttonStyle("borderless"), foregroundStyle(system.blue), a11yLabel(accessibilityLabel)]}
          />
        </Popover.Trigger>
        <Popover.Content>
          <VStack alignment="leading" spacing={6} modifiers={[padding({ all: 16 }), frame({ maxWidth: 280 })]}>
            {title ? <Text modifiers={[font({ textStyle: "headline" })]}>{title}</Text> : null}
            <Text modifiers={[font({ textStyle: "subheadline" }), foregroundStyle(system.secondaryLabel)]}>{text}</Text>
          </VStack>
        </Popover.Content>
      </Popover>
    </SwiftUIRoot>
  )
}
