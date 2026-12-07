import { Text, TextInput, View } from "react-native"

import { formatDateValue } from "./date-row.shared"
import type { DateRowProps } from "./date-row.types"
import { useTheme } from "./theme"

const pad = (n: number) => String(n).padStart(2, "0")

/** The date as text; on the web an ISO date (and time) can be typed. */
export function DateRow({ label, value, onChange, mode = "date", disabled }: DateRowProps) {
  const { colors } = useTheme()
  const iso = `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
  const time = `${pad(value.getHours())}:${pad(value.getMinutes())}`
  const initial = mode === "date" ? iso : mode === "time" ? time : `${iso} ${time}`
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12 }}>
      <Text style={{ fontSize: 15, color: colors.foreground }}>{label}</Text>
      <TextInput
        defaultValue={initial}
        editable={!disabled}
        accessibilityLabel={`${label}: ${formatDateValue(value, mode)}`}
        onEndEditing={(e) => {
          const text = e.nativeEvent.text.trim()
          const next = new Date(mode === "time" ? `${iso}T${text}` : text.replace(" ", "T"))
          if (!Number.isNaN(next.getTime())) onChange(next)
        }}
        style={{ fontSize: 15, color: colors.mutedForeground, textAlign: "right", fontVariant: ["tabular-nums"] }}
      />
    </View>
  )
}
