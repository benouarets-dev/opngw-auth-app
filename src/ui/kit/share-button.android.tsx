import { FilledTonalButton, FilledTonalIconButton, Row, Text } from "@expo/ui/jetpack-compose"
import { semantics } from "@expo/ui/jetpack-compose/modifiers"
import { Share } from "react-native"

import { ComposeRoot, ComposeSymbol } from "./internal/compose"
import type { ShareButtonProps } from "./share-button.types"
import { useTheme } from "./theme"

/** A tonal Material button that opens the Android share sheet. */
export function ShareButton({ item, label, icon, subject }: ShareButtonProps) {
  const { colors } = useTheme()
  const share = () => void Share.share({ message: item, title: subject })
  const symbol = icon ?? { sf: "square.and.arrow.up", md: "share" }
  return (
    <ComposeRoot hug>
      {label ? (
        <FilledTonalButton onClick={share} colors={{ containerColor: colors.secondary, contentColor: colors.foreground }}>
          <Row horizontalArrangement={{ spacedBy: 8 }} verticalAlignment="center">
            <ComposeSymbol icon={symbol} size={18} color={colors.foreground} />
            <Text style={{ typography: "labelLarge" }} color={colors.foreground}>
              {label}
            </Text>
          </Row>
        </FilledTonalButton>
      ) : (
        <FilledTonalIconButton onClick={share} modifiers={[semantics({ contentDescription: "Share" })]}>
          <ComposeSymbol icon={symbol} size={22} color={colors.foreground} />
        </FilledTonalIconButton>
      )}
    </ComposeRoot>
  )
}
