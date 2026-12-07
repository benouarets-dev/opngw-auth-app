import { Platform, PlatformColor, type ColorValue } from 'react-native';

// The app's look: system colors (so light and dark follow the device) and the token-display face
// for codes.

const system = (ios: string, android: string): ColorValue =>
  Platform.OS === 'ios' ? PlatformColor(ios) : PlatformColor(android);

export const ink = system('labelColor', '?android:attr/textColorPrimary');
export const muted = system('secondaryLabelColor', '?android:attr/textColorSecondary');
export const faint = system('tertiaryLabelColor', '?android:attr/textColorTertiary');
export const danger = system('systemRed', '@android:color/holo_red_dark');

/** Codes are set like a token's display: monospaced, wide, with tabular digits. */
export const codeFace = Platform.select({ ios: 'Menlo', default: 'monospace' });
