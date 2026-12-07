import type { ColorValue } from "react-native"

export type DetailItem = {
  label: string
  value: string
  /** Monospaced value (ids, hashes, URLs). */
  mono?: boolean
  valueColor?: ColorValue
}

export type DetailListProps = {
  items: DetailItem[]
}
