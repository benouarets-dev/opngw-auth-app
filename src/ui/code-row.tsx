import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCode } from '@/lib/codes';
import { t } from '@/lib/i18n';
import { groupCode } from '@/lib/otp';
import { title, type Account } from '@/lib/vault';

import { card, codeFace, danger, faint, ink, monogram, muted, positive, tint, well } from './look';

/** Codes about to change turn red: too late to type comfortably. */
const SOON = 5;
/** The time bar has at most this many segments, like the bars of a hardware token. */
const SEGMENTS = 30;

/**
 * One account as a token: the service's monogram and name, the code large in the token face, the
 * next code shortly before it changes, and the time left as a bar of segments that go out one by
 * one. A tap copies the code (said in place, not in a toast); a long press opens the account.
 */
export function CodeRow({ account }: { account: Account }) {
  const current = useCode(account);
  const [copied, setCopied] = useState(false);
  const soon = current !== null && current.remaining <= SOON;
  const mark = monogram(title(account));

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    if (!current) return;
    await Clipboard.setStringAsync(current.code);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
  }

  const segments = current ? Math.min(current.period, SEGMENTS) : SEGMENTS;
  const lit = current ? Math.ceil((current.remaining / current.period) * segments) : 0;

  return (
    <Pressable
      onPress={copy}
      onLongPress={() => router.push({ pathname: '/account/[id]', params: { id: account.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${title(account)}, ${current ? current.code.split('').join(' ') : ''}`}
      accessibilityHint={t('codes.copyHint')}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.head}>
        <View style={[styles.mark, { backgroundColor: mark.color }]}>
          <Text style={styles.markText}>{mark.initials}</Text>
        </View>
        <View style={styles.names}>
          <Text style={styles.issuer} numberOfLines={1}>
            {title(account)}
          </Text>
          {account.issuer && account.label ? (
            <Text style={styles.label} numberOfLines={1}>
              {account.label}
            </Text>
          ) : null}
        </View>
        {copied ? (
          <Text style={[styles.status, { color: positive }]}>{t('codes.copiedShort')}</Text>
        ) : current ? (
          <Text style={[styles.status, { color: soon ? danger : muted }]}>
            {current.remaining}s
          </Text>
        ) : null}
      </View>

      <View style={styles.display}>
        <Text
          style={[styles.code, { color: soon ? danger : ink }]}
          adjustsFontSizeToFit
          numberOfLines={1}>
          {current ? groupCode(current.code) : '··· ···'}
        </Text>
        {current?.next ? (
          <View style={styles.nextBox}>
            <Text style={styles.nextLabel}>{t('codes.next')}</Text>
            <Text style={styles.next}>{groupCode(current.next)}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.bar} accessible={false}>
        {Array.from({ length: segments }, (_, i) => (
          <View
            key={i}
            style={[styles.segment, { backgroundColor: i < lit ? (soon ? danger : tint) : well }]}
          />
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: card,
    borderRadius: 20,
    borderCurve: 'continuous',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
  },
  pressed: { transform: [{ scale: 0.985 }], opacity: 0.85 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  markText: { color: 'white', fontSize: 15, fontWeight: '700', letterSpacing: 0.5 },
  names: { flex: 1 },
  issuer: { fontSize: 16, fontWeight: '600', color: ink },
  label: { fontSize: 13, color: muted, marginTop: 1 },
  status: { fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
  display: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 12,
  },
  code: {
    flexShrink: 1,
    fontFamily: codeFace,
    fontSize: 38,
    fontWeight: '700',
    letterSpacing: 3,
    fontVariant: ['tabular-nums'],
  },
  nextBox: { alignItems: 'flex-end', paddingBottom: 5 },
  nextLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: faint,
  },
  next: { fontFamily: codeFace, fontSize: 15, fontWeight: '600', color: muted },
  bar: { flexDirection: 'row', gap: 2, marginTop: 14, height: 5 },
  segment: { flex: 1, borderRadius: 1.5 },
});
