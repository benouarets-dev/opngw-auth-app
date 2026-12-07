import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { t } from '@/lib/i18n';
import type { Connection } from '@/lib/opngw';

import { SymbolIcon } from './kit/internal/symbol';
import { opngw } from './look';

/**
 * A connected opngw account on the start screen, in the brand's black in light and dark: who it
 * is, which console, and whether sign-in requests reach this device. A waiting request turns the
 * status amber and a tap opens it; otherwise a tap opens the account.
 */
export function OpngwCard({
  connection,
  pending,
}: {
  connection: Connection;
  /** Id of the newest open sign-in request, if any. */
  pending: string | null;
}) {
  const host = connection.origin.replace(/^https?:\/\//, '');
  const status = pending
    ? { text: t('home.waiting'), color: opngw.waiting }
    : connection.push
      ? { text: t('home.ready'), color: opngw.live }
      : { text: t('home.noPush'), color: opngw.dim };

  function open() {
    if (pending) {
      router.push({ pathname: '/challenge', params: { origin: connection.origin, id: pending } });
    } else {
      router.push({ pathname: '/connection', params: { origin: connection.origin } });
    }
  }

  return (
    <Pressable
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel={`opngw, ${connection.email || host}, ${status.text}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.top}>
        <SymbolIcon
          icon={{ sf: 'checkmark.shield.fill', md: 'verified_user' }}
          size={18}
          color={opngw.text}
        />
        <Text style={styles.brand}>opngw</Text>
        <Text style={styles.host} numberOfLines={1}>
          {host}
        </Text>
      </View>
      <Text style={styles.email} numberOfLines={1}>
        {connection.email || host}
      </Text>
      <View style={styles.bottom}>
        <View style={[styles.dot, { backgroundColor: status.color }]} />
        <Text style={[styles.status, { color: pending ? opngw.waiting : opngw.dim }]}>
          {status.text}
        </Text>
        {pending ? (
          <View style={styles.action}>
            <Text style={styles.actionText}>{t('home.review')}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: opngw.surface,
    borderColor: opngw.edge,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 20,
    borderCurve: 'continuous',
    padding: 16,
    gap: 10,
  },
  pressed: { transform: [{ scale: 0.985 }], opacity: 0.9 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brand: { color: opngw.text, fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },
  host: { flex: 1, textAlign: 'right', color: opngw.dim, fontSize: 13 },
  email: { color: opngw.text, fontSize: 20, fontWeight: '600' },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  status: { flex: 1, fontSize: 14, fontWeight: '500' },
  action: {
    backgroundColor: opngw.waiting,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  actionText: { color: opngw.surface, fontSize: 14, fontWeight: '700' },
});
