import type { ReactNode } from "react"

export type DisclosureProps = {
  title: string
  /** Shown when expanded (kit rows, text). */
  children: ReactNode
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
}
