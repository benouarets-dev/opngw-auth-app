import { DatePickerDialog, ListItem, Text } from "@expo/ui/jetpack-compose"
import { alpha, clickable, semantics } from "@expo/ui/jetpack-compose/modifiers"
import { useState } from "react"

import { formatDateValue } from "./date-row.shared"
import type { DateRowProps } from "./date-row.types"
import { ComposeRoot, ComposeSymbol } from "./internal/compose"
import { useTheme } from "./theme"

/** A list item with the date trailing; a tap opens the Material 3 `DatePickerDialog`. */
export function DateRow({ label, value, onChange, mode = "date", minimumDate, maximumDate, disabled }: DateRowProps) {
  const { colors } = useTheme()
  const [open, setOpen] = useState(false)
  const text = formatDateValue(value, mode)
  return (
    <ComposeRoot>
      <ListItem
        colors={{ containerColor: "transparent" }}
        modifiers={[
          ...(disabled ? [alpha(0.38)] : [clickable(() => setOpen(true))]),
          semantics({ contentDescription: `${label}: ${text}` }),
        ]}
      >
        <ListItem.HeadlineContent>
          <Text color={colors.foreground}>{label}</Text>
        </ListItem.HeadlineContent>
        <ListItem.TrailingContent>
          <Text style={{ typography: "labelLarge" }} color={colors.mutedForeground}>
            {text}
          </Text>
        </ListItem.TrailingContent>
        <ListItem.LeadingContent>
          <ComposeSymbol icon={{ sf: "calendar", md: "calendar_today" }} size={24} color={colors.foreground} />
        </ListItem.LeadingContent>
      </ListItem>
      {open ? (
        <DatePickerDialog
          initialDate={value.toISOString()}
          selectableDates={minimumDate || maximumDate ? { start: minimumDate, end: maximumDate } : undefined}
          onDateSelected={(date) => {
            setOpen(false)
            // The dialog picks a day; keep the time of the current value.
            const next = new Date(date)
            next.setHours(value.getHours(), value.getMinutes(), 0, 0)
            onChange(next)
          }}
          onDismissRequest={() => setOpen(false)}
        />
      ) : null}
    </ComposeRoot>
  )
}
