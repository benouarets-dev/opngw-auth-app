import type { MetricTileProps } from "./metric-tile.types"

export type MetricRowProps = {
  /** Two to four key figures, side by side with equal widths. */
  items: (Pick<MetricTileProps, "label" | "value" | "valueColor" | "delta" | "deltaTone" | "icon" | "trend" | "onPress"> & {
    key?: string
  })[]
}
