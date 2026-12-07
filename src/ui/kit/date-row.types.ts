export type DateRowProps = {
  label: string
  value: Date
  onChange: (date: Date) => void
  /** `date` (default), `time` or both. */
  mode?: "date" | "time" | "dateTime"
  minimumDate?: Date
  maximumDate?: Date
  disabled?: boolean
}
