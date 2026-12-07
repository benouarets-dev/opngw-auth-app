import * as Haptics from 'expo-haptics';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform, PlatformColor, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Challenge } from '@/lib/challenges';
import { formatDateTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import { canConfirmWithBiometrics, confirmWithBiometrics } from '@/lib/lock';

import { Button, DetailList, Gauge } from './kit';
import { Empty } from './native';

const color = (ios: string, android: string) =>
  Platform.OS === 'ios' ? PlatformColor(ios) : PlatformColor(android);
const label = color('labelColor', '?android:attr/textColorPrimary');
const secondary = color('secondaryLabelColor', '?android:attr/textColorSecondary');
const fill = color('secondarySystemGroupedBackground', '?android:attr/colorBackgroundFloating');
const red = color('systemRed', '@android:color/holo_red_dark');

/** From here on the countdown turns red. */
const HURRY = 20;

/** Seconds until `expires` (ISO), counted down every second; 0 once passed, null before. */
export function useSecondsLeft(expires: string | null): number | null {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!expires) return;
    const update = () => setLeft(Math.max(0, Math.ceil((Date.parse(expires) - Date.now()) / 1000)));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [expires]);
  return left;
}

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export interface ChallengeViewProps {
  /** The console the sign-in is for, shown as its host. */
  origin: string;
  load: () => Promise<Challenge>;
  approve: (number: number) => Promise<{ status: Challenge['status'] }>;
  deny: (report: boolean) => Promise<void>;
  /** Closes the screen once it is answered. */
  done: () => void;
}

type State =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'open'; challenge: Challenge }
  | { kind: 'answered'; result: 'approved' | 'denied' | 'expired' | 'wrong' };

/**
 * A sign-in waiting for confirmation: where it comes from, the number choice (the browser shows one
 * of them), Face ID, and the answer. Unknown, expired and already answered sign-ins say so.
 */
export function ChallengeView({ origin, load, approve, deny, done }: ChallengeViewProps) {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [busy, setBusy] = useState(false);
  const open = state.kind === 'open' ? state.challenge : null;
  const left = useSecondsLeft(open?.expires_at ?? null);
  const total = open
    ? Math.max(1, (Date.parse(open.expires_at) - Date.parse(open.created_at)) / 1000)
    : 1;
  // Expired while open: the choice is locked and the screen says so (the server refuses it too).
  const expired = open !== null && left === 0;

  useEffect(() => {
    load()
      .then((challenge) =>
        setState(
          challenge.status === 'pending' && Date.parse(challenge.expires_at) > Date.now()
            ? { kind: 'open', challenge }
            : {
                kind: 'answered',
                result: challenge.status === 'approved' ? 'approved' : 'expired',
              }
        )
      )
      .catch((error: unknown) =>
        setState({
          kind: 'error',
          message: error instanceof Error ? error.message : String(error),
        })
      );
    // Loaded once per screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function choose(number: number) {
    if (busy || expired) return;
    if (canConfirmWithBiometrics() && !(await confirmWithBiometrics(t('challenge.prompt')))) return;
    setBusy(true);
    try {
      const { status } = await approve(number);
      void Haptics.notificationAsync(
        status === 'approved'
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Error
      );
      setState({
        kind: 'answered',
        result: status === 'approved' ? 'approved' : status === 'expired' ? 'expired' : 'wrong',
      });
    } catch (error) {
      Alert.alert(t('common.error'), error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  async function refuse(report: boolean) {
    setBusy(true);
    try {
      await deny(report);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      setState({ kind: 'answered', result: 'denied' });
    } catch (error) {
      Alert.alert(t('common.error'), error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  function confirmReport() {
    Alert.alert(t('challenge.reportConfirm'), t('challenge.reportHint'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('challenge.report'), style: 'destructive', onPress: () => void refuse(true) },
    ]);
  }

  // The sheet takes the height of its content, so every state has a size of its own.
  if (state.kind === 'loading') return <View style={styles.state} />;
  if (state.kind === 'error') {
    return (
      <View style={styles.state}>
        <Empty
          title={t('challenge.unavailable')}
          description={state.message}
          icon={{ sf: 'exclamationmark.triangle', md: 'warning' }}
          action={{ label: t('common.close'), onPress: done }}
        />
      </View>
    );
  }
  if (state.kind === 'answered') {
    const look = {
      approved: { title: t('challenge.approved'), sf: 'checkmark.shield', md: 'verified_user' },
      denied: { title: t('challenge.denied'), sf: 'xmark.shield', md: 'gpp_bad' },
      expired: { title: t('challenge.expired'), sf: 'clock.badge.xmark', md: 'timer_off' },
      wrong: { title: t('challenge.wrong'), sf: 'xmark.shield', md: 'gpp_bad' },
    }[state.result];
    return (
      <View style={styles.state}>
        <Empty
          title={look.title}
          description={state.result === 'wrong' ? t('challenge.wrongHint') : undefined}
          icon={{ sf: look.sf as 'checkmark.shield', md: look.md as 'verified_user' }}
          action={{ label: t('common.close'), onPress: done }}
        />
      </View>
    );
  }

  const { challenge } = state;
  const where = [challenge.client.browser, challenge.client.os].filter(Boolean).join(' · ');
  const hurry = expired || (left ?? 99) <= HURRY;
  return (
    <>
      {expired ? null : (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Menu title={t('challenge.denyMenu')} tintColor={red} disabled={busy}>
            <Stack.Toolbar.Label>{t('challenge.deny')}</Stack.Toolbar.Label>
            <Stack.Toolbar.MenuAction
              icon="xmark.circle"
              destructive
              onPress={() => void refuse(false)}>
              {t('challenge.deny')}
            </Stack.Toolbar.MenuAction>
            <Stack.Toolbar.MenuAction
              icon="exclamationmark.shield"
              destructive
              subtitle={t('challenge.notMeHint')}
              onPress={confirmReport}>
              {t('challenge.notMe')}
            </Stack.Toolbar.MenuAction>
          </Stack.Toolbar.Menu>
        </Stack.Toolbar>
      )}
      <View style={styles.page}>
        <View style={styles.origin}>
          <Text style={styles.heading} accessibilityRole="header">
            {t('challenge.heading')}
          </Text>
          <Text style={styles.sub}>
            {t('challenge.sub', challenge.account, origin.replace(/^https?:\/\//, ''))}
          </Text>
          <DetailList
            items={[
              ...(challenge.client.location
                ? [{ label: t('challenge.location'), value: challenge.client.location }]
                : []),
              ...(where ? [{ label: t('challenge.device'), value: where }] : []),
              ...(challenge.client.ip
                ? [{ label: t('challenge.ip'), value: challenge.client.ip, mono: true }]
                : []),
              { label: t('challenge.time'), value: formatDateTime(challenge.created_at) },
            ]}
          />
        </View>

        <View style={styles.choice}>
          <Gauge
            value={Math.min(1, (left ?? total) / total)}
            valueLabel={clock(left ?? 0)}
            tone={hurry ? 'danger' : 'info'}
            size={64}
            accessibilityLabel={
              expired ? t('challenge.expiredNow') : t('challenge.expiresIn', clock(left ?? 0))
            }
          />
          <Text style={[styles.question, expired && { color: red }]}>
            {expired ? t('challenge.expiredHint') : t('challenge.question')}
          </Text>
          <View style={styles.numbers}>
            {challenge.numbers.map((number) => (
              <Pressable
                key={number}
                disabled={busy || expired}
                onPress={() => void choose(number)}
                accessibilityRole="button"
                accessibilityState={{ disabled: busy || expired }}
                accessibilityLabel={t('challenge.choose', String(number))}
                style={({ pressed }) => [
                  styles.number,
                  { opacity: expired ? 0.3 : pressed || busy ? 0.5 : 1 },
                ]}>
                <Text style={styles.numberText}>{number}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {expired ? (
          <View style={styles.actions}>
            <Button label={t('common.close')} variant="tonal" onPress={done} fullWidth />
          </View>
        ) : null}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28, gap: 20 },
  state: { height: 380 },
  origin: { gap: 8 },
  heading: { fontSize: 22, fontWeight: '700', color: label, textAlign: 'center' },
  sub: { fontSize: 16, color: secondary, textAlign: 'center', marginBottom: 4 },
  choice: { alignItems: 'center', gap: 12 },
  question: { fontSize: 17, fontWeight: '600', color: label, textAlign: 'center' },
  numbers: { flexDirection: 'row', justifyContent: 'center', gap: 14 },
  number: {
    width: 92,
    height: 92,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: { fontSize: 38, fontWeight: '700', color: label, fontVariant: ['tabular-nums'] },
  actions: {},
});
