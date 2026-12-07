import { Host } from "@expo/ui/swift-ui"
import type { ReactNode } from "react"
import {
  type ColorValue,
  DynamicColorIOS,
  PlatformColor,
  type StyleProp,
  type ViewStyle,
} from "react-native"

import type { Tone } from "../theme"
import { NativeTreeProvider, useNativeTree } from "./tree"

/**
 * Apple's semantic UIKit colours (iOS only). They adapt to light and dark mode, high contrast and
 * the vibrancy of Liquid Glass, which the opngw hex palette cannot.
 */
export const system = {
  label: PlatformColor("label"),
  secondaryLabel: PlatformColor("secondaryLabel"),
  tertiaryLabel: PlatformColor("tertiaryLabel"),
  separator: PlatformColor("separator"),
  groupedBackground: PlatformColor("systemGroupedBackground"),
  secondaryGroupedBackground: PlatformColor("secondarySystemGroupedBackground"),
  tertiaryFill: PlatformColor("tertiarySystemFill"),
  blue: PlatformColor("systemBlue"),
  red: PlatformColor("systemRed"),
  green: PlatformColor("systemGreen"),
  orange: PlatformColor("systemOrange"),
  gray: PlatformColor("systemGray"),
  white: PlatformColor("white"),
} as const

/** The system colour of a tone. */
export function toneSystemColor(tone: Tone): ColorValue {
  switch (tone) {
    case "info":
      return system.blue
    case "success":
      return system.green
    case "warning":
      return system.orange
    case "danger":
      return system.red
    default:
      return system.gray
  }
}

// The system colours of iOS 26 (light, dark), for the translucent tone fills: a PlatformColor
// cannot carry an opacity, so the fills are dynamic colours with the alpha baked in.
const TONE_RGB: Record<Tone, [string, string]> = {
  neutral: ["8e8e93", "8e8e93"],
  info: ["0088ff", "0091ff"],
  success: ["34c759", "30d158"],
  warning: ["ff8d28", "ff9230"],
  danger: ["ff383c", "ff4245"],
}

/** A tone's system colour at about 15 % (light) and 22 % (dark) opacity, like `.opacity(0.15)`. */
export function toneFill(tone: Tone): ColorValue {
  const [light, dark] = TONE_RGB[tone]
  return DynamicColorIOS({ light: `#${light}26`, dark: `#${dark}38` })
}

/**
 * Renders SwiftUI children: inside a kit SwiftUI tree (a `ListScreen` row) as they are, anywhere
 * else in a `Host` that sizes to them.
 */
export function SwiftUIRoot({
  children,
  style,
  hug,
  fill,
}: {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  /** Hug the content on both axes instead of filling the width. */
  hug?: boolean
  /** Take the size the style gives the host (e.g. `flex: 1`) instead of the content's. */
  fill?: boolean
}) {
  const tree = useNativeTree()
  if (tree === "swiftui") return <>{children}</>
  return (
    <Host matchContents={fill ? undefined : hug ? true : { vertical: true }} style={style}>
      <NativeTreeProvider tree="swiftui">{children}</NativeTreeProvider>
    </Host>
  )
}
