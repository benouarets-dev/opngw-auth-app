import { Platform, PlatformColor, type ColorValue } from 'react-native';

// The app's look: system colors (so light and dark follow the device), the token-display face for
// codes, and a fixed hue per service for its monogram.

const system = (ios: string, android: string): ColorValue =>
  Platform.OS === 'ios' ? PlatformColor(ios) : PlatformColor(android);

export const ink = system('labelColor', '?android:attr/textColorPrimary');
export const muted = system('secondaryLabelColor', '?android:attr/textColorSecondary');
export const faint = system('tertiaryLabelColor', '?android:attr/textColorTertiary');
export const card = system(
  'secondarySystemGroupedBackground',
  '?android:attr/colorBackgroundFloating'
);
export const well = system('tertiarySystemFill', '@android:color/darker_gray');
export const tint = system('systemBlue', '@android:color/holo_blue_dark');
export const danger = system('systemRed', '@android:color/holo_red_dark');
export const positive = system('systemGreen', '@android:color/holo_green_dark');
export const caution = system('systemOrange', '@android:color/holo_orange_dark');

/** Codes are set like a token's display: monospaced, wide, with tabular digits. */
export const codeFace = Platform.select({ ios: 'Menlo', default: 'monospace' });

/** The opngw card is the same in light and dark: the brand's black. */
export const opngw = {
  surface: '#0C0E12',
  edge: 'rgba(255,255,255,0.10)',
  text: '#F4F5F7',
  dim: 'rgba(244,245,247,0.62)',
  live: '#4ADE80',
  waiting: '#FBBF24',
};

// Muted hues that read on both backgrounds with white initials.
const HUES = [
  '#3B6FD9',
  '#2E9A6B',
  '#C2553A',
  '#8B5CD6',
  '#C7831A',
  '#1F8FA3',
  '#C43D7A',
  '#56657D',
];

/** A service's monogram: one or two initials and a hue that stays the same for that name. */
export function monogram(name: string): { initials: string; color: string } {
  const words = name
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean);
  const initials = words.length > 1 ? `${words[0][0]}${words[1][0]}` : (words[0]?.[0] ?? '?');
  let hash = 0;
  for (const char of name.toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return { initials: initials.toUpperCase(), color: HUES[hash % HUES.length] };
}
