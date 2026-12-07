import { BottomSheet as SwiftBottomSheet, Group, Host, RNHostView } from "@expo/ui/swift-ui"
import { presentationDetents, presentationDragIndicator } from "@expo/ui/swift-ui/modifiers"
import { Pressable, Text, View } from "react-native"

import type { BottomSheetProps } from "./bottom-sheet.types"
import { Glass } from "./internal/glass"
import { SymbolIcon } from "./internal/symbol"
import { NativeTreeProvider } from "./internal/tree"
import { useTheme } from "./theme"

/**
 * A native SwiftUI sheet (Liquid Glass on iOS 26) with medium and large
 * detents, a drag indicator and a glass close button.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  closeLabel = "Close",
  halfHeight = true,
  children,
}: BottomSheetProps) {
  const { colors } = useTheme()
  return (
    <Host matchContents>
      <SwiftBottomSheet
        isPresented={open}
        onIsPresentedChange={(presented) => {
          if (!presented) onClose()
        }}
      >
        <Group
          modifiers={[
            presentationDetents(halfHeight ? ["medium", "large"] : ["large"]),
            presentationDragIndicator("visible"),
          ]}
        >
          <RNHostView>
            {/* React Native views again: kit components inside draw their own hosts. */}
            <NativeTreeProvider tree={null}>
              <View style={{ flex: 1, padding: 20, gap: 16 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Text
                    accessibilityRole="header"
                    style={{ flex: 1, fontSize: 20, fontWeight: "700", color: colors.foreground }}
                  >
                    {title}
                  </Text>
                  <Pressable
                    onPress={onClose}
                    accessibilityRole="button"
                    accessibilityLabel={closeLabel}
                  >
                    <Glass
                      interactive
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 18,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <SymbolIcon icon={{ sf: "xmark", md: "close" }} size={15} color={colors.foreground} />
                    </Glass>
                  </Pressable>
                </View>
                {children}
              </View>
            </NativeTreeProvider>
          </RNHostView>
        </Group>
      </SwiftBottomSheet>
    </Host>
  )
}
