import { Text, View } from "react-native"
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated"

import { Glass } from "./internal/glass"
import { SymbolIcon } from "./internal/symbol"
import { toneSystemColor, system } from "./internal/apple"
import { useAutoHide } from "./toast.shared"
import type { ToastProps } from "./toast.types"

/**
 * A Liquid Glass capsule near the bottom edge that fades in and hides itself, like the system's
 * "Copied" confirmations. Render it last in a screen.
 */
export function Toast({ visible, message, icon, tone = "neutral", duration = 2500, onHide }: ToastProps) {
  if (!visible) return null
  return <Shown message={message} icon={icon} tone={tone} duration={duration} onHide={onHide} />
}

function Shown({ message, icon, tone, duration, onHide }: Omit<ToastProps, "visible"> & { tone: NonNullable<ToastProps["tone"]>; duration: number }) {
  const attach = useAutoHide(duration, onHide)
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, bottom: 48, alignItems: "center" }}>
      <Animated.View ref={attach} entering={FadeInDown} exiting={FadeOutDown} accessibilityLiveRegion="polite" accessibilityRole="alert">
        <Glass style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999 }}>
          {icon ? (
            <SymbolIcon icon={icon} size={17} color={tone === "neutral" ? system.label : toneSystemColor(tone)} />
          ) : null}
          <Text style={{ fontSize: 15, fontWeight: "600", color: system.label }}>{message}</Text>
        </Glass>
      </Animated.View>
    </View>
  )
}
