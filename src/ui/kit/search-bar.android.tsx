import {
  Host,
  IconButton,
  Shape,
  Text,
  TextField,
  useNativeState,
} from "@expo/ui/jetpack-compose"
import { fillMaxWidth, semantics } from "@expo/ui/jetpack-compose/modifiers"
import { useState } from "react"

import { ComposeSymbol } from "./internal/compose"
import type { SearchBarProps } from "./search-bar.types"
import { useTheme } from "./theme"

/**
 * A pill-shaped Material 3 search field (Compose `TextField` without an
 * indicator line) with a search IME action and a clear button.
 */
export function SearchBar({
  placeholder = "Search",
  defaultValue = "",
  onChangeText,
  onSubmit,
  clearLabel = "Clear search",
  accessibilityLabel,
  autoFocus,
}: SearchBarProps) {
  const { colors } = useTheme()
  const text = useNativeState(defaultValue)
  const [filled, setFilled] = useState(defaultValue.length > 0)
  return (
    <Host matchContents={{ vertical: true }}>
      <TextField
        value={text}
        singleLine
        autoFocus={autoFocus}
        shape={Shape.Pill({})}
        onValueChange={(value) => {
          setFilled(value.length > 0)
          onChangeText?.(value)
        }}
        keyboardOptions={{ imeAction: "search", autoCorrectEnabled: false }}
        keyboardActions={{ onSearch: (value) => onSubmit?.(value) }}
        colors={{
          focusedContainerColor: colors.secondary,
          unfocusedContainerColor: colors.secondary,
          focusedIndicatorColor: "transparent",
          unfocusedIndicatorColor: "transparent",
          cursorColor: colors.foreground,
        }}
        modifiers={[
          fillMaxWidth(),
          semantics({ contentDescription: accessibilityLabel ?? placeholder }),
        ]}
      >
        <TextField.Placeholder>
          <Text color={colors.mutedForeground}>{placeholder}</Text>
        </TextField.Placeholder>
        <TextField.LeadingIcon>
          <ComposeSymbol
            icon={{ sf: "magnifyingglass", md: "search" }}
            size={24}
            color={colors.mutedForeground}
          />
        </TextField.LeadingIcon>
        {filled ? (
          <TextField.TrailingIcon>
            <IconButton
              onClick={() => {
                text.set("")
                setFilled(false)
                onChangeText?.("")
              }}
              modifiers={[semantics({ contentDescription: clearLabel })]}
            >
              <ComposeSymbol
                icon={{ sf: "xmark.circle.fill", md: "close" }}
                size={24}
                color={colors.mutedForeground}
              />
            </IconButton>
          </TextField.TrailingIcon>
        ) : null}
      </TextField>
    </Host>
  )
}
