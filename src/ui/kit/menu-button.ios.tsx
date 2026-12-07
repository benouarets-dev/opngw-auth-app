import { Button, Menu } from "@expo/ui/swift-ui"
import { accessibilityLabel as a11yLabel, buttonStyle } from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot } from "./internal/apple"
import type { MenuButtonProps } from "./menu-button.types"

/** A SwiftUI `Menu` in the glass button style; with `onPrimaryAction` a tap runs it. */
export function MenuButton({ label, icon, items, onPrimaryAction, accessibilityLabel }: MenuButtonProps) {
  const ordered = [...items.filter((i) => !i.destructive), ...items.filter((i) => i.destructive)]
  return (
    <SwiftUIRoot hug>
      <Menu
        label={label}
        systemImage={icon?.sf}
        onPrimaryAction={onPrimaryAction}
        modifiers={[buttonStyle("glass"), a11yLabel(accessibilityLabel ?? label)]}
      >
        {ordered.map((item) => (
          <Button
            key={item.label}
            label={item.label}
            systemImage={item.icon?.sf}
            role={item.destructive ? "destructive" : "default"}
            onPress={item.onPress}
          />
        ))}
      </Menu>
    </SwiftUIRoot>
  )
}
