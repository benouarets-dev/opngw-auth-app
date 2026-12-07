import { Button, ContentUnavailableView, Image, Text, VStack } from "@expo/ui/swift-ui"
import {
  buttonStyle,
  controlSize,
  font,
  foregroundStyle,
  frame,
  multilineTextAlignment,
  padding,
} from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot, system } from "./internal/apple"
import { EMPTY_ICON, type EmptyStateProps } from "./empty-state.types"

/** SwiftUI's `ContentUnavailableView` with a prominent glass action in the accent colour. */
export function EmptyState({
  icon = EMPTY_ICON,
  title = "Nothing here yet",
  description,
  actionLabel = "Create",
  onAction,
  fill,
  compact,
}: EmptyStateProps) {
  if (compact) {
    return (
      <SwiftUIRoot>
        <VStack spacing={6} modifiers={[frame({ maxWidth: Infinity }), padding({ vertical: 12 })]}>
          <Image systemName={icon.sf} modifiers={[font({ textStyle: "title2" }), foregroundStyle(system.secondaryLabel)]} />
          <Text modifiers={[font({ textStyle: "subheadline", weight: "semibold" })]}>{title}</Text>
          {description ? (
            <Text modifiers={[font({ textStyle: "footnote" }), foregroundStyle(system.secondaryLabel), multilineTextAlignment("center")]}>{description}</Text>
          ) : null}
          {onAction ? <Button label={actionLabel} onPress={onAction} modifiers={[buttonStyle("bordered"), controlSize("small")]} /> : null}
        </VStack>
      </SwiftUIRoot>
    )
  }
  return (
    <SwiftUIRoot fill={fill} style={fill ? { flex: 1 } : undefined}>
      <ContentUnavailableView
        title={title}
        systemImage={icon.sf}
        description={description || undefined}
        actions={
          onAction ? (
            <Button
              label={actionLabel}
              onPress={onAction}
              modifiers={[buttonStyle("glassProminent"), controlSize("large")]}
            />
          ) : undefined
        }
      />
    </SwiftUIRoot>
  )
}
