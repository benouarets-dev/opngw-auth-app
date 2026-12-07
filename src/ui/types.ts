import type { AndroidSymbol, SFSymbol } from 'expo-symbols';
import type { ReactNode } from 'react';
import type { ColorValue } from 'react-native';

import type { RowAction as KitRowAction } from './kit/list.types';

/** A row's menu or swipe action; `tint` colours it as a swipe action (iOS). */
export type RowAction = KitRowAction & { tint?: ColorValue };

// Props of the app's native building blocks. Each has an iOS implementation (SwiftUI through
// @expo/ui, Liquid Glass on iOS 26) and an Android one (Jetpack Compose, Material 3).

/** An SF Symbol on iOS and a Material Symbol on Android. */
export interface Icon {
  sf: SFSymbol;
  md: AndroidSymbol;
  color?: ColorValue;
}

export interface ScreenProps {
  children: ReactNode;
  onRefresh?: () => Promise<unknown>;
}

export interface SectionProps {
  title?: string;
  footer?: string;
  children: ReactNode;
}

export interface RowProps {
  title: string;
  subtitle?: string;
  /** Text on the trailing edge. */
  value?: string;
  valueColor?: ColorValue;
  icon?: Icon;
  /** A person's or team's name: initials in a circle instead of the icon. */
  avatar?: string;
  /** A count or short label on the trailing edge. */
  badge?: string | number;
  /** The icon white on a rounded tile filled with `icon.color` (Settings style). */
  tile?: boolean;
  onPress?: () => void;
  /** Shows a disclosure indicator (navigation rows). */
  chevron?: boolean;
  destructive?: boolean;
  /** Monospaced title (ids, image names). */
  mono?: boolean;
  /** Long-press actions: a context menu on iOS, a dropdown on Android. */
  menu?: RowAction[];
  /** Swipe actions from the trailing edge (iOS); in the long-press menu on Android. */
  swipeActions?: RowAction[];
}

export interface ToggleRowProps {
  title: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  /** A leading symbol, like the other rows of its section. */
  icon?: Icon;
}

export interface Stat {
  label: string;
  value: string;
  color?: ColorValue;
  /** Recent values, oldest first: a sparkline under the figure. */
  trend?: number[];
}

export interface GaugeItem {
  label: string;
  /** 0–1. */
  value: number;
  /** Shown in the ring, e.g. `99.8%`. */
  display: string;
  color?: ColorValue;
}

export interface GaugesProps {
  items: GaugeItem[];
}

export interface StatsProps {
  items: Stat[];
}

export interface ChartPoint {
  /** A Unix time in seconds (time series) or a label (categories). */
  x: number | string;
  y: number;
  /** Per-point color (bars, slices). */
  color?: ColorValue;
}

export interface ChartProps {
  /** Points oldest first for time series. */
  data: ChartPoint[];
  /** `area` (default) and `line` for time series, `bar` for counts, `donut` for shares. */
  type?: 'area' | 'line' | 'bar' | 'donut';
  color?: ColorValue;
  height?: number;
  /** A horizontal rule, e.g. the average. */
  reference?: number;
}

export interface EmptyProps {
  title: string;
  description?: string;
  icon: Icon;
  action?: { label: string; onPress: () => void };
}

export interface TextBlockProps {
  /** Shown monospaced and selectable (logs, messages). */
  text: string;
}
