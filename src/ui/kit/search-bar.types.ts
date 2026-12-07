export type SearchBarProps = {
  /** Defaults to "Search". */
  placeholder?: string
  /** The initial query; the field keeps its own text afterwards. */
  defaultValue?: string
  onChangeText?: (text: string) => void
  /** Called with the query when the keyboard's search key is pressed. */
  onSubmit?: (text: string) => void
  /** The clear button's accessibility label. Defaults to "Clear search". Ignored on iOS, where the system clear button labels itself. */
  clearLabel?: string
  /** Defaults to the placeholder. */
  accessibilityLabel?: string
  autoFocus?: boolean
}
