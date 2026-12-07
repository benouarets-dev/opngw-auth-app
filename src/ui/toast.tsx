import { useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';

import { Toast, type Icon, type Tone } from './kit';

// App-wide confirmations ("Sent", "Copied") as the kit's Toast: `toast()` from anywhere, shown by
// the one <ToastHost /> in the root layout, so a toast survives a sheet that closes right after.

interface Shown {
  id: number;
  message: string;
  tone: Tone;
  icon?: Icon;
}

const ICONS: Partial<Record<Tone, Icon>> = {
  success: { sf: 'checkmark.circle.fill', md: 'check_circle' },
  info: { sf: 'info.circle.fill', md: 'info' },
  warning: { sf: 'exclamationmark.triangle.fill', md: 'warning' },
  danger: { sf: 'xmark.octagon.fill', md: 'error' },
};

let current: Shown | null = null;
let next = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

/** Shows a short confirmation at the bottom; a newer toast replaces an older one. */
export function toast(message: string, tone: Tone = 'success') {
  current = { id: next++, message, tone, icon: ICONS[tone] };
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Renders the current toast above the tab bar; place it once, after the root navigator. */
export function ToastHost() {
  const shown = useSyncExternalStore(subscribe, () => current);
  if (!shown) return null;
  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { bottom: 64 }]}>
      <Toast
        key={shown.id}
        visible
        message={shown.message}
        tone={shown.tone}
        icon={shown.icon}
        onHide={() => {
          if (current?.id === shown.id) {
            current = null;
            emit();
          }
        }}
      />
    </View>
  );
}
