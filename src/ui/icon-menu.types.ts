import type { Icon, RowAction } from './types';

export interface IconMenuProps {
  /** Read by VoiceOver; not shown. */
  label: string;
  icon: Icon;
  items: RowAction[];
}
