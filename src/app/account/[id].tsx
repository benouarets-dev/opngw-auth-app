import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useCode } from '@/lib/codes';
import { formatDate } from '@/lib/format';
import { t } from '@/lib/i18n';
import { groupCode } from '@/lib/otp';
import {
  markUsed,
  moveAccount,
  setPinned,
  subtitle,
  title,
  useAccount,
  useAccounts,
} from '@/lib/vault';
import { confirmDelete, editAlias } from '@/ui/code-list-row';
import { danger, faint, ink, muted, positive, ringColor, warning } from '@/ui/look';
import { Monogram } from '@/ui/monogram';
import { Empty } from '@/ui/native';
import { Ring } from '@/ui/ring';
import { showInfo } from '@/ui/tip';

/** The last seconds of a code: orange, then red. */
const SOON = 5;
const LAST = 2;

/**
 * One account: its icon and name, the code large in the middle (a tap copies it), what kind of code
 * it is right below, and the time left as a ring in the navigation bar next to the menu (favorite,
 * alias, order, remove).
 */
export default function AccountDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const account = useAccount(id);
  const accounts = useAccounts();
  const current = useCode(
    account ?? { secret: '', issuer: '', label: '', algorithm: 'SHA1', digits: 6, period: 30 }
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  if (!account) {
    return <Empty title={t('account.gone')} icon={{ sf: 'key.slash', md: 'key_off' }} />;
  }
  const index = accounts.findIndex((a) => a.id === account.id);
  const soon = current !== null && current.remaining <= SOON;
  const last = current !== null && current.remaining <= LAST;
  const below = subtitle(account);

  async function copy() {
    if (!current) return;
    await Clipboard.setStringAsync(current.code);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    void markUsed(account!.id);
  }

  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      <Stack.Toolbar placement="right">
        {current ? (
          <Stack.Toolbar.View>
            <View
              style={styles.ring}
              accessible
              accessibilityLabel={t('account.remaining', String(current.remaining))}>
              <Ring
                period={current.period}
                counter={current.counter}
                color={last ? ringColor.last : soon ? ringColor.soon : ringColor.normal}
                size={34}
                stroke={3}
              />
              <Text style={[styles.seconds, (soon || last) && { color: last ? danger : warning }]}>
                {current.remaining}
              </Text>
            </View>
          </Stack.Toolbar.View>
        ) : null}
        <Stack.Toolbar.Menu icon="ellipsis.circle" title={t('account.options')}>
          <Stack.Toolbar.MenuAction
            icon={account.pinned ? 'star.slash' : 'star'}
            onPress={() => void setPinned(account.id, !account.pinned)}>
            {account.pinned ? t('account.unpin') : t('account.pin')}
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction icon="pencil" onPress={() => editAlias(account)}>
            {account.alias ? t('alias.change') : t('alias.set')}
          </Stack.Toolbar.MenuAction>
          {index > 0 ? (
            <Stack.Toolbar.MenuAction
              icon="arrow.up"
              onPress={() => void moveAccount(account.id, -1)}>
              {t('account.moveUp')}
            </Stack.Toolbar.MenuAction>
          ) : null}
          {index < accounts.length - 1 ? (
            <Stack.Toolbar.MenuAction
              icon="arrow.down"
              onPress={() => void moveAccount(account.id, 1)}>
              {t('account.moveDown')}
            </Stack.Toolbar.MenuAction>
          ) : null}
          <Stack.Toolbar.MenuAction
            icon="info.circle"
            onPress={() => showInfo(title(account), t('info.account'))}>
            {t('info.label')}
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction
            icon="trash"
            destructive
            onPress={() => confirmDelete(account, () => router.back())}>
            {t('account.delete')}
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>

      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.page}>
        <View style={styles.who}>
          <Monogram name={title(account)} size={88} />
          <Text style={styles.name}>{title(account)}</Text>
          {below ? <Text style={styles.label}>{below}</Text> : null}
        </View>

        <Pressable
          onPress={copy}
          accessibilityRole="button"
          accessibilityLabel={
            current
              ? t('codes.spoken', current.code.split('').join(' '), String(current.remaining))
              : undefined
          }
          accessibilityHint={t('codes.copyHint')}
          style={({ pressed }) => [styles.codeBlock, pressed && { opacity: 0.55 }]}>
          <Text style={styles.caption}>{t('account.code')}</Text>
          <Text
            style={[styles.code, { color: last ? danger : soon ? warning : ink }]}
            adjustsFontSizeToFit
            numberOfLines={1}>
            {current ? groupCode(current.code) : '··· ···'}
          </Text>
          <Text style={[styles.tap, copied && { color: positive }]}>
            {copied
              ? t('codes.copied')
              : current?.next
                ? `${t('codes.next')}  ${groupCode(current.next)}`
                : t('account.tapToCopy')}
          </Text>
        </Pressable>

        <View style={styles.facts}>
          <Text style={styles.fact}>
            {t(
              'account.footer',
              account.algorithm.replace('SHA', 'SHA-'),
              String(account.digits),
              String(account.period),
              formatDate(account.added_at)
            )}
          </Text>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40, gap: 36 },
  ring: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  seconds: {
    position: 'absolute',
    fontSize: 12,
    fontWeight: '600',
    color: ink,
    fontVariant: ['tabular-nums'],
  },
  who: { alignItems: 'center', gap: 6 },
  name: { fontSize: 24, fontWeight: '700', color: ink, marginTop: 10, textAlign: 'center' },
  label: { fontSize: 16, color: muted, textAlign: 'center' },
  codeBlock: { alignItems: 'center', gap: 8 },
  caption: {
    fontSize: 13,
    fontWeight: '600',
    color: muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  code: {
    fontSize: 56,
    fontWeight: '600',
    letterSpacing: 4,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  tap: { fontSize: 15, color: muted, fontVariant: ['tabular-nums'] },
  facts: { gap: 10 },
  fact: { fontSize: 13, color: faint, lineHeight: 18, textAlign: 'center' },
});
