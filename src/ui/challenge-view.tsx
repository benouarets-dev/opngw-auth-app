import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Alert, Platform, PlatformColor, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Challenge } from '@/lib/challenges';
import { formatDateTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import { canConfirmWithBiometrics, confirmWithBiometrics } from '@/lib/lock';

import { IconMenu } from './icon-menu';
import type { Icon } from './kit/icon';
import { SymbolIcon } from './kit/internal/symbol';
import { Button, Gauge } from './kit';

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
  /** With a number (another device) or, in `sameDevice`, without one (the link proves the device). */
  approve: (number?: number) => Promise<{ status: Challenge['status'] }>;
  /**
   * Opened from the browser on this device (a sign-in here): asks only Yes or No, no number to
   * match, as the link already shows it is this device's own sign-in.
   */
  sameDevice?: boolean;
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
export function ChallengeView({
  origin,
  load,
  approve,
  deny,
  done,
  sameDevice = false,
}: ChallengeViewProps) {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [busy, setBusy] = useState(false);
  // The console found the approval did not come from the waiting browser's device: numbers then.
  const [byNumber, setByNumber] = useState(!sameDevice);
  const insets = useSafeAreaInsets();

  // An approved sign-in needs nothing more: the result shows briefly, then the sheet closes.
  const approved = state.kind === 'answered' && state.result === 'approved';
  useEffect(() => {
    if (!approved) return;
    const timer = setTimeout(done, 1600);
    return () => clearTimeout(timer);
  }, [approved, done]);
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

  async function choose(number?: number) {
    if (busy || expired) return;
    if (canConfirmWithBiometrics() && !(await confirmWithBiometrics(t('challenge.prompt')))) return;
    setBusy(true);
    try {
      const { status } = await approve(byNumber ? number : undefined);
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
      if (!byNumber && (error as { status?: number }).status === 409) {
        // Not this device's browser after all (the console compares where both come from):
        // confirm by the number instead, nothing is denied.
        setByNumber(true);
        Alert.alert(t('challenge.notSameDevice'), t('challenge.notSameDeviceHint'));
      } else {
        Alert.alert(t('common.error'), error instanceof Error ? error.message : String(error));
      }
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
      <Outcome
        tone="#8E8E93"
        sf="exclamationmark.triangle.fill"
        md="warning"
        title={t('challenge.unavailable')}
        text={state.message}
        done={done}
        bottom={insets.bottom}
      />
    );
  }
  if (state.kind === 'answered') {
    const look = {
      approved: {
        tone: '#34C759',
        sf: 'checkmark',
        md: 'check',
        title: t('challenge.approved'),
        text: t('challenge.approvedHint'),
      },
      denied: {
        tone: '#FF3B30',
        sf: 'xmark',
        md: 'close',
        title: t('challenge.denied'),
        text: t('challenge.deniedHint'),
      },
      wrong: {
        tone: '#FF9F0A',
        sf: 'exclamationmark',
        md: 'priority_high',
        title: t('challenge.wrong'),
        text: t('challenge.wrongHint'),
      },
      expired: {
        tone: '#8E8E93',
        sf: 'clock',
        md: 'schedule',
        title: t('challenge.expired'),
        text: t('challenge.expiredHint'),
      },
    }[state.result];
    return <Outcome {...look} done={done} bottom={insets.bottom} />;
  }

  const { challenge } = state;
  const where = [challenge.client.browser, challenge.client.os].filter(Boolean).join(' · ');
  const hurry = expired || (left ?? 99) <= HURRY;
  return (
    <View style={[styles.page, { paddingBottom: insets.bottom + 20 }]}>
      <View style={styles.top}>
        <Gauge
          value={Math.min(1, (left ?? total) / total)}
          valueLabel={clock(left ?? 0)}
          tone={hurry ? 'danger' : 'info'}
          size={44}
          accessibilityLabel={
            expired ? t('challenge.expiredNow') : t('challenge.expiresIn', clock(left ?? 0))
          }
        />
        <View style={styles.spacer} />
        {expired ? null : (
          <IconMenu
            label={t('challenge.denyMenu')}
            icon={{ sf: 'xmark', md: 'close' }}
            items={[
              {
                label: t('challenge.deny'),
                icon: { sf: 'xmark.circle', md: 'block' },
                destructive: true,
                onPress: () => void refuse(false),
              },
              {
                label: t('challenge.notMe'),
                icon: { sf: 'exclamationmark.shield', md: 'report' },
                destructive: true,
                onPress: confirmReport,
              },
            ]}
          />
        )}
      </View>
      <View style={styles.origin}>
        <Text style={styles.heading} accessibilityRole="header">
          {t('challenge.heading')}
        </Text>
        <Text style={styles.sub}>
          {t('challenge.sub', challenge.account, origin.replace(/^https?:\/\//, ''))}
        </Text>
        <View style={styles.facts}>
          {/* Which console the sign-in is for: the platform's or a tenant's. */}
          <Fact
            sf={challenge.surface === 'platform' ? 'server.rack' : 'macwindow'}
            md={challenge.surface === 'platform' ? 'dns' : 'web'}
            text={challenge.surface === 'platform' ? t('request.platform') : t('request.console')}
          />
          {challenge.client.location ? (
            <Fact sf="mappin.and.ellipse" md="location_on" text={challenge.client.location} />
          ) : null}
          {where ? <Fact sf="desktopcomputer" md="computer" text={where} /> : null}
          {challenge.client.ip ? (
            <Fact sf="network" md="lan" text={challenge.client.ip} mono />
          ) : null}
          <Fact sf="clock" md="schedule" text={formatDateTime(challenge.created_at)} />
        </View>
      </View>

      <View style={styles.choice}>
        <Text style={[styles.question, expired && { color: red }]}>
          {expired
            ? t('challenge.expiredHint')
            : !byNumber
              ? t('challenge.isItYou')
              : t('challenge.question')}
        </Text>
        {!byNumber ? (
          <View style={styles.answers}>
            <Button
              label={t('challenge.yes')}
              icon={{ sf: 'faceid', md: 'fingerprint' }}
              onPress={() => void choose()}
              disabled={busy || expired}
              fullWidth
            />
            <Button
              label={t('challenge.no')}
              variant="tonal"
              onPress={() => void refuse(false)}
              disabled={busy || expired}
              fullWidth
            />
          </View>
        ) : (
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
        )}
      </View>

      {expired ? (
        <View style={styles.actions}>
          <Button label={t('common.close')} variant="tonal" onPress={done} fullWidth />
        </View>
      ) : null}
    </View>
  );
}

/** One line of where a sign-in comes from: a small symbol and the text. */
function Fact({ sf, md, text, mono }: { sf: string; md: string; text: string; mono?: boolean }) {
  return (
    <View style={styles.fact}>
      <SymbolIcon icon={{ sf, md } as Icon} size={15} color={secondary} />
      <Text style={[styles.factText, mono && styles.mono]} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

/** The end of a request: a large symbol in its colour, what happened and what to do next. */
function Outcome({
  tone,
  sf,
  md,
  title,
  text,
  done,
  bottom,
}: {
  tone: string;
  sf: string;
  md: string;
  title: string;
  text?: string;
  done: () => void;
  bottom: number;
}) {
  return (
    <View style={[styles.outcome, { paddingBottom: bottom + 20 }]} accessibilityLiveRegion="polite">
      <View style={[styles.badge, { backgroundColor: tone }]}>
        <SymbolIcon icon={{ sf, md } as Icon} size={40} color="white" />
      </View>
      <Text style={styles.outcomeTitle} accessibilityRole="header">
        {title}
      </Text>
      {text ? <Text style={styles.outcomeText}>{text}</Text> : null}
      <View style={styles.outcomeAction}>
        <Button label={t('challenge.done')} variant="tonal" onPress={done} fullWidth />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingTop: 20, gap: 18 },
  top: { flexDirection: 'row', alignItems: 'center' },
  spacer: { flex: 1 },
  state: { height: 380 },
  facts: {
    gap: 8,
    padding: 14,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: fill,
    marginTop: 6,
  },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  factText: { flex: 1, fontSize: 15, color: label },
  mono: { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }), fontSize: 14 },
  answers: { alignSelf: 'stretch', gap: 10 },
  outcome: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 36, gap: 10 },
  badge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  outcomeTitle: { fontSize: 24, fontWeight: '700', color: label, textAlign: 'center' },
  outcomeText: { fontSize: 16, color: secondary, textAlign: 'center', lineHeight: 22 },
  outcomeAction: { alignSelf: 'stretch', marginTop: 18 },
  origin: { gap: 8 },
  heading: { fontSize: 22, fontWeight: '700', color: label },
  sub: { fontSize: 16, color: secondary, marginBottom: 4 },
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
