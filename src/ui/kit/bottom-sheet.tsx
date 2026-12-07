import { Modal, Pressable, Text, View } from "react-native"

import type { BottomSheetProps } from "./bottom-sheet.types"
import { SymbolIcon } from "./internal/symbol"
import { useTheme } from "./theme"

/** A bottom sheet built on React Native's `Modal`. */
export function BottomSheet({
  open,
  onClose,
  title,
  closeLabel = "Close",
  children,
}: BottomSheetProps) {
  const { colors, radius } = useTheme()
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={closeLabel}
        style={{ flex: 1, backgroundColor: "rgba(0, 0, 0, 0.4)" }}
      />
      <View
        accessibilityViewIsModal
        style={{
          padding: 20,
          paddingBottom: 32,
          gap: 16,
          borderTopLeftRadius: radius["3xl"],
          borderTopRightRadius: radius["3xl"],
          backgroundColor: colors.background,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Text
            accessibilityRole="header"
            style={{ flex: 1, fontSize: 18, fontWeight: "600", color: colors.foreground }}
          >
            {title}
          </Text>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={closeLabel}
            hitSlop={8}
          >
            <SymbolIcon icon={{ sf: "xmark", md: "close" }} size={18} color={colors.mutedForeground} />
          </Pressable>
        </View>
        {children}
      </View>
    </Modal>
  )
}
