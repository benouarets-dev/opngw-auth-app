import { type ComponentRef, useRef, useState } from "react"
import { Pressable, TextInput, View } from "react-native"

import { SymbolIcon } from "./internal/symbol"
import type { SearchBarProps } from "./search-bar.types"
import { useTheme } from "./theme"

/** A search field built from React Native views. */
export function SearchBar({
  placeholder = "Search",
  defaultValue = "",
  onChangeText,
  onSubmit,
  clearLabel = "Clear search",
  accessibilityLabel,
  autoFocus,
}: SearchBarProps) {
  const { colors, radius } = useTheme()
  const input = useRef<ComponentRef<typeof TextInput>>(null)
  const [filled, setFilled] = useState(defaultValue.length > 0)
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        height: 40,
        paddingHorizontal: 12,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.input,
        backgroundColor: colors.background,
      }}
    >
      <SymbolIcon icon={{ sf: "magnifyingglass", md: "search" }} size={16} color={colors.mutedForeground} />
      <TextInput
        ref={input}
        defaultValue={defaultValue}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        onChangeText={(value) => {
          setFilled(value.length > 0)
          onChangeText?.(value)
        }}
        onSubmitEditing={(event) => onSubmit?.(event.nativeEvent.text)}
        returnKeyType="search"
        autoFocus={autoFocus}
        accessibilityRole="search"
        accessibilityLabel={accessibilityLabel ?? placeholder}
        style={{ flex: 1, fontSize: 14, color: colors.foreground }}
      />
      {filled ? (
        <Pressable
          onPress={() => {
            input.current?.clear()
            setFilled(false)
            onChangeText?.("")
          }}
          accessibilityRole="button"
          accessibilityLabel={clearLabel}
          hitSlop={8}
        >
          <SymbolIcon icon={{ sf: "xmark.circle.fill", md: "close" }} size={16} color={colors.mutedForeground} />
        </Pressable>
      ) : null}
    </View>
  )
}
