import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { t } from '@/lib/i18n';
import { canConfirmWithBiometrics, confirmWithBiometrics } from '@/lib/lock';
import {
  ApiError,
  activate,
  connectionTitle,
  forget,
  getConnection,
  type PushResult,
} from '@/lib/opngw';
import { cancelPairing, confirmPairing, getPairing, type Pairing } from '@/lib/pairing';
import { clock, useSecondsLeft } from '@/ui/challenge-view';
import { Button, Gauge } from '@/ui/kit';
import { ink, muted } from '@/ui/look';
import { Empty } from '@/ui/native';

type State =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'open'; pairing: Pairing }
  | { kind: 'active'; push: PushResult }
  | { kind: 'rejected' };

/** Pairings run out after ten minutes (the server's limit); the ring shows that span. */
const SPAN = 600;

/**
 * Confirms a new connection once (`/pairing?origin=…`): the console shows a number, the person taps
 * the same one here and confirms with Face ID. Only then does the connection become active and get
 * sign-in requests. A wrong number or ten minutes without an answer end the connection.
 */
export default function PairingScreen() {
  const { origin } = useLocalSearchParams<{ origin: string }>();
  const connection = origin ? getConnection(origin) : undefined;
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [busy, setBusy] = useState(false);
  const open = state.kind === 'open' ? state.pairing : null;
  const left = useSecondsLeft(open?.expires_at ?? null);
  const expired = open !== null && left === 0;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  async function settle(status: 'pending' | 'active' | 'rejected' | 'expired') {
    if (!origin) return;
    if (status === 'active') {
      setState({ kind: 'active', push: await activate(origin) });
    } else if (status !== 'pending') {
      await forget(origin);
      setState({ kind: 'rejected' });
    }
  }

  useEffect(() => {
    if (!connection) return;
    getPairing(connection)
      // No pairing (signed in through the browser) or already confirmed: active.
      .then((pairing) =>
        pairing?.status === 'pending' ? setState({ kind: 'open', pairing }) : void settle('active')
      )
      .catch((error: unknown) => {
        // A revoked session (401) has already been removed: the pairing is over.
        if (error instanceof ApiError && error.status === 401) setState({ kind: 'rejected' });
        else
          setState({
            kind: 'error',
            message: error instanceof Error ? error.message : String(error),
          });
      });
    // Loaded once per screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (expired && origin) {
      void forget(origin).then(() => setState({ kind: 'rejected' }));
    }
  }, [expired, origin]);

  async function choose(number: number) {
    if (!connection || busy || expired) return;
    if (canConfirmWithBiometrics() && !(await confirmWithBiometrics(t('pairing.prompt')))) return;
    setBusy(true);
    try {
      const { status } = await confirmPairing(connection, number);
      void Haptics.notificationAsync(
        status === 'active'
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Error
      );
      await settle(status);
    } catch (error) {
      // 401: the console revoked the session (rejected or expired before the answer arrived).
      if (error instanceof ApiError && error.status === 401) {
        await forget(connection.origin);
        setState({ kind: 'rejected' });
      } else {
        Alert.alert(t('common.error'), error instanceof Error ? error.message : String(error));
      }
    } finally {
      setBusy(false);
    }
  }

  if (state.kind === 'rejected' || (!connection && state.kind !== 'active')) {
    return (
      <Empty
        title={t('pairing.rejected')}
        description={t('pairing.rejectedHint')}
        icon={{ sf: 'xmark.shield', md: 'gpp_bad' }}
        action={{ label: t('common.close'), onPress: close }}
      />
    );
  }
  if (state.kind === 'active') {
    return (
      <Empty
        title={t('pairing.done')}
        description={state.push === 'ok' ? t('link.connectedHint') : t('push.unavailable')}
        icon={{ sf: 'checkmark.shield', md: 'verified_user' }}
        action={{ label: t('common.close'), onPress: close }}
      />
    );
  }
  if (state.kind === 'error') {
    return (
      <Empty
        title={t('connect.failed')}
        description={state.message}
        icon={{ sf: 'exclamationmark.triangle', md: 'warning' }}
        action={{ label: t('common.close'), onPress: close }}
      />
    );
  }
  if (state.kind === 'loading' || !connection) return <View style={styles.fill} />;

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.page}>
      <View style={styles.top}>
        <Text style={styles.heading} accessibilityRole="header">
          {t('pairing.heading')}
        </Text>
        <Text style={styles.sub}>
          {t(
            'pairing.sub',
            state.pairing.account || connectionTitle(connection),
            connection.origin.replace(/^https?:\/\//, '')
          )}
        </Text>
      </View>
      <View style={styles.choice}>
        <Gauge
          value={Math.min(1, (left ?? SPAN) / SPAN)}
          valueLabel={clock(left ?? 0)}
          tone={(left ?? SPAN) <= 60 ? 'danger' : 'info'}
          size={64}
          accessibilityLabel={t('challenge.expiresIn', clock(left ?? 0))}
        />
        <Text style={styles.question}>{t('pairing.question')}</Text>
        <View style={styles.numbers}>
          {state.pairing.numbers.map((number) => (
            <Pressable
              key={number}
              disabled={busy || expired}
              onPress={() => void choose(number)}
              accessibilityRole="button"
              accessibilityLabel={t('challenge.choose', String(number))}
              style={({ pressed }) => [styles.number, { opacity: pressed || busy ? 0.5 : 1 }]}>
              <Text style={styles.numberText}>{number}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.hint}>{t('pairing.hint')}</Text>
      </View>
      <View style={styles.actions}>
        <Button
          label={t('pairing.cancel')}
          variant="text"
          onPress={() =>
            Alert.alert(t('pairing.cancelConfirm'), undefined, [
              { text: t('common.cancel'), style: 'cancel' },
              {
                text: t('pairing.cancel'),
                style: 'destructive',
                onPress: async () => {
                  // Revoked at the console when it can be; forgotten here in any case.
                  await cancelPairing(connection);
                  await forget(connection.origin);
                  close();
                },
              },
            ])
          }
          fullWidth
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { padding: 20, gap: 28, flexGrow: 1 },
  top: { gap: 8 },
  heading: { fontSize: 26, fontWeight: '700', color: ink, textAlign: 'center', marginTop: 8 },
  sub: { fontSize: 16, color: muted, textAlign: 'center' },
  choice: { alignItems: 'center', gap: 14 },
  question: { fontSize: 17, fontWeight: '600', color: ink, textAlign: 'center' },
  numbers: { flexDirection: 'row', justifyContent: 'center', gap: 14 },
  number: {
    width: 92,
    height: 92,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(120,120,128,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: { fontSize: 38, fontWeight: '700', color: ink, fontVariant: ['tabular-nums'] },
  hint: { fontSize: 14, color: muted, textAlign: 'center', marginTop: 4 },
  actions: { marginTop: 'auto' },
});
