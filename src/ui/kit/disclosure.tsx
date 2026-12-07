import { useState } from "react"
import { Pressable, Text, View } from "react-native"

import type { DisclosureProps } from "./disclosure.types"
import { SymbolIcon } from "./internal/symbol"
import { useTheme } from "./theme"

/** A header row that shows or hides its content. */
export function Disclosure({ title, children, defaultExpanded = false, onExpandedChange }: DisclosureProps) {
  const { colors } = useTheme()
  const [expanded, setExpanded] = useState(defaultExpanded)
  return (
    <View>
      <Pressable
        onPress={() => {
          setExpanded(!expanded)
          onExpandedChange?.(!expanded)
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12 }}
      >
        <Text style={{ fontSize: 15, color: colors.foreground }}>{title}</Text>
        <SymbolIcon
          icon={expanded ? { sf: "chevron.up", md: "expand_less" } : { sf: "chevron.down", md: "expand_more" }}
          size={18}
          color={colors.mutedForeground}
        />
      </Pressable>
      {expanded ? <View>{children}</View> : null}
    </View>
  )
}
