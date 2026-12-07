import { Column, LoadingIndicator, Text } from "@expo/ui/jetpack-compose"
import { fillMaxSize, semantics } from "@expo/ui/jetpack-compose/modifiers"

import { ComposeRoot } from "./internal/compose"
import type { LoadingStateProps } from "./loading-state.types"
import { useTheme } from "./theme"

/** The Material 3 Expressive `LoadingIndicator` (morphing shapes) with an optional caption. */
export function LoadingState({ label, fill }: LoadingStateProps) {
  const { colors } = useTheme()
  return (
    <ComposeRoot hug={!fill}>
      <Column
        horizontalAlignment="center"
        verticalArrangement={fill ? "center" : { spacedBy: 10 }}
        modifiers={[...(fill ? [fillMaxSize()] : []), semantics({ contentDescription: label ?? "Loading" })]}
      >
        <LoadingIndicator color={colors.primary} />
        {label ? (
          <Text style={{ typography: "bodyMedium" }} color={colors.mutedForeground}>
            {label}
          </Text>
        ) : null}
      </Column>
    </ComposeRoot>
  )
}
