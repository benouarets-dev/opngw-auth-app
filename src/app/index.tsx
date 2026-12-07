import { Stack, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { t } from '@/lib/i18n';
import { useConnections } from '@/lib/opngw';
import { checkPendingOnce } from '@/lib/push';
import { useAccounts } from '@/lib/vault';
import { CodeRow } from '@/ui/code-row';
import { Empty } from '@/ui/native';

/** The codes of all accounts, a search over them, and adding one by QR code or by its key. */
export default function Codes() {
  const accounts = useAccounts();
  const connections = useConnections();
  const [filter, setFilter] = useState('');
  const needle = filter.trim().toLowerCase();
  const shown = needle
    ? accounts.filter((a) => `${a.issuer} ${a.label}`.toLowerCase().includes(needle))
    : accounts;

  // Every connected console, also without push: a lost or undelivered push still shows up here.
  const origins = connections.map((c) => c.origin).join(',');
  useFocusEffect(useCallback(() => checkPendingOnce(origins ? origins.split(',') : []), [origins]));

  return (
    <>
      {accounts.length > 3 ? (
        <Stack.SearchBar
          placeholder={t('codes.search')}
          onChangeText={(e) => setFilter(e.nativeEvent.text)}
        />
      ) : null}
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button
          icon="gearshape"
          accessibilityLabel={t('settings.title')}
          onPress={() => router.push('/settings')}
        />
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu icon="plus" title={t('add.title')}>
          <Stack.Toolbar.MenuAction icon="qrcode.viewfinder" onPress={() => router.push('/scan')}>
            {t('add.scan')}
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction icon="keyboard" onPress={() => router.push('/add')}>
            {t('add.manual')}
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
      {accounts.length === 0 ? (
        <Empty
          title={t('codes.empty')}
          description={t('codes.emptyHint')}
          icon={{ sf: 'key.viewfinder', md: 'qr_code_scanner' }}
          action={{ label: t('add.scan'), onPress: () => router.push('/scan') }}
        />
      ) : (
        <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.list}>
          {shown.map((account) => (
            <CodeRow key={account.id} account={account} />
          ))}
        </ScrollView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12 },
});
