import { Button, HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  accessibilityElement,
  background,
  badge as badgeModifier,
  buttonStyle,
  contentShape,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  shapes,
  truncationMode,
} from '@expo/ui/swift-ui/modifiers';

import { SwiftUIRoot, system } from './kit/internal/apple';
import { withNativeActions } from './swift-actions';
import type { NativeConnectionRowProps } from './swift-connection-row.types';

/** The size of the leading icon, the same as the code rows' ring. */
const ICON = 36;

/**
 * An opngw account as a SwiftUI list row: the shield on the brand's black tile, the account and
 * its status, a badge when something waits, a disclosure chevron; the system's context menu and
 * icon-only swipe actions.
 */
export function NativeConnectionRow({
  title,
  subtitle,
  attention,
  badge,
  onPress,
  menu,
  swipe,
}: NativeConnectionRowProps) {
  const content = (
    <HStack
      spacing={12}
      modifiers={[
        contentShape(shapes.rectangle()),
        accessibilityElement('combine'),
        ...(badge ? [badgeModifier(badge)] : []),
      ]}>
      <Image
        systemName="checkmark.shield.fill"
        modifiers={[
          font({ size: 18, weight: 'semibold' }),
          foregroundStyle(system.white),
          frame({ width: ICON, height: ICON }),
          background('#0C0E12', shapes.roundedRectangle({ cornerRadius: 9 })),
        ]}
      />
      <VStack alignment="leading" spacing={2}>
        <Text
          modifiers={[
            font({ textStyle: 'body' }),
            lineLimit(1),
            truncationMode('middle'),
            foregroundStyle(system.label),
          ]}>
          {title}
        </Text>
        <Text
          modifiers={[
            font({ textStyle: 'footnote' }),
            lineLimit(2),
            foregroundStyle(attention ? system.blue : system.secondaryLabel),
          ]}>
          {subtitle}
        </Text>
      </VStack>
      <Spacer minLength={8} />
      <Image
        systemName="chevron.right"
        modifiers={[
          font({ textStyle: 'footnote', weight: 'semibold' }),
          foregroundStyle(system.tertiaryLabel),
        ]}
      />
    </HStack>
  );
  return (
    <SwiftUIRoot>
      {withNativeActions(
        <Button onPress={onPress} modifiers={[buttonStyle('plain')]}>
          {content}
        </Button>,
        menu,
        swipe
      )}
    </SwiftUIRoot>
  );
}
