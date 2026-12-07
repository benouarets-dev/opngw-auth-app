import type { RowAction } from './types';

export interface NativeCodeRowProps {
  /** Shown in the icon, and the colour of its circle. */
  initials: string;
  color: string;
  title: string;
  subtitle?: string;
  /** The code as shown (grouped), or a placeholder. */
  code: string;
  /** Share of the period still left, 0–1: the ring around the icon. */
  left: number;
  /** `soon` orange, `last` red: the code is about to change. */
  phase: 'normal' | 'soon' | 'last';
  onPress: () => void;
  menu: RowAction[];
  swipe: RowAction[];
  accessibilityLabel: string;
  accessibilityHint?: string;
}
