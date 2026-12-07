export type TimelineStepState = "done" | "active" | "pending" | "failed" | "skipped"

export type TimelineStep = {
  key: string
  title: string
  /** A detail line (duration, time, message). */
  detail?: string
  state: TimelineStepState
}

export type TimelineProps = {
  /** The steps in order (a build, a rollout, an incident). */
  steps: TimelineStep[]
}
