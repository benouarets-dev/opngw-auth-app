import { router } from 'expo-router';

import { useCode } from '@/lib/codes';
import { t } from '@/lib/i18n';
import { groupCode } from '@/lib/otp';
import { subtitle, title, type Account } from '@/lib/vault';

import { Row } from './native';
import type { RowAction } from './types';

/**
 * One account in the codes list: its current code as the row's title (monospaced, readable at a
 * glance), the service and account below, and the seconds until the code changes as a badge.
 * A tap opens the account with the code large and its ring.
 */
export function CodeListRow({ account, actions }: { account: Account; actions: RowAction[] }) {
  const current = useCode(account);
  const name = [title(account), subtitle(account)].filter(Boolean).join(' · ');
  return (
    <Row
      title={current ? groupCode(current.code) : '··· ···'}
      mono
      subtitle={name}
      avatar={title(account)}
      badge={current ? t('codes.seconds', String(current.remaining)) : undefined}
      chevron
      onPress={() => router.push({ pathname: '/account/[id]', params: { id: account.id } })}
      menu={actions}
      swipeActions={actions.filter((a) => !a.destructive)}
    />
  );
}
