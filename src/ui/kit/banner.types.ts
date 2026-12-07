import type { Icon } from "./icon"
import type { Tone } from "./theme"

export type BannerProps = {
  title: string
  message?: string
  /** Defaults to `info`. */
  tone?: "info" | "success" | "warning" | "danger"
  /** Defaults to the tone's symbol. */
  icon?: Icon
  actionLabel?: string
  onAction?: () => void
  onDismiss?: () => void
}

export type BannerTone = NonNullable<BannerProps["tone"]>
export type { Tone }
