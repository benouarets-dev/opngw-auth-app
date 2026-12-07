import { AlertDialog, IconButton, Text, TextButton } from "@expo/ui/jetpack-compose"
import { semantics } from "@expo/ui/jetpack-compose/modifiers"
import { useState } from "react"

import type { InfoButtonProps } from "./info-button.types"
import { ComposeRoot, ComposeSymbol } from "./internal/compose"
import { useTheme } from "./theme"

/** An info icon button that shows the explanation in a Material `AlertDialog`. */
export function InfoButton({ text, title, accessibilityLabel = "More information" }: InfoButtonProps) {
  const { colors } = useTheme()
  const [open, setOpen] = useState(false)
  return (
    <ComposeRoot hug>
      <IconButton onClick={() => setOpen(true)} modifiers={[semantics({ contentDescription: accessibilityLabel })]}>
        <ComposeSymbol icon={{ sf: "info.circle", md: "info" }} size={20} color={colors.mutedForeground} />
      </IconButton>
      {open ? (
        <AlertDialog onDismissRequest={() => setOpen(false)}>
          {title ? (
            <AlertDialog.Title>
              <Text>{title}</Text>
            </AlertDialog.Title>
          ) : null}
          <AlertDialog.Text>
            <Text>{text}</Text>
          </AlertDialog.Text>
          <AlertDialog.ConfirmButton>
            <TextButton onClick={() => setOpen(false)}>
              <Text color={colors.primary}>OK</Text>
            </TextButton>
          </AlertDialog.ConfirmButton>
        </AlertDialog>
      ) : null}
    </ComposeRoot>
  )
}
