import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Platform, PlatformColor, Pressable, StyleSheet, Text, View } from 'react-native';

import { useCode } from '@/lib/codes';
import { t } from '@/lib/i18n';
import { groupCode } from '@/lib/otp';
import { title, type Account } from '@/lib/vault';

import { toast } from './toast';

const color = (ios: string, android: string) =>
  Platform.OS === 'ios' ? PlatformColor(ios) : PlatformColor(android);

const label = color('labelColor', '?android:attr/textColorPrimary');
const secondary = color('secondaryLabelColor', '?android:attr/textColorSecondary');
const tint = color('systemBlue', '@android:color/holo_blue_dark');
const red = color('systemRed', '@android:color/holo_red_dark');
const card = color('secondarySystemGroupedBackground', '?android:attr/colorBackgroundFloating');
const track = color('tertiarySystemFill', '@android:color/darker_gray');

/** Codes about to change are drawn red: too late to type comfortably. */
const SOON = 5;

/**
 * One account: service, name, the current code and how long it stays valid. A tap copies the
 * code; a long press opens the account.
 */
export function CodeRow({ account }: { account: Account }) {
  const current = useCode(account);
  const soon = current !== null && current.remaining <= SOON;

  async function copy() {
    if (!current) return;
    await Clipboard.setStringAsync(current.code);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast(t('codes.copied'));
  }

  return (
    <Pressable
      onPress={copy}
      onLongPress={() => router.push({ pathname: '/account/[id]', params: { id: account.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${title(account)}, ${current ? current.code.split('').join(' ') : ''}`}
      accessibilityHint={t('codes.copyHint')}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.6 : 1 }]}>
      <View style={styles.head}>
        <Text style={styles.issuer} numberOfLines={1}>
          {title(account)}
        </Text>
        {current ? (
          <Text style={[styles.remaining, { color: soon ? red : secondary }]}>
            {current.remaining}s
          </Text>
        ) : null}
      </View>
      {account.issuer && account.label ? (
        <Text style={styles.label} numberOfLines={1}>
          {account.label}
        </Text>
      ) : null}
      <Text style={[styles.code, { color: soon ? red : tint }]}>
        {current ? groupCode(current.code) : '··· ···'}
      </Text>
      <View style={styles.track}>
        <View
          style={[
            styles.bar,
            {
              backgroundColor: soon ? red : tint,
              width: `${current ? (current.remaining / current.period) * 100 : 0}%`,
            },
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: card,
    borderRadius: 16,
    borderCurve: 'continuous',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    gap: 2,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  issuer: { flex: 1, fontSize: 17, fontWeight: '600', color: label },
  remaining: { fontSize: 13, fontVariant: ['tabular-nums'] },
  label: { fontSize: 14, color: secondary },
  code: {
    fontSize: 34,
    fontWeight: '600',
    letterSpacing: 2,
    fontVariant: ['tabular-nums'],
    marginTop: 4,
  },
  track: { height: 3, borderRadius: 2, backgroundColor: track, overflow: 'hidden', marginTop: 8 },
  bar: { height: 3, borderRadius: 2 },
});
