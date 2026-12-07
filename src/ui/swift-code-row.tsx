import { ListRow } from './kit';
import type { NativeCodeRowProps } from './swift-code-row.types';

// Android and the type check: the kit's row (initials, code as the value). iOS draws the ring
// around the icon natively (swift-code-row.ios.tsx).

export function NativeCodeRow({
  title,
  subtitle,
  code,
  phase,
  onPress,
  menu,
  swipe,
  accessibilityLabel,
  accessibilityHint,
}: NativeCodeRowProps) {
  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      avatar={title}
      value={code}
      valueColor={phase === 'last' ? '#FF3B30' : phase === 'soon' ? '#FF9F0A' : undefined}
      onPress={onPress}
      menu={menu}
      swipeActions={swipe}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
    />
  );
}
