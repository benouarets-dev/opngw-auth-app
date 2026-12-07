import type { ColorValue } from "react-native"

export type LegendItem = {
  label: string
  color: ColorValue
  /** A formatted value after the label ("42 %", "1.2k"). */
  value?: string
}

export type LegendProps = {
  items: LegendItem[]
  /** `column` (default): one item per line with the value trailing; `row`: side by side. */
  layout?: "column" | "row"
}
