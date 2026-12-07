import { Host, SnackbarHost, type SnackbarHostRef } from "@expo/ui/jetpack-compose"
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers"
import { useState } from "react"
import { View } from "react-native"

import type { ToastProps } from "./toast.types"

/** A Material 3 `Snackbar` near the bottom edge (short or long duration). */
export function Toast({ visible, message, duration = 2500, onHide }: ToastProps) {
  if (!visible) return null
  return <Shown message={message} duration={duration} onHide={onHide} />
}

function Shown({ message, duration, onHide }: { message: string; duration: number; onHide: () => void }) {
  const [latest] = useState(() => ({ onHide }))
  latest.onHide = onHide
  // Shows the snackbar once when the host mounts; it reports back when it is gone.
  const [attach] = useState(() => (host: SnackbarHostRef | null) => {
    if (!host) return
    void host
      .showSnackbar({ message, duration: duration > 4000 ? "long" : "short" })
      .then(() => latest.onHide())
  })
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: 24 }}>
      <Host matchContents={{ vertical: true }} style={{ width: "100%" }}>
        <SnackbarHost ref={attach} modifiers={[fillMaxWidth()]} />
      </Host>
    </View>
  )
}
