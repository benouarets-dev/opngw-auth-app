import { Button, Menu } from '@expo/ui/swift-ui';
import {
  accessibilityLabel as a11yLabel,
  buttonBorderShape,
  buttonStyle,
  controlSize,
  labelStyle,
} from '@expo/ui/swift-ui/modifiers';

import { SwiftUIRoot } from './kit/internal/apple';
import type { IconMenuProps } from './icon-menu.types';

/**
 * A SwiftUI `Menu` as a round glass button that shows only its symbol (the label is read by
 * VoiceOver); destructive actions last.
 */
export function IconMenu({ label, icon, items }: IconMenuProps) {
  const ordered = [...items.filter((i) => !i.destructive), ...items.filter((i) => i.destructive)];
  return (
    <SwiftUIRoot hug>
      <Menu
        label={label}
        systemImage={icon.sf}
        modifiers={[
          labelStyle('iconOnly'),
          buttonStyle('glass'),
          buttonBorderShape('circle'),
          // The system's size for bar buttons (as tall as the back and info buttons).
          controlSize('large'),
          a11yLabel(label),
        ]}>
        {ordered.map((item) => (
          <Button
            key={item.label}
            label={item.label}
            systemImage={item.icon?.sf}
            role={item.destructive ? 'destructive' : 'default'}
            onPress={item.onPress}
          />
        ))}
      </Menu>
    </SwiftUIRoot>
  );
}
