import { useColorScheme } from "react-native"

/**
 * opngw design tokens for React Native. The colors are the oklch values of
 * `app/globals.css` converted to sRGB hex, so the apps match the consoles.
 */
export type Palette = {
  background: string
  foreground: string
  card: string
  cardForeground: string
  primary: string
  primaryForeground: string
  secondary: string
  secondaryForeground: string
  muted: string
  mutedForeground: string
  accent: string
  accentForeground: string
  destructive: string
  border: string
  input: string
  ring: string
  success: string
  warning: string
  info: string
  chart1: string
  chart2: string
  chart3: string
  chart4: string
  chart5: string
}

export const light: Palette = {
  background: "#ffffff",
  foreground: "#0a0a0a",
  card: "#ffffff",
  cardForeground: "#0a0a0a",
  primary: "#171717",
  primaryForeground: "#fafafa",
  secondary: "#f5f5f5",
  secondaryForeground: "#171717",
  muted: "#f5f5f5",
  mutedForeground: "#737373",
  accent: "#f5f5f5",
  accentForeground: "#171717",
  destructive: "#e7000b",
  border: "#e5e5e5",
  input: "#e5e5e5",
  ring: "#a1a1a1",
  success: "#009966",
  warning: "#e17100",
  info: "#155dfc",
  chart1: "#d4d4d4",
  chart2: "#737373",
  chart3: "#525252",
  chart4: "#404040",
  chart5: "#262626",
}

export const dark: Palette = {
  background: "#0a0a0a",
  foreground: "#fafafa",
  card: "#171717",
  cardForeground: "#fafafa",
  primary: "#e5e5e5",
  primaryForeground: "#171717",
  secondary: "#262626",
  secondaryForeground: "#fafafa",
  muted: "#262626",
  mutedForeground: "#a1a1a1",
  accent: "#262626",
  accentForeground: "#fafafa",
  destructive: "#ff6467",
  border: "rgba(255, 255, 255, 0.1)",
  input: "rgba(255, 255, 255, 0.15)",
  ring: "#737373",
  success: "#00bc7d",
  warning: "#fe9a00",
  info: "#51a2ff",
  chart1: "#d4d4d4",
  chart2: "#737373",
  chart3: "#525252",
  chart4: "#404040",
  chart5: "#262626",
}

/** The console radius scale (`--radius: 0.625rem` = 10 pt). */
export const radius = {
  sm: 6,
  md: 8,
  lg: 10,
  xl: 14,
  "2xl": 18,
  "3xl": 22,
  "4xl": 26,
  full: 9999,
} as const

/** Material 3 Expressive shape scale (dp). */
export const m3Shape = {
  extraSmall: 4,
  small: 8,
  medium: 12,
  large: 16,
  largeIncreased: 20,
  extraLarge: 28,
  extraLargeIncreased: 32,
  extraExtraLarge: 48,
  full: 9999,
} as const

/**
 * Material 3 Expressive motion springs for reanimated's `withSpring`: spatial
 * springs for movement and size, effects springs (no bounce) for color and
 * opacity. `damping` is the M3 damping ratio converted for a mass of 1
 * (2 * ratio * sqrt(stiffness)).
 */
export const m3Spring = {
  /** Damping ratio 0.6, stiffness 800. */
  fastSpatial: { stiffness: 800, damping: 34, mass: 1 },
  /** Damping ratio 0.8, stiffness 380. */
  defaultSpatial: { stiffness: 380, damping: 31, mass: 1 },
  /** Damping ratio 0.8, stiffness 200. */
  slowSpatial: { stiffness: 200, damping: 23, mass: 1 },
  /** Damping ratio 1, stiffness 3800. */
  fastEffects: { stiffness: 3800, damping: 123, mass: 1 },
  /** Damping ratio 1, stiffness 1600. */
  defaultEffects: { stiffness: 1600, damping: 80, mass: 1 },
} as const

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, "2xl": 32 } as const

/** Status tones shared by badges, tiles and progress bars. */
export type Tone = "neutral" | "info" | "success" | "warning" | "danger"

/** Returns `color` (hex `#rrggbb`) with the given opacity as `rgba()`. */
export function withAlpha(color: string, alpha: number): string {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color)
  if (!match) return color
  const [r, g, b] = match.slice(1).map((part) => parseInt(part, 16))
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

/** The foreground color of a tone. */
export function toneColor(palette: Palette, tone: Tone): string {
  switch (tone) {
    case "info":
      return palette.info
    case "success":
      return palette.success
    case "warning":
      return palette.warning
    case "danger":
      return palette.destructive
    default:
      return palette.mutedForeground
  }
}

/** A tinted container color for a tone (badges, tonal surfaces). */
export function toneContainer(palette: Palette, tone: Tone): string {
  return tone === "neutral"
    ? palette.muted
    : withAlpha(toneColor(palette, tone), 0.14)
}

export type Theme = {
  scheme: "light" | "dark"
  colors: Palette
  radius: typeof radius
  spacing: typeof spacing
}

/** The opngw theme for the current system color scheme. */
export function useTheme(): Theme {
  const scheme = useColorScheme() === "dark" ? "dark" : "light"
  return {
    scheme,
    colors: scheme === "dark" ? dark : light,
    radius,
    spacing,
  }
}
