import type { Icon } from "./icon"
import type { BannerTone } from "./banner.types"

export const BANNER_ICON: Record<BannerTone, Icon> = {
  info: { sf: "info.circle.fill", md: "info" },
  success: { sf: "checkmark.circle.fill", md: "check_circle" },
  warning: { sf: "exclamationmark.triangle.fill", md: "warning" },
  danger: { sf: "xmark.octagon.fill", md: "error" },
}
