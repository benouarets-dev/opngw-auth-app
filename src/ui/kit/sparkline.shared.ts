/** The values scaled to 0–1 between their minimum and maximum (a flat line sits in the middle). */
export function normalize(data: number[]): number[] {
  if (data.length === 0) return []
  const min = Math.min(...data)
  const max = Math.max(...data)
  if (max === min) return data.map(() => 0.5)
  return data.map((v) => (v - min) / (max - min))
}

/**
 * The values mapped into `floor`–1 so a chart whose y-axis starts at 0 (Swift Charts' default)
 * still uses the whole height: small swings stay visible and the lowest point keeps a sliver.
 */
export function fitToHeight(data: number[], floor = 0.08): number[] {
  return normalize(data).map((v) => floor + v * (1 - floor))
}

export function describe(data: number[]): string {
  if (data.length === 0) return "No data"
  const first = data[0]
  const last = data[data.length - 1]
  const trend = last > first ? "rising" : last < first ? "falling" : "flat"
  return `${data.length} values, ${trend}, last ${last}`
}
