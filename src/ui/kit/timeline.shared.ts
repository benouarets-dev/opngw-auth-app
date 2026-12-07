import type { Icon } from "./icon"
import type { Tone } from "./theme"
import type { TimelineStepState } from "./timeline.types"

export const STEP: Record<TimelineStepState, { icon: Icon; tone: Tone; label: string }> = {
  done: { icon: { sf: "checkmark.circle.fill", md: "check_circle" }, tone: "success", label: "Done" },
  active: { icon: { sf: "circle.dotted.circle", md: "progress_activity" }, tone: "info", label: "Running" },
  pending: { icon: { sf: "circle", md: "radio_button_unchecked" }, tone: "neutral", label: "Pending" },
  failed: { icon: { sf: "xmark.circle.fill", md: "cancel" }, tone: "danger", label: "Failed" },
  skipped: { icon: { sf: "minus.circle", md: "do_not_disturb_on" }, tone: "neutral", label: "Skipped" },
}
