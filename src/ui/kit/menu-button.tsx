import { useState } from "react"
import { Pressable, Text, View } from "react-native"

import { SymbolIcon } from "./internal/symbol"
import type { MenuButtonProps } from "./menu-button.types"
import { radius, useTheme } from "./theme"

/** A button that opens its actions below it (long press with a primary action). */
export function MenuButton({ label, icon, items, onPrimaryAction, accessibilityLabel }: MenuButtonProps) {
  const { colors } = useTheme()
  const [open, setOpen] = useState(false)
  const ordered = [...items.filter((i) => !i.destructive), ...items.filter((i) => i.destructive)]
  return (
    <View style={{ alignSelf: "flex-start" }}>
      <Pressable
        onPress={onPrimaryAction ?? (() => setOpen(!open))}
        onLongPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        style={{ flexDirection: "row", alignItems: "center", gap: 6, height: 38, paddingHorizontal: 14, borderRadius: radius.full, borderWidth: 1, borderColor: colors.border }}
      >
        {icon ? <SymbolIcon icon={icon} size={16} color={colors.foreground} /> : null}
        <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>{label} ▾</Text>
      </Pressable>
      {open ? (
        <View style={{ marginTop: 6, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, paddingVertical: 4 }}>
          {ordered.map((item) => (
            <Pressable
              key={item.label}
              onPress={() => {
                setOpen(false)
                item.onPress()
              }}
              accessibilityRole="menuitem"
              style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 8 }}
            >
              {item.icon ? <SymbolIcon icon={item.icon} size={16} color={item.destructive ? colors.destructive : colors.foreground} /> : null}
              <Text style={{ fontSize: 15, color: item.destructive ? colors.destructive : colors.foreground }}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  )
}
