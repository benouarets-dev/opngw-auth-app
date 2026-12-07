import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { t } from '@/lib/i18n';
import { setSortOrder, sorted, useAccounts, useSortOrder } from '@/lib/vault';
import { CodeListRow } from '@/ui/code-list-row';
import { ConnectionRow, useConnectionsWithRequests } from '@/ui/connection-row';
import { Group, GroupedList } from '@/ui/grouped';
import { muted } from '@/ui/look';
import { Empty } from '@/ui/native';
import { showInfo } from '@/ui/tip';

/**
 * The sign-in tab: the opngw accounts in a section of their own, then every service with two-step
 * sign-in codes, favorites first. A tap copies a code; touch and hold or swipe for more.
 */
export default function Codes() {
  const all = useAccounts();
  const { connections, pending, refresh } = useConnectionsWithRequests();
  const order = useSortOrder();
  const [filter, setFilter] = useState('');
  const needle = filter.trim().toLowerCase();
  const list = sorted(
    needle
      ? all.filter((a) => `${a.alias ?? ''} ${a.issuer} ${a.label}`.toLowerCase().includes(needle))
      : all,
    order
  );
  const pinned = list.filter((a) => a.pinned);
  const others = list.filter((a) => !a.pinned);

  const toolbar = (
    <>
      {all.length > 4 ? (
        <Stack.SearchBar
          placeholder={t('codes.search')}
          onChangeText={(e) => setFilter(e.nativeEvent.text)}
        />
      ) : null}
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="info.circle"
          accessibilityLabel={t('info.label')}
          onPress={() => showInfo(t('tab.codes'), t('tips.codes'))}
        />
        {all.length > 1 ? (
          <Stack.Toolbar.Menu icon="arrow.up.arrow.down" title={t('codes.sortBy')}>
            <Stack.Toolbar.MenuAction
              isOn={order === 'manual'}
              onPress={() => void setSortOrder('manual')}>
              {t('codes.sortManual')}
            </Stack.Toolbar.MenuAction>
            <Stack.Toolbar.MenuAction
              isOn={order === 'name'}
              onPress={() => void setSortOrder('name')}>
              {t('codes.sortName')}
            </Stack.Toolbar.MenuAction>
            <Stack.Toolbar.MenuAction
              isOn={order === 'recent'}
              onPress={() => void setSortOrder('recent')}>
              {t('codes.sortRecent')}
            </Stack.Toolbar.MenuAction>
          </Stack.Toolbar.Menu>
        ) : null}
        <Stack.Toolbar.Menu icon="plus" title={t('add.title')}>
          <Stack.Toolbar.MenuAction icon="qrcode.viewfinder" onPress={() => router.push('/scan')}>
            {t('add.scan')}
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction icon="keyboard" onPress={() => router.push('/add')}>
            {t('add.manual')}
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
    </>
  );

  if (all.length === 0 && connections.length === 0) {
    return (
      <>
        {toolbar}
        <Empty
          title={t('codes.empty')}
          description={t('codes.emptyHint')}
          icon={{ sf: 'qrcode.viewfinder', md: 'qr_code_scanner' }}
          action={{ label: t('codes.addCode'), onPress: () => router.push('/scan') }}
        />
      </>
    );
  }

  return (
    <>
      {toolbar}
      <GroupedList onRefresh={connections.length > 0 ? refresh : undefined}>
        {connections.length > 0 && !needle ? (
          <Group title={t('home.opngw')}>
            {connections.map((c) => (
              <ConnectionRow key={c.origin} connection={c} waiting={pending[c.origin] ?? null} />
            ))}
          </Group>
        ) : null}
        {list.length === 0 && all.length > 0 ? (
          <Text style={{ fontSize: 15, color: muted, textAlign: 'center', marginTop: 16 }}>
            {t('codes.noMatch')}
          </Text>
        ) : null}
        {pinned.length > 0 ? (
          <Group title={t('codes.favorites')}>
            {pinned.map((account, index) => (
              <CodeListRow
                key={account.id}
                account={account}
                first={index === 0}
                last={index === pinned.length - 1}
              />
            ))}
          </Group>
        ) : null}
        {others.length > 0 ? (
          <Group title={pinned.length > 0 || connections.length > 0 ? t('codes.all') : undefined}>
            {others.map((account, index) => (
              <CodeListRow
                key={account.id}
                account={account}
                first={index === 0}
                last={index === others.length - 1}
              />
            ))}
          </Group>
        ) : null}
      </GroupedList>
    </>
  );
}
