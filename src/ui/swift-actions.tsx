import type { ReactElement } from 'react';

import type { RowAction } from './types';

// Android and the type check: the kit's rows bring their own menus; the row stays as it is.
export function withNativeActions(row: ReactElement, _menu: RowAction[], _swipe: RowAction[]) {
  return row;
}
