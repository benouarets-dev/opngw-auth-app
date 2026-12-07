export type LogLevel = "debug" | "info" | "warn" | "error"

export type LogEntry = {
  /** A stable key; defaults to the line's index. */
  key?: string
  /** Shown as given ("14:03:21"); `parseLog` takes it from an ISO or clock prefix. */
  time?: string
  /** Defaults to `info`. */
  level?: LogLevel
  /** Where the line comes from (a replica, a component, "stderr"). */
  source?: string
  message: string
}

export type LogViewProps = {
  /** Oldest first. */
  lines: LogEntry[]
  /** Height of the scrolling area in points (default 360). */
  height?: number
  /** Opens at the newest line (default true): live logs. */
  follow?: boolean
  /** Long lines wrap (default true); off, they stay on one line. */
  wrap?: boolean
  /** Shows the time column (default true). */
  showTime?: boolean
  /** Level chips above the log when it has more than one level (default true). */
  filter?: boolean
  /** Only the newest lines are kept (default 500). */
  maxLines?: number
  /** A search field that narrows the lines by text (default true). */
  search?: boolean
  /** A header with the line count and a share button for the whole log (default true). */
  header?: boolean
}
