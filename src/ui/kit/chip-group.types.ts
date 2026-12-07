import type { Icon } from "./icon"

export type Chip = { key: string; label: string; icon?: Icon }

export type ChipGroupProps = {
  chips: Chip[]
  /** The keys of the selected chips. */
  selected: string[]
  onChange: (selected: string[]) => void
  /** Several chips at once (filters); otherwise choosing one replaces the other. */
  multiple?: boolean
  accessibilityLabel?: string
}
