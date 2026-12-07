import type { Tone } from "./theme"

export type GaugeProps = {
  /** 0–1. */
  value: number
  /** The caption under the ring. */
  label?: string
  /** The text inside the ring (defaults to the percentage). */
  valueLabel?: string
  /** `neutral` uses the accent (iOS) or primary (Android) colour. */
  tone?: Tone
  /** The ring's diameter in points (iOS uses the system size, scaled to it). */
  size?: number
  accessibilityLabel?: string
}
