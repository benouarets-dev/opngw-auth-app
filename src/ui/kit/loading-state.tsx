import { ActivityIndicator, Text, View } from "react-native"

import type { LoadingStateProps } from "./loading-state.types"
import { useTheme } from "./theme"

/** A spinner with an optional caption. */
export function LoadingState({ label, fill }: LoadingStateProps) {
  const { colors } = useTheme()
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label ?? "Loading"}
      style={[{ alignItems: "center", gap: 10, padding: 16 }, fill ? { flex: 1, justifyContent: "center" } : null]}
    >
      <ActivityIndicator color={colors.mutedForeground} />
      {label ? <Text style={{ fontSize: 14, color: colors.mutedForeground }}>{label}</Text> : null}
    </View>
  )
}
