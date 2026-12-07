import type { Tone } from "./theme"

/** English default labels per tone. */
export const TONE_LABELS: Record<Tone, string> = {
  neutral: "Unknown",
  info: "Info",
  success: "Healthy",
  warning: "Degraded",
  danger: "Failed",
}
