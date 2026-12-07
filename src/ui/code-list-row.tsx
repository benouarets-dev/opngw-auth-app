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

import { danger, warning } from './look';
import { Row } from './native';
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
 * One account in the list, the same native row as the opngw accounts on Home: its initials, name
 * and account, the current code on the trailing edge (orange, then red shortly before it changes)
 * and the seconds left as a badge. A tap copies the code. Touch and hold or swipe for more: copy
 * the next code, details, favorite, alias, order, remove.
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
  const move: RowAction[] = [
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
  ];

  return (
    <Row
      title={title(account)}
      subtitle={subtitle(account)}
      avatar={title(account)}
      value={current ? groupCode(current.code) : '··· ···'}
      valueColor={last ? danger : soon ? warning : undefined}
      badge={current ? t('codes.seconds', String(current.remaining)) : undefined}
      onPress={() => void copy(current?.code, t('codes.copied'))}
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
        ...move,
        remove,
      ]}
      swipeActions={[remove, pin]}
    />
  );
}
