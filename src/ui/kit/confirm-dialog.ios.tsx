import { Button, ConfirmationDialog, Spacer, Text } from "@expo/ui/swift-ui"
import { frame } from "@expo/ui/swift-ui/modifiers"

import type { ConfirmDialogProps } from "./confirm-dialog.types"
import { SwiftUIRoot } from "./internal/apple"

/** A SwiftUI `confirmationDialog` (an action sheet, a popover on iPad) with the title shown. */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  return (
    <SwiftUIRoot hug={!children}>
      <ConfirmationDialog
        title={title}
        titleVisibility="visible"
        isPresented={open}
        onIsPresentedChange={(presented) => {
          if (!presented) onClose()
        }}
      >
        <ConfirmationDialog.Trigger>
          {children ?? <Spacer modifiers={[frame({ width: 0, height: 0 })]} />}
        </ConfirmationDialog.Trigger>
        <ConfirmationDialog.Actions>
          <Button label={confirmLabel} role={destructive ? "destructive" : "default"} onPress={onConfirm} />
          <Button label={cancelLabel} role="cancel" onPress={onClose} />
        </ConfirmationDialog.Actions>
        {message ? (
          <ConfirmationDialog.Message>
            <Text>{message}</Text>
          </ConfirmationDialog.Message>
        ) : null}
      </ConfirmationDialog>
    </SwiftUIRoot>
  )
}
