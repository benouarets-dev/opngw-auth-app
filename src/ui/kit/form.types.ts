import type { Icon } from "./icon"

export type TextFieldRowProps = {
  /** The placeholder on iOS (Settings style) and the floating label on Android and the web. */
  label: string
  /** The text the field starts with; the field keeps its own state afterwards. */
  defaultValue?: string
  onChangeText?: (text: string) => void
  /** Called with the text when the return key is pressed. */
  onSubmit?: (text: string) => void
  secure?: boolean
  /** Several lines, growing with the text. */
  multiline?: boolean
  /** Monospaced text (keys, values, code). */
  mono?: boolean
  autoFocus?: boolean
  keyboard?: "default" | "email" | "number" | "url"
  disabled?: boolean
}

export type SelectOption<T extends string> = { value: T; label: string }

export type SelectRowProps<T extends string> = {
  label: string
  value: T
  options: SelectOption<T>[]
  onChange: (value: T) => void
  icon?: Icon
  disabled?: boolean
}

export type SliderRowProps = {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  /** The distance between values; leave it out for a continuous slider. */
  step?: number
  /** The value as shown next to the label (defaults to the rounded number). */
  format?: (value: number) => string
  disabled?: boolean
}

export type StepperRowProps = {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  format?: (value: number) => string
  disabled?: boolean
}
