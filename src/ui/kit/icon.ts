import type { AndroidSymbol, SFSymbol } from "expo-symbols"
import type { ColorValue } from "react-native"

/** An SF Symbol on iOS and a Material Symbol on Android and the web. */
export type Icon = {
  sf: SFSymbol
  md: AndroidSymbol
}

/** Props of the internal symbol renderers. */
export type SymbolProps = {
  icon: Icon
  size?: number
  color?: ColorValue
}
