import type { RowAction } from './types';

export interface NativeConnectionRowProps {
  title: string;
  subtitle: string;
  /** Tinted when something waits for the person (a sign-in, a device to confirm). */
  attention: boolean;
  badge?: string;
  onPress: () => void;
  menu: RowAction[];
  swipe: RowAction[];
}
