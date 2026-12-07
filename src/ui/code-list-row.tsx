import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Alert } from 'react-native';

import { useCode } from '@/lib/codes';
import { t } from '@/lib/i18n';
import { groupCode } from '@/lib/otp';
import {
  deleteAccount,
  markUsed,
  moveAccount,
  setAlias,
  setPinned,
  subtitle,
  title,
  type Account,
} from '@/lib/vault';

import { monogram } from './look';
import { NativeCodeRow } from './swift-code-row';
import { toast } from './toast';
import type { RowAction } from './types';

/** The last seconds of a code: orange, then red. */
const SOON = 5;
const LAST = 2;

/** Asks for the account's alias (empty brings back the original name). */
export function editAlias(account: Account) {
  Alert.prompt(
    t('alias.title'),
    t('alias.hint'),
    (alias) => {
      if (alias !== undefined) void setAlias(account.id, alias);
    },
    'plain-text',
    account.alias ?? ''
  );
}

/** Removes the account after a confirmation that says what is lost. */
export function confirmDelete(account: Account, after?: () => void) {
  Alert.alert(t('account.deleteConfirm', title(account)), t('account.deleteHint'), [
    { text: t('common.cancel'), style: 'cancel' },
    {
      text: t('account.delete'),
      style: 'destructive',
      onPress: async () => {
        await deleteAccount(account.id);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        after?.();
      },
    },
  ]);
}

/**
 * One account in the list, a native row: the service's initials with the time left as the
 * system's circular gauge right around them (orange, then red shortly before the code changes),
 * name and account, the code on the trailing edge. A tap copies the code. Touch and hold for the
 * menu (copy, copy the next code, details, favorite, alias, order, remove); swipe to remove or pin.
 */
export function CodeListRow({
  account,
  first,
  last: lastRow,
}: {
  account: Account;
  first: boolean;
  last: boolean;
}) {
  const current = useCode(account);
  const soon = current !== null && current.remaining <= SOON;
  const last = current !== null && current.remaining <= LAST;
  const name = title(account);
  const below = subtitle(account);
  const mark = monogram(name);

  async function copy(code: string | undefined, said: string) {
    if (!code) return;
    await Clipboard.setStringAsync(code);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast(said);
    void markUsed(account.id);
  }

  const pin: RowAction = {
    label: account.pinned ? t('account.unpin') : t('account.pin'),
    icon: account.pinned ? { sf: 'star.slash', md: 'star' } : { sf: 'star', md: 'star' },
    onPress: () => void setPinned(account.id, !account.pinned),
  };
  const remove: RowAction = {
    label: t('account.delete'),
    icon: { sf: 'trash', md: 'delete' },
    destructive: true,
    onPress: () => confirmDelete(account),
  };

  return (
    <NativeCodeRow
      initials={mark.initials}
      color={mark.color}
      title={account.pinned ? `${name} ★` : name}
      subtitle={below}
      code={current ? groupCode(current.code) : '··· ···'}
      left={current ? current.remaining / current.period : 0}
      phase={last ? 'last' : soon ? 'soon' : 'normal'}
      onPress={() => void copy(current?.code, t('codes.copied'))}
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
      menu={[
        {
          label: t('codes.copy'),
          icon: { sf: 'doc.on.doc', md: 'content_copy' },
          onPress: () => void copy(current?.code, t('codes.copied')),
        },
        {
          label: t('codes.copyNext'),
          icon: { sf: 'forward', md: 'fast_forward' },
          onPress: () => void copy(current?.following, t('codes.copiedNext')),
        },
        {
          label: t('codes.details'),
          icon: { sf: 'info.circle', md: 'info' },
          onPress: () => router.push({ pathname: '/account/[id]', params: { id: account.id } }),
        },
        pin,
        {
          label: account.alias ? t('alias.change') : t('alias.set'),
          icon: { sf: 'pencil', md: 'edit' },
          onPress: () => editAlias(account),
        },
        ...(first
          ? []
          : [
              {
                label: t('account.moveUp'),
                icon: { sf: 'arrow.up', md: 'arrow_upward' },
                onPress: () => void moveAccount(account.id, -1),
              } satisfies RowAction,
            ]),
        ...(lastRow
          ? []
          : [
              {
                label: t('account.moveDown'),
                icon: { sf: 'arrow.down', md: 'arrow_downward' },
                onPress: () => void moveAccount(account.id, 1),
              } satisfies RowAction,
            ]),
        remove,
      ]}
      swipe={[remove, pin]}
    />
  );
}
