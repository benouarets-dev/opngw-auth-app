import type { ReactNode } from "react"

export type ConfirmDialogProps = {
  open: boolean
  title: string
  /** One or two sentences: what happens, and whether it can be undone. */
  message?: string
  /** The confirming action ("Delete", "Revoke"). */
  confirmLabel: string
  /** Defaults to "Cancel". */
  cancelLabel?: string
  /** The confirming action destroys something (system red). */
  destructive?: boolean
  onConfirm: () => void
  /** Called when the dialog closes without confirming. */
  onClose: () => void
  /** The view the dialog is attached to on iOS (an action sheet points at it on iPad). */
  children?: ReactNode
}
