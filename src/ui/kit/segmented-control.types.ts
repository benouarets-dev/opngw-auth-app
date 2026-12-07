import type { Icon } from "./icon"

export type SegmentedOption<T extends string = string> = {
  value: T
  /** The visible segment label; with `icon` it is what screen readers say. */
  label: string
  /** Shows the symbol instead of the label (list / grid, chart types). */
  icon?: Icon
}

export type SegmentedControlProps<T extends string = string> = {
  options: SegmentedOption<T>[]
  /** The selected option's value. */
  value: T
  onChange: (value: T) => void
  /** Names the control for screen readers. Defaults to "Options". */
  accessibilityLabel?: string
  disabled?: boolean
}
