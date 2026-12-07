import { AlertDialog, Text, TextButton } from "@expo/ui/jetpack-compose"

import type { ConfirmDialogProps } from "./confirm-dialog.types"
import { ComposeRoot } from "./internal/compose"
import { useTheme } from "./theme"

/** A Material 3 `AlertDialog` with a text confirm and dismiss button. */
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
  const { colors } = useTheme()
  return (
    <>
      {children}
      {open ? (
        <ComposeRoot hug>
          <AlertDialog onDismissRequest={onClose}>
            <AlertDialog.Title>
              <Text>{title}</Text>
            </AlertDialog.Title>
            {message ? (
              <AlertDialog.Text>
                <Text>{message}</Text>
              </AlertDialog.Text>
            ) : null}
            <AlertDialog.ConfirmButton>
              <TextButton onClick={onConfirm}>
                <Text color={destructive ? colors.destructive : colors.primary}>{confirmLabel}</Text>
              </TextButton>
            </AlertDialog.ConfirmButton>
            <AlertDialog.DismissButton>
              <TextButton onClick={onClose}>
                <Text color={colors.primary}>{cancelLabel}</Text>
              </TextButton>
            </AlertDialog.DismissButton>
          </AlertDialog>
        </ComposeRoot>
      ) : null}
    </>
  )
}
