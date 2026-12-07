import { ProgressView, Text, VStack } from "@expo/ui/swift-ui"
import { font, foregroundStyle, progressViewStyle } from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot, system } from "./internal/apple"
import type { LoadingStateProps } from "./loading-state.types"

/** The system spinner (`ProgressView`) with an optional caption. */
export function LoadingState({ label, fill }: LoadingStateProps) {
  return (
    <SwiftUIRoot fill={fill} style={fill ? { flex: 1 } : undefined}>
      <VStack spacing={10}>
        <ProgressView modifiers={[progressViewStyle("circular")]} />
        {label ? (
          <Text modifiers={[font({ textStyle: "subheadline" }), foregroundStyle(system.secondaryLabel)]}>
            {label}
          </Text>
        ) : null}
      </VStack>
    </SwiftUIRoot>
  )
}
