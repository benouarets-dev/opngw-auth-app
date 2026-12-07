import { Host, RNHostView } from "@expo/ui/jetpack-compose"
import type { ReactNode } from "react"

import type { SymbolProps } from "../icon"
import { SymbolIcon } from "./symbol"
import { NativeTreeProvider, useNativeTree } from "./tree"

/** A Material Symbol placed inside a Jetpack Compose tree (Android only). */
export function ComposeSymbol(props: SymbolProps) {
  return (
    <RNHostView matchContents>
      <SymbolIcon {...props} />
    </RNHostView>
  )
}

/**
 * Renders Compose children: inside a kit Compose tree (a `ListScreen` row) as they are, anywhere
 * else in a `Host` that takes the width and sizes to the content's height.
 */
export function ComposeRoot({ children, hug }: { children: ReactNode; hug?: boolean }) {
  const tree = useNativeTree()
  if (tree === "compose") return <>{children}</>
  return (
    <Host matchContents={hug ? true : { vertical: true }} style={hug ? undefined : { width: "100%" }}>
      <NativeTreeProvider tree="compose">{children}</NativeTreeProvider>
    </Host>
  )
}
