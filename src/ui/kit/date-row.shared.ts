import type { DateRowProps } from "./date-row.types"

/** The value as the row shows it, in the device's locale. */
export function formatDateValue(value: Date, mode: NonNullable<DateRowProps["mode"]>): string {
  const date = { dateStyle: "medium" } as const
  const time = { timeStyle: "short" } as const
  const options = mode === "date" ? date : mode === "time" ? time : { ...date, ...time }
  return new Intl.DateTimeFormat(undefined, options).format(value)
}
