import { Text, View } from "react-native"

import { Button } from "./button"
import { EMPTY_ICON, type EmptyStateProps } from "./empty-state.types"
import { SymbolIcon } from "./internal/symbol"
import { useTheme } from "./theme"

/** An empty state built from React Native views. */
export function EmptyState({
  icon = EMPTY_ICON,
  title = "Nothing here yet",
  description,
  actionLabel = "Create",
  onAction,
  fill,
  compact,
}: EmptyStateProps) {
  const { colors, radius } = useTheme()
  return (
    <View
      style={[
        { alignItems: "center", gap: compact ? 6 : 12, padding: compact ? 12 : 24 },
        fill ? { flex: 1, justifyContent: "center" } : null,
      ]}
    >
      <View
        style={{
          width: compact ? 36 : 56,
          height: compact ? 36 : 56,
          borderRadius: radius.xl,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.muted,
        }}
      >
        <SymbolIcon icon={icon} size={28} color={colors.mutedForeground} />
      </View>
      <Text
        accessibilityRole="header"
        style={{ fontSize: compact ? 15 : 17, fontWeight: "600", color: colors.foreground, textAlign: "center" }}
      >
        {title}
      </Text>
      {description ? (
        <Text style={{ fontSize: 14, color: colors.mutedForeground, textAlign: "center" }}>
          {description}
        </Text>
      ) : null}
      {onAction ? <Button label={actionLabel} onPress={onAction} /> : null}
    </View>
  )
}
