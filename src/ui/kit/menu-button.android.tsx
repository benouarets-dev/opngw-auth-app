import { DropdownMenu, DropdownMenuItem, OutlinedButton, Row, Text } from "@expo/ui/jetpack-compose"
import { combinedClickable, semantics } from "@expo/ui/jetpack-compose/modifiers"
import { useState } from "react"

import { ComposeRoot, ComposeSymbol } from "./internal/compose"
import type { MenuButtonProps } from "./menu-button.types"
import { useTheme } from "./theme"

/** An outlined Material button that opens a `DropdownMenu` (long press with a primary action). */
export function MenuButton({ label, icon, items, onPrimaryAction, accessibilityLabel }: MenuButtonProps) {
  const { colors } = useTheme()
  const [open, setOpen] = useState(false)
  const ordered = [...items.filter((i) => !i.destructive), ...items.filter((i) => i.destructive)]
  return (
    <ComposeRoot hug>
      <DropdownMenu expanded={open} onDismissRequest={() => setOpen(false)}>
        <DropdownMenu.Trigger>
          <OutlinedButton
            onClick={onPrimaryAction ?? (() => setOpen(true))}
            modifiers={[
              ...(onPrimaryAction ? [combinedClickable({ onClick: onPrimaryAction, onLongClick: () => setOpen(true) })] : []),
              semantics({ contentDescription: accessibilityLabel ?? label }),
            ]}
          >
            <Row horizontalArrangement={{ spacedBy: 6 }} verticalAlignment="center">
              {icon ? <ComposeSymbol icon={icon} size={18} color={colors.foreground} /> : null}
              <Text style={{ typography: "labelLarge" }} color={colors.foreground}>
                {label}
              </Text>
              <ComposeSymbol icon={{ sf: "chevron.down", md: "arrow_drop_down" }} size={18} color={colors.foreground} />
            </Row>
          </OutlinedButton>
        </DropdownMenu.Trigger>
        <DropdownMenu.Items>
          {ordered.map((item) => {
            const color = item.destructive ? colors.destructive : colors.foreground
            return (
              <DropdownMenuItem
                key={item.label}
                onClick={() => {
                  setOpen(false)
                  item.onPress()
                }}
                elementColors={{ textColor: color, leadingIconColor: color }}
              >
                <DropdownMenuItem.Text>
                  <Text color={color}>{item.label}</Text>
                </DropdownMenuItem.Text>
                {item.icon ? (
                  <DropdownMenuItem.LeadingIcon>
                    <ComposeSymbol icon={item.icon} size={20} color={color} />
                  </DropdownMenuItem.LeadingIcon>
                ) : null}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenu.Items>
      </DropdownMenu>
    </ComposeRoot>
  )
}
