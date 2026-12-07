import type { ChipGroupProps } from "./chip-group.types"
import type { LogEntry, LogLevel } from "./log-view.types"
import type { Tone } from "./theme"

export const LEVELS: LogLevel[] = ["error", "warn", "info", "debug"]

export const LEVEL_TONE: Record<LogLevel, Tone> = {
  error: "danger",
  warn: "warning",
  info: "neutral",
  debug: "neutral",
}

const LABEL: Record<LogLevel, string> = { error: "Errors", warn: "Warnings", info: "Info", debug: "Debug" }

const TIME = /^\s*(?:\[)?(\d{4}-\d\d-\d\d[T ](\d\d:\d\d:\d\d)(?:[.,]\d+)?(?:Z|[+-]\d\d:?\d\d)?|(\d\d:\d\d:\d\d)(?:[.,]\d+)?)(?:\])?\s+/
const ERROR = /\b(error|err|fatal|panic|exception|failed)\b|^\s*!|level=(error|fatal)/i
const WARN = /\b(warn|warning|deprecated)\b|level=warn/i
const DEBUG = /\b(debug|trace)\b|level=(debug|trace)/i

/** The level a message reads as (keywords like ERROR, WARN, DEBUG or `level=`). */
export function levelOf(message: string): LogLevel {
  if (ERROR.test(message)) return "error"
  if (WARN.test(message)) return "warn"
  if (DEBUG.test(message)) return "debug"
  return "info"
}

// A level word at the start of a message ("WARN", "[error]", "level=debug"), shown as the label.
const LEADING_LEVEL = /^\s*(?:\[)?(?:level=)?(error|err|fatal|panic|warn(?:ing)?|info|debug|trace)(?:\])?:?\s+/i

/** The level a line is labelled with ("ERROR", "WARN", "DEBUG"); info lines have none. */
export const LEVEL_LABEL: Record<LogLevel, string | null> = {
  error: "ERROR",
  warn: "WARN",
  info: null,
  debug: "DEBUG",
}

/** Splits raw log text into lines with time (from an ISO or clock prefix) and level. */
export function parseLog(text: string): LogEntry[] {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const m = TIME.exec(line)
      const rest = m ? line.slice(m[0].length) : line
      const level = levelOf(rest)
      // The level word becomes the line's label instead of staying in the message.
      const message = rest.replace(LEADING_LEVEL, "")
      return { time: m ? (m[2] ?? m[3]) : undefined, level, message: message || rest }
    })
}

/** The lines shown: the newest `max`, of the chosen levels (none chosen: every level), matching the query. */
export function visibleLines(lines: LogEntry[], only: LogLevel[], max: number, query = ""): LogEntry[] {
  const q = query.trim().toLowerCase()
  return lines
    .slice(-max)
    .filter((l) => only.length === 0 || only.includes(l.level ?? "info"))
    .filter((l) => q === "" || `${l.source ?? ""} ${l.message}`.toLowerCase().includes(q))
}

/** "128 lines · 2 errors · 5 warnings". */
export function summary(lines: LogEntry[]): string {
  const count = (level: LogLevel) => lines.filter((l) => (l.level ?? "info") === level).length
  const errors = count("error")
  const warnings = count("warn")
  return [
    `${lines.length} ${lines.length === 1 ? "line" : "lines"}`,
    errors ? `${errors} ${errors === 1 ? "error" : "errors"}` : null,
    warnings ? `${warnings} ${warnings === 1 ? "warning" : "warnings"}` : null,
  ]
    .filter(Boolean)
    .join(" · ")
}

/** The log as plain text again, for sharing. */
export function logText(lines: LogEntry[]): string {
  return lines
    .map((l) =>
      [l.time, l.source, LEVEL_LABEL[l.level ?? "info"], l.message].filter(Boolean).join(" ")
    )
    .join("\n")
}

/** The level chips for the levels present (only when there is more than one). */
export function levelChips(lines: LogEntry[]): ChipGroupProps["chips"] {
  const present = LEVELS.filter((level) => lines.some((l) => (l.level ?? "info") === level))
  if (present.length < 2) return []
  return present.map((level) => ({
    key: level,
    label: `${LABEL[level]} ${lines.filter((l) => (l.level ?? "info") === level).length}`,
  }))
}
