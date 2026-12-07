import { Pressable, ScrollView, Share, Text, View } from "react-native"

import type { CodeBlockProps } from "./code-block.types"
import { SymbolIcon } from "./internal/symbol"
import { radius, useTheme } from "./theme"

/** Monospaced, selectable code that scrolls sideways, with a share button. */
export function CodeBlock({ code, title, shareable = true }: CodeBlockProps) {
  const { colors } = useTheme()
  return (
    <View style={{ gap: 6 }}>
      {title || shareable ? (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: colors.mutedForeground }}>{title ?? ""}</Text>
          {shareable ? (
            <Pressable onPress={() => void Share.share({ message: code })} accessibilityRole="button" accessibilityLabel="Share">
              <SymbolIcon icon={{ sf: "square.and.arrow.up", md: "share" }} size={18} color={colors.foreground} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ borderRadius: radius.lg, backgroundColor: colors.muted }}>
        <Text selectable style={{ fontFamily: "monospace", fontSize: 13, padding: 12, color: colors.foreground }}>
          {code}
        </Text>
      </ScrollView>
    </View>
  )
}
