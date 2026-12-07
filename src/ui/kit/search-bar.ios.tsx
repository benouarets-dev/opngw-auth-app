import { TextInput } from "react-native"

import { Glass } from "./internal/glass"
import { SymbolIcon } from "./internal/symbol"
import type { SearchBarProps } from "./search-bar.types"
import { useTheme } from "./theme"

/**
 * A search field on a Liquid Glass capsule. Uses the native clear button
 * (`clearButtonMode`), which iOS labels itself.
 */
export function SearchBar({
  placeholder = "Search",
  defaultValue,
  onChangeText,
  onSubmit,
  accessibilityLabel,
  autoFocus,
}: SearchBarProps) {
  const { colors, radius } = useTheme()
  return (
    <Glass
      interactive
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        height: 44,
        paddingLeft: 14,
        paddingRight: 8,
        borderRadius: radius.full,
      }}
    >
      <SymbolIcon
        icon={{ sf: "magnifyingglass", md: "search" }}
        size={17}
        color={colors.mutedForeground}
      />
      <TextInput
        defaultValue={defaultValue}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        onChangeText={onChangeText}
        onSubmitEditing={(event) => onSubmit?.(event.nativeEvent.text)}
        returnKeyType="search"
        clearButtonMode="while-editing"
        autoCorrect={false}
        autoCapitalize="none"
        autoFocus={autoFocus}
        accessibilityRole="search"
        accessibilityLabel={accessibilityLabel ?? placeholder}
        style={{ flex: 1, fontSize: 17, color: colors.foreground }}
      />
    </Glass>
  )
}
