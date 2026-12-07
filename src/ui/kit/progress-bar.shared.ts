import { type Palette, type Tone, toneColor } from "./theme"

/** Clamps a progress value to 0–1; null stays indeterminate. */
export function clampProgress(value: number | null | undefined): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) return null
  return Math.min(1, Math.max(0, value))
}

/** The percentage text of a progress value. */
export function formatPercent(value: number | null): string | undefined {
  return value === null ? undefined : `${Math.round(value * 100)}%`
}

/** The bar color of a tone; `neutral` uses the primary color. */
export function progressColor(palette: Palette, tone: Tone): string {
  return tone === "neutral" ? palette.primary : toneColor(palette, tone)
}
