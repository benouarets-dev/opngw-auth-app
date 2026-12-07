import type { Icon } from "./icon"

export type ShareButtonProps = {
  /** The text or URL to share. */
  item: string
  /** A label next to the icon; without it the button is icon only. */
  label?: string
  /** Defaults to the share symbol. */
  icon?: Icon
  /** The subject for mail and messages (iOS). */
  subject?: string
}
