import {
  Button,
  ContextMenu,
  Gauge,
  HStack,
  Spacer,
  SwipeActions,
  Text,
  VStack,
  ZStack,
} from '@expo/ui/swift-ui';
import {
  Animation,
  accessibilityElement,
  accessibilityHint as a11yHint,
  accessibilityLabel as a11yLabel,
  animation,
  background,
  buttonStyle,
  contentShape,
  font,
  foregroundStyle,
  frame,
  gaugeStyle,
  lineLimit,
  monospacedDigit,
  shapes,
  tint,
} from '@expo/ui/swift-ui/modifiers';

import { SwiftUIRoot, system } from './kit/internal/apple';
import type { NativeCodeRowProps } from './swift-code-row.types';
import type { RowAction } from './types';

const RING = { normal: system.blue, soon: system.orange, last: system.red };

/**
 * A code as a SwiftUI list row: the service's initials in a circle with the system's circular
 * capacity gauge right around it (the time left, easing from second to second), name and account,
 * the code on the trailing edge. A plain button (the list highlights it), with the system's
 * context menu and swipe actions.
 */
export function NativeCodeRow({
  initials,
  color,
  title,
  subtitle,
  code,
  left,
  phase,
  onPress,
  menu,
  swipe,
  accessibilityLabel,
  accessibilityHint,
}: NativeCodeRowProps) {
  const ringColor = RING[phase];
  const content = (
    <HStack
      spacing={12}
      modifiers={[
        contentShape(shapes.rectangle()),
        accessibilityElement('combine'),
        a11yLabel(accessibilityLabel),
        ...(accessibilityHint ? [a11yHint(accessibilityHint)] : []),
      ]}>
      <ZStack modifiers={[frame({ width: 46, height: 46 })]}>
        <Gauge
          value={left}
          modifiers={[
            gaugeStyle('circularCapacity'),
            tint(ringColor),
            frame({ width: 46, height: 46 }),
            animation(Animation.linear({ duration: 1 }), left),
          ]}>
          <Text> </Text>
        </Gauge>
        <Text
          modifiers={[
            font({ size: 14, weight: 'semibold', design: 'rounded' }),
            foregroundStyle(system.white),
            frame({ width: 34, height: 34 }),
            background(color, shapes.circle()),
          ]}>
          {initials}
        </Text>
      </ZStack>
      <VStack alignment="leading" spacing={2}>
        <Text
          modifiers={[font({ textStyle: 'body' }), lineLimit(1), foregroundStyle(system.label)]}>
          {title}
        </Text>
        {subtitle ? (
          <Text
            modifiers={[
              font({ textStyle: 'footnote' }),
              lineLimit(1),
              foregroundStyle(system.secondaryLabel),
            ]}>
            {subtitle}
          </Text>
        ) : null}
      </VStack>
      <Spacer minLength={8} />
      <Text
        modifiers={[
          font({ textStyle: 'title3', weight: 'semibold', design: 'rounded' }),
          monospacedDigit(),
          lineLimit(1),
          foregroundStyle(phase === 'normal' ? system.label : ringColor),
        ]}>
        {code}
      </Text>
    </HStack>
  );

  const ordered = [...menu.filter((a) => !a.destructive), ...menu.filter((a) => a.destructive)];
  return (
    <SwiftUIRoot>
      <SwipeActions>
        <ContextMenu>
          <ContextMenu.Items>
            {ordered.map((action) => (
              <ActionButton key={action.label} action={action} />
            ))}
          </ContextMenu.Items>
          <ContextMenu.Trigger>
            <Button onPress={onPress} modifiers={[buttonStyle('plain')]}>
              {content}
            </Button>
          </ContextMenu.Trigger>
        </ContextMenu>
        <SwipeActions.Actions edge="trailing">
          {swipe.map((action) => (
            <ActionButton key={action.label} action={action} tinted />
          ))}
        </SwipeActions.Actions>
      </SwipeActions>
    </SwiftUIRoot>
  );
}

function ActionButton({ action, tinted }: { action: RowAction; tinted?: boolean }) {
  return (
    <Button
      label={action.label}
      systemImage={action.icon?.sf}
      role={action.destructive ? 'destructive' : 'default'}
      onPress={action.onPress}
      modifiers={tinted && !action.destructive ? [tint(system.orange)] : []}
    />
  );
}
