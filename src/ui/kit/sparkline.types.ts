import type { Tone } from "./theme"

export type SparklineProps = {
  /** The values, oldest first. */
  data: number[]
  /** `line` (default) and `area` are drawn as bars on Android and the web. */
  type?: "line" | "area" | "bar"
  /** `neutral` uses the accent (iOS) or primary colour. */
  tone?: Tone
  /** Height in points (default 32); it takes the available width. */
  height?: number
  accessibilityLabel?: string
}
