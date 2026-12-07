import { createContext, useContext, type ReactNode } from "react"

/** The native UI tree a component renders into: SwiftUI, Jetpack Compose or React Native views. */
export type NativeTree = "swiftui" | "compose" | null

const TreeContext = createContext<NativeTree>(null)

/**
 * Marks the React children as part of a SwiftUI or Compose tree (set by the kit's hosts), or as
 * React Native views again (`null`, inside an `RNHostView`). Components read it to skip their own
 * `Host` inside a native tree, e.g. a `MetricTile` that is a row of a `ListScreen`.
 */
export function NativeTreeProvider({ tree, children }: { tree: NativeTree; children: ReactNode }) {
  return <TreeContext.Provider value={tree}>{children}</TreeContext.Provider>
}

/** The native tree the caller renders into. */
export function useNativeTree(): NativeTree {
  return useContext(TreeContext)
}
