import { Modal, Pressable, Text, View } from "react-native"

import type { ConfirmDialogProps } from "./confirm-dialog.types"
import { radius, useTheme } from "./theme"

/** A centred dialog in a React Native `Modal`. */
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
      <Modal transparent visible={open} animationType="fade" onRequestClose={onClose}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: "#0008" }}>
          <View
            accessibilityRole="alert"
            style={{ width: "100%", maxWidth: 380, gap: 10, padding: 20, borderRadius: radius["2xl"], backgroundColor: colors.card }}
          >
            <Text style={{ fontSize: 17, fontWeight: "600", color: colors.foreground }}>{title}</Text>
            {message ? <Text style={{ fontSize: 14, color: colors.mutedForeground }}>{message}</Text> : null}
            <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 16, marginTop: 8 }}>
              <Pressable onPress={onClose} accessibilityRole="button">
                <Text style={{ fontSize: 15, color: colors.foreground }}>{cancelLabel}</Text>
              </Pressable>
              <Pressable onPress={onConfirm} accessibilityRole="button">
                <Text style={{ fontSize: 15, fontWeight: "600", color: destructive ? colors.destructive : colors.primary }}>
                  {confirmLabel}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  )
}
