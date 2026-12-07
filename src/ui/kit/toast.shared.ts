import { useState } from "react"

/**
 * A stable ref callback that calls `onHide` `duration` ms after the toast mounts (and cancels the
 * timer when it unmounts), so the toast needs no effect.
 */
export function useAutoHide(duration: number, onHide: () => void) {
  const [latest] = useState(() => ({ onHide }))
  latest.onHide = onHide
  const [attach] = useState(() => (node: unknown) => {
    if (!node) return
    const timer = setTimeout(() => latest.onHide(), duration)
    return () => clearTimeout(timer)
  })
  return attach
}
