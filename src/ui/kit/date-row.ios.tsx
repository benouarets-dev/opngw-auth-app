import { DatePicker } from "@expo/ui/swift-ui"
import { datePickerStyle, disabled as disabledModifier } from "@expo/ui/swift-ui/modifiers"

import type { DateRowProps } from "./date-row.types"
import { SwiftUIRoot } from "./internal/apple"

const COMPONENTS = {
  date: ["date"],
  time: ["hourAndMinute"],
  dateTime: ["date", "hourAndMinute"],
} as const

/** A SwiftUI `DatePicker` in the compact style: the label leading, the date button trailing. */
export function DateRow({ label, value, onChange, mode = "date", minimumDate, maximumDate, disabled }: DateRowProps) {
  return (
    <SwiftUIRoot>
      <DatePicker
        title={label}
        selection={value}
        displayedComponents={[...COMPONENTS[mode]]}
        range={minimumDate || maximumDate ? { start: minimumDate, end: maximumDate } : undefined}
        onDateChange={onChange}
        modifiers={[datePickerStyle("compact"), ...(disabled ? [disabledModifier(true)] : [])]}
      />
    </SwiftUIRoot>
  )
}
