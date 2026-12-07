import { DisclosureGroup } from "@expo/ui/swift-ui"
import { useState } from "react"

import type { DisclosureProps } from "./disclosure.types"
import { SwiftUIRoot } from "./internal/apple"

/** A SwiftUI `DisclosureGroup`: the title row with the system chevron, the content below. */
export function Disclosure({ title, children, defaultExpanded = false, onExpandedChange }: DisclosureProps) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  return (
    <SwiftUIRoot>
      <DisclosureGroup
        label={title}
        isExpanded={expanded}
        onIsExpandedChange={(next) => {
          setExpanded(next)
          onExpandedChange?.(next)
        }}
      >
        {children}
      </DisclosureGroup>
    </SwiftUIRoot>
  )
}
