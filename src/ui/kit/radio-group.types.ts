export type RadioOption<T extends string> = {
  value: T
  label: string
  /** A second line under the label. */
  description?: string
}

export type RadioGroupProps<T extends string> = {
  value: T
  options: RadioOption<T>[]
  onChange: (value: T) => void
  /** Names the group for screen readers. */
  accessibilityLabel?: string
  disabled?: boolean
}
