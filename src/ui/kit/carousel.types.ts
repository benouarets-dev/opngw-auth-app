import type { Icon } from "./icon"
import type { Tone } from "./theme"

export type CarouselItem = {
  key: string
  title: string
  subtitle?: string
  /** A large figure or short value on the card ("99.98%", "3 failed"). */
  value?: string
  icon?: Icon
  tone?: Tone
  onPress?: () => void
}

export type CarouselProps = {
  items: CarouselItem[]
  /** Card width in points (default 240); the next card peeks in. */
  itemWidth?: number
  accessibilityLabel?: string
}
