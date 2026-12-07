import { Host, ModalBottomSheet, RNHostView } from "@expo/ui/jetpack-compose"
import { Text, View } from "react-native"

import type { BottomSheetProps } from "./bottom-sheet.types"
import { useTheme } from "./theme"

/**
 * A Material 3 modal bottom sheet (Jetpack Compose) with a drag handle;
 * dismissed by dragging, the scrim or the back gesture.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  halfHeight = true,
  children,
}: BottomSheetProps) {
  const { colors } = useTheme()
  return (
    <Host matchContents>
      {open ? (
        <ModalBottomSheet
          onDismissRequest={onClose}
          showDragHandle
          skipPartiallyExpanded={!halfHeight}
          containerColor={colors.background}
        >
          <RNHostView matchContents={{ vertical: true }}>
            <View style={{ paddingHorizontal: 24, paddingBottom: 32, gap: 16 }}>
              {title ? (
                <Text
                  accessibilityRole="header"
                  style={{ fontSize: 22, fontWeight: "500", color: colors.foreground }}
                >
                  {title}
                </Text>
              ) : null}
              {children}
            </View>
          </RNHostView>
        </ModalBottomSheet>
      ) : null}
    </Host>
  )
}
