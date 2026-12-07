export type InfoButtonProps = {
  /** The explanation (a sentence or two). */
  text: string
  /** A heading above the text (the dialog title on Android). */
  title?: string
  /** Defaults to "More information". */
  accessibilityLabel?: string
}
