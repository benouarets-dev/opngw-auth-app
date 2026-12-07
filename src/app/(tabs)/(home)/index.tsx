import { Stack, router } from 'expo-router';

import { t } from '@/lib/i18n';
import { sorted, useAccounts, useSortOrder } from '@/lib/vault';
import { CodeListRow } from '@/ui/code-list-row';
import { ConnectionRow, useConnectionsWithRequests } from '@/ui/connection-row';
import { Group, GroupedList } from '@/ui/grouped';
import { Empty } from '@/ui/native';
import { showInfo } from '@/ui/tip';

/**
 * Home: the opngw accounts whose sign-ins this device confirms, and the codes marked as favorites.
 * Pull down to look for requests a push did not bring.
 */
export default function Home() {
  const { connections, pending, refresh } = useConnectionsWithRequests();
  const order = useSortOrder();
  const favorites = sorted(useAccounts(), order).filter((a) => a.pinned);

  const toolbar = (
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.Button
        icon="info.circle"
        accessibilityLabel={t('info.label')}
        onPress={() => showInfo(t('tab.signIn'), t('info.home'))}
      />
      <Stack.Toolbar.Menu icon="plus" title={t('add.title')}>
        <Stack.Toolbar.MenuAction icon="checkmark.shield" onPress={() => router.push('/connect')}>
          {t('opngw.connect')}
        </Stack.Toolbar.MenuAction>
        <Stack.Toolbar.MenuAction icon="qrcode.viewfinder" onPress={() => router.push('/scan')}>
          {t('add.scan')}
        </Stack.Toolbar.MenuAction>
      </Stack.Toolbar.Menu>
    </Stack.Toolbar>
  );

  if (connections.length === 0 && favorites.length === 0) {
    return (
      <>
        {toolbar}
        <Empty
          title={t('home.noAccounts')}
          description={t('home.noAccountsHint')}
          icon={{ sf: 'checkmark.shield', md: 'verified_user' }}
          action={{ label: t('opngw.connect'), onPress: () => router.push('/connect') }}
        />
      </>
    );
  }

  return (
    <>
      {toolbar}
      <GroupedList onRefresh={refresh}>
        {connections.length > 0 ? (
          <Group title={t('home.opngw')}>
            {connections.map((c) => (
              <ConnectionRow key={c.origin} connection={c} waiting={pending[c.origin] ?? null} />
            ))}
          </Group>
        ) : null}
        {favorites.length > 0 ? (
          <Group title={t('codes.favorites')}>
            {favorites.map((account, index) => (
              <CodeListRow
                key={account.id}
                account={account}
                first={index === 0}
                last={index === favorites.length - 1}
              />
            ))}
          </Group>
        ) : null}
      </GroupedList>
    </>
  );
}
