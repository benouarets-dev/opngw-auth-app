import { SymbolView } from "expo-symbols"

import type { SymbolProps } from "../icon"

/**
 * An expo-symbols glyph: SF Symbol on iOS, Material Symbol elsewhere. Named SymbolIcon, never
 * Symbol: a module-level `Symbol` binding shadows the global, and the React Compiler emits
 * `Symbol.for(...)` in every compiled component.
 */
export function SymbolIcon({ icon, size = 20, color }: SymbolProps) {
  return (
    <SymbolView
      name={{ ios: icon.sf, android: icon.md, web: icon.md }}
      size={size}
      tintColor={color}
      accessible={false}
    />
  )
}
