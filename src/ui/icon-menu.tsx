import { MenuButton } from './kit';
import type { IconMenuProps } from './icon-menu.types';

// Android and the type check: the kit's menu button; iOS shows only the symbol (icon-menu.ios.tsx).
export function IconMenu({ label, icon, items }: IconMenuProps) {
  return <MenuButton label={label} icon={{ sf: icon.sf, md: icon.md }} items={items} />;
}
