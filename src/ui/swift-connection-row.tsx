import { ListRow } from './kit';
import type { NativeConnectionRowProps } from './swift-connection-row.types';

// Android and the type check: the kit's row; iOS draws its own (swift-connection-row.ios.tsx).
export function NativeConnectionRow({
  title,
  subtitle,
  badge,
  onPress,
  menu,
  swipe,
}: NativeConnectionRowProps) {
  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      icon={{ sf: 'checkmark.shield.fill', md: 'verified_user' }}
      iconColor="#0C0E12"
      iconTile
      badge={badge}
      chevron
      onPress={onPress}
      menu={menu}
      swipeActions={swipe}
    />
  );
}
