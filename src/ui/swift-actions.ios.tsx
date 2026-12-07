import { Button, ContextMenu, SwipeActions } from '@expo/ui/swift-ui';
import { labelStyle, tint } from '@expo/ui/swift-ui/modifiers';
import type { ReactElement } from 'react';

import { system } from './kit/internal/apple';
import type { RowAction } from './types';

/**
 * Wraps a SwiftUI row in the system's context menu (destructive actions last) and trailing swipe
 * actions, which show only their symbol (the label stays for VoiceOver).
 */
export function withNativeActions(row: ReactElement, menu: RowAction[], swipe: RowAction[]) {
  const ordered = [...menu.filter((a) => !a.destructive), ...menu.filter((a) => a.destructive)];
  return (
    <SwipeActions>
      <ContextMenu>
        <ContextMenu.Items>
          {ordered.map((action) => (
            <ActionButton key={action.label} action={action} />
          ))}
        </ContextMenu.Items>
        <ContextMenu.Trigger>{row}</ContextMenu.Trigger>
      </ContextMenu>
      <SwipeActions.Actions edge="trailing">
        {swipe.map((action) => (
          <ActionButton key={action.label} action={action} swipe />
        ))}
      </SwipeActions.Actions>
    </SwipeActions>
  );
}

function ActionButton({ action, swipe }: { action: RowAction; swipe?: boolean }) {
  return (
    <Button
      label={action.label}
      systemImage={action.icon?.sf}
      role={action.destructive ? 'destructive' : 'default'}
      onPress={action.onPress}
      modifiers={
        swipe
          ? [
              labelStyle('iconOnly'),
              ...(action.destructive ? [] : [tint(action.tint ?? system.orange)]),
            ]
          : []
      }
    />
  );
}
