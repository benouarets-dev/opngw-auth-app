import { Text, View } from "react-native"

import { SymbolIcon } from "./internal/symbol"
import { useAutoHide } from "./toast.shared"
import type { ToastProps } from "./toast.types"
import { toneColor, useTheme } from "./theme"

/** A dark pill near the bottom edge that hides itself. */
export function Toast({ visible, message, icon, tone = "neutral", duration = 2500, onHide }: ToastProps) {
  if (!visible) return null
  return <Shown message={message} icon={icon} tone={tone} duration={duration} onHide={onHide} />
}

function Shown({ message, icon, tone, duration, onHide }: Omit<ToastProps, "visible"> & { tone: NonNullable<ToastProps["tone"]>; duration: number }) {
  const { colors } = useTheme()
  const attach = useAutoHide(duration, onHide)
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, bottom: 32, alignItems: "center" }}>
      <View
        ref={attach}
        accessibilityRole="alert"
        style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, backgroundColor: colors.foreground }}
      >
        {icon ? <SymbolIcon icon={icon} size={16} color={tone === "neutral" ? colors.background : toneColor(colors, tone)} /> : null}
        <Text style={{ fontSize: 14, fontWeight: "600", color: colors.background }}>{message}</Text>
      </View>
    </View>
  )
}
