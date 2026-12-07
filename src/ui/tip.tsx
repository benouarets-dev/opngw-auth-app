import { useTheme } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { t } from '@/lib/i18n';

import { SymbolIcon } from './kit/internal/symbol';
import { ink, muted } from './look';

// Help that stays out of the way: a card the person closes once (remembered on the device), or an
// info button in the navigation bar that explains a screen when asked.

const KEY = (id: string) => `auth.tip.${id}`;

/** Whether the tip `id` is still to be shown; `close()` hides it for good. */
export function useTip(id: string): { shown: boolean; close: () => void } {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    SecureStore.getItemAsync(KEY(id))
      .then((value) => setShown(value !== '1'))
      .catch(() => setShown(true));
  }, [id]);
  return {
    shown,
    close: () => {
      setShown(false);
      void SecureStore.setItemAsync(KEY(id), '1').catch(() => undefined);
    },
  };
}

/** A small card with a tip and a close button. */
export function Tip({ id, title, text }: { id: string; title: string; text: string }) {
  const tip = useTip(id);
  const { colors } = useTheme();
  if (!tip.shown) return null;
  return (
    <View style={[styles.card, { backgroundColor: colors.card }]} accessibilityRole="summary">
      <SymbolIcon icon={{ sf: 'lightbulb', md: 'lightbulb' }} size={20} color={colors.primary} />
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.text}>{text}</Text>
      </View>
      <Pressable
        onPress={tip.close}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={t('common.close')}>
        <SymbolIcon icon={{ sf: 'xmark', md: 'close' }} size={14} color={muted} />
      </Pressable>
    </View>
  );
}

/**
 * iOS refuses notifications for the app (turned off, or the question was declined once and is not
 * asked again): says so, with a way straight to the app's settings.
 */
export function askToAllowNotifications() {
  Alert.alert(t('push.deniedTitle'), t('push.denied'), [
    { text: t('common.cancel'), style: 'cancel' },
    { text: t('push.openSettings'), onPress: () => void Linking.openSettings() },
  ]);
}

/** Shows a screen's explanation, for an info button in the navigation bar. */
export function showInfo(title: string, text: string) {
  Alert.alert(title, text);
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: 16,
    borderCurve: 'continuous',
    padding: 14,
    marginHorizontal: 16,
  },
  body: { flex: 1, gap: 2 },
  title: { fontSize: 15, fontWeight: '600', color: ink },
  text: { fontSize: 14, color: muted, lineHeight: 19 },
});
