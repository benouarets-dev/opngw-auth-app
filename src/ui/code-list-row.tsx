import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCode } from '@/lib/codes';
import { t } from '@/lib/i18n';
import { groupCode } from '@/lib/otp';
import { markUsed, subtitle, title, type Account } from '@/lib/vault';

import { SymbolIcon } from './kit/internal/symbol';
import { danger, ink, muted, positive, ringColor, tint, warning } from './look';
import { Monogram } from './monogram';
import { Ring } from './ring';

/** The last seconds of a code: the ring turns orange, then red. */
const SOON = 5;
const LAST = 2;

/**
 * One account in the codes list: icon, name and account on top, the current code large below it
 * and a ring that empties until the code changes. A tap copies the code (said in the row); the info
 * button or a long press opens the account.
 */
export function CodeListRow({ account }: { account: Account }) {
  const current = useCode(account);
  const [copied, setCopied] = useState(false);
  const name = title(account);
  const below = subtitle(account);
  const soon = current !== null && current.remaining <= SOON;
  const last = current !== null && current.remaining <= LAST;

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
    void markUsed(account.id);
  }

  const details = () => router.push({ pathname: '/account/[id]', params: { id: account.id } });

  return (
    <Pressable
      onPress={copy}
      onLongPress={details}
      accessibilityRole="button"
      accessibilityLabel={[
        name,
        below,
        current
          ? t('codes.spoken', current.code.split('').join(' '), String(current.remaining))
          : undefined,
      ]
        .filter(Boolean)
        .join(', ')}
      accessibilityHint={t('codes.copyHint')}
      accessibilityActions={[{ name: 'details', label: t('codes.details') }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'details') details();
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Monogram name={name} />
      <View style={styles.body}>
        <View style={styles.head}>
          <View style={styles.names}>
            <Text style={styles.name} numberOfLines={2}>
              {name}
              {account.pinned ? '  ' : ''}
              {account.pinned ? (
                <Text style={styles.pin} accessibilityLabel={t('codes.pinned')}>
                  ★
                </Text>
              ) : null}
            </Text>
            {below ? (
              <Text style={styles.account} numberOfLines={2}>
                {below}
              </Text>
            ) : null}
          </View>
          <Pressable
            onPress={details}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t('codes.details')}>
            <SymbolIcon icon={{ sf: 'info.circle', md: 'info' }} size={22} color={tint} />
          </Pressable>
        </View>
        <View style={styles.codeLine}>
          <Text
            style={[styles.code, { color: last ? danger : soon ? warning : ink }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}>
            {current ? groupCode(current.code) : '··· ···'}
          </Text>
          {copied ? (
            <View style={styles.copied}>
              <SymbolIcon
                icon={{ sf: 'checkmark.circle.fill', md: 'check_circle' }}
                size={18}
                color={positive}
              />
              <Text style={[styles.copiedText, { color: positive }]}>{t('codes.copiedShort')}</Text>
            </View>
          ) : current ? (
            <Ring
              period={current.period}
              counter={current.counter}
              color={last ? ringColor.last : soon ? ringColor.soon : ringColor.normal}
            />
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  pressed: { opacity: 0.55 },
  body: { flex: 1, gap: 6 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  names: { flex: 1 },
  name: { fontSize: 17, fontWeight: '600', color: ink },
  pin: { fontSize: 13, color: warning },
  account: { fontSize: 15, color: muted, marginTop: 1 },
  codeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  code: {
    flexShrink: 1,
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: 1.5,
    fontVariant: ['tabular-nums'],
  },
  copied: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  copiedText: { fontSize: 15, fontWeight: '600' },
});
