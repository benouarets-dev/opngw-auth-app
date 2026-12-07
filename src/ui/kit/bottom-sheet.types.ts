import type { ReactNode } from "react"

export type BottomSheetProps = {
  /** Whether the sheet is shown. */
  open: boolean
  /** Called when the user dismisses the sheet (drag, scrim, back, close). */
  onClose: () => void
  /** A heading at the top of the sheet. */
  title?: string
  /** The close button's accessibility label. Defaults to "Close". */
  closeLabel?: string
  /** Opens at half height first (iOS medium detent, Android partial expand). Defaults to true. */
  halfHeight?: boolean
  children?: ReactNode
}
