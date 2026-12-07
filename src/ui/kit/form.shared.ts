/** Rounds to the step and keeps the value between min and max. */
export function clampStep(value: number, min: number, max: number, step?: number): number {
  const stepped = step ? Math.round((value - min) / step) * step + min : value
  return Math.min(max, Math.max(min, Number(stepped.toFixed(6))))
}

export const defaultFormat = (value: number) =>
  Number.isInteger(value) ? String(value) : value.toFixed(1)
