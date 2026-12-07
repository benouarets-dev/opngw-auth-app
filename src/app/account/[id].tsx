import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useCode } from '@/lib/codes';
import { formatDate } from '@/lib/format';
import { t } from '@/lib/i18n';
import { groupCode } from '@/lib/otp';
import {
  deleteAccount,
  moveAccount,
  markUsed,
  setAlias,
  setPinned,
  subtitle,
  title,
  useAccount,
  useAccounts,
} from '@/lib/vault';
import { Button, Gauge } from '@/ui/kit';
import { codeFace, danger, faint, ink, muted } from '@/ui/look';
import { Monogram } from '@/ui/monogram';
import { Empty } from '@/ui/native';
import { toast } from '@/ui/toast';

/** Codes about to change turn red: too late to type comfortably. */
const SOON = 5;

/**
 * One account: who it is, its one-time code large with the time left in a ring, copying it, and
 * (in the menu) renaming, moving and removing the account.
 */
export default function AccountDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const account = useAccount(id);
  const accounts = useAccounts();
  const current = useCode(
    account ?? { secret: '', issuer: '', label: '', algorithm: 'SHA1', digits: 6, period: 30 }
  );

  if (!account) {
    return <Empty title={t('account.gone')} icon={{ sf: 'key.slash', md: 'key_off' }} />;
  }
  const index = accounts.findIndex((a) => a.id === account.id);
  const soon = current !== null && current.remaining <= SOON;

  async function copy() {
    if (!current) return;
    await Clipboard.setStringAsync(current.code);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast(t('codes.copied'));
    void markUsed(account!.id);
  }

  function editAlias() {
    Alert.prompt(
      t('alias.title'),
      t('alias.hint'),
      (alias) => {
        if (alias !== undefined) void setAlias(account!.id, alias);
      },
      'plain-text',
      account!.alias ?? ''
    );
  }

  function confirmDelete() {
    Alert.alert(t('account.deleteConfirm', title(account!)), t('account.deleteHint'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('account.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteAccount(account!.id);
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          router.back();
        },
      },
    ]);
  }

  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu icon="ellipsis.circle" title={t('account.options')}>
          <Stack.Toolbar.MenuAction
            icon={account.pinned ? 'star.slash' : 'star'}
            onPress={() => void setPinned(account.id, !account.pinned)}>
            {account.pinned ? t('account.unpin') : t('account.pin')}
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction icon="pencil" onPress={editAlias}>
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
          <Stack.Toolbar.MenuAction icon="trash" destructive onPress={confirmDelete}>
            {t('account.delete')}
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.page}>
        <View style={styles.who}>
          <Monogram name={title(account)} size={72} />
          <Text style={styles.name}>{title(account)}</Text>
          {subtitle(account) ? <Text style={styles.label}>{subtitle(account)}</Text> : null}
        </View>

        <View style={styles.codeBlock}>
          <Text style={styles.caption}>{t('account.code')}</Text>
          <View style={styles.codeRow}>
            <Text
              style={[styles.code, { color: soon ? danger : ink }]}
              adjustsFontSizeToFit
              numberOfLines={1}
              accessibilityLabel={
                current
                  ? t('codes.spoken', current.code.split('').join(' '), String(current.remaining))
                  : undefined
              }
              selectable>
              {current ? groupCode(current.code) : '··· ···'}
            </Text>
            {current ? (
              <Gauge
                value={current.remaining / current.period}
                valueLabel={String(current.remaining)}
                tone={soon ? 'danger' : 'info'}
                size={52}
                accessibilityLabel={t('account.remaining', String(current.remaining))}
              />
            ) : null}
          </View>
          <Text style={styles.next}>
            {current?.next ? `${t('codes.next')}  ${groupCode(current.next)}` : ' '}
          </Text>
          <Button
            label={t('codes.copy')}
            icon={{ sf: 'doc.on.doc', md: 'content_copy' }}
            onPress={copy}
            disabled={!current}
            fullWidth
          />
        </View>

        <Text style={styles.foot}>
          {t(
            'account.footer',
            account.algorithm.replace('SHA', 'SHA-'),
            String(account.digits),
            String(account.period),
            formatDate(account.added_at)
          )}
        </Text>
        <Text style={styles.foot}>{t('account.storedHint')}</Text>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  page: { padding: 24, gap: 28 },
  who: { alignItems: 'center', gap: 6 },
  name: { fontSize: 24, fontWeight: '700', color: ink, marginTop: 8, textAlign: 'center' },
  label: { fontSize: 16, color: muted, textAlign: 'center' },
  codeBlock: { gap: 10 },
  caption: {
    fontSize: 13,
    fontWeight: '600',
    color: muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  codeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  code: {
    flexShrink: 1,
    fontFamily: codeFace,
    fontSize: 46,
    fontWeight: '700',
    letterSpacing: 4,
    fontVariant: ['tabular-nums'],
  },
  next: { fontFamily: codeFace, fontSize: 15, color: muted },
  foot: { fontSize: 13, color: faint, lineHeight: 18 },
});
