import { Stack, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { pendingChallenges } from '@/lib/challenges';
import { t } from '@/lib/i18n';
import { useConnections, type Connection } from '@/lib/opngw';
import { checkPendingOnce } from '@/lib/push';
import { useAccounts } from '@/lib/vault';
import { CodeRow } from '@/ui/code-row';
import { SymbolIcon } from '@/ui/kit/internal/symbol';
import { card, ink, muted, tint } from '@/ui/look';
import { Empty } from '@/ui/native';
import { OpngwCard } from '@/ui/opngw-card';

/**
 * The start screen: the connected opngw accounts with their sign-in status first, then the codes
 * of all other services. A search appears once there are more than a few codes.
 */
export default function Home() {
  const accounts = useAccounts();
  const connections = useConnections();
  const [filter, setFilter] = useState('');
  const [pending, setPending] = useState<Record<string, string | null>>({});
  const [refreshing, setRefreshing] = useState(false);
  const needle = filter.trim().toLowerCase();
  const shown = needle
    ? accounts.filter((a) => `${a.issuer} ${a.label}`.toLowerCase().includes(needle))
    : accounts;

  const loadPending = useCallback(async (list: Connection[]) => {
    const entries = await Promise.all(
      list.map(async (c) => {
        const open = await pendingChallenges(c).catch(() => []);
        return [c.origin, open[0]?.id ?? null] as const;
      })
    );
    setPending(Object.fromEntries(entries));
  }, []);

  // Every connected console, also without push: a lost or undelivered push still shows up here.
  const origins = connections.map((c) => c.origin).join(',');
  useFocusEffect(
    useCallback(() => {
      checkPendingOnce(origins ? origins.split(',') : []);
      void loadPending(connections);
      // `origins` stands for the list.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [origins, loadPending])
  );

  async function refresh() {
    setRefreshing(true);
    await loadPending(connections);
    setRefreshing(false);
  }

  const toolbar = (
    <>
      {accounts.length > 3 ? (
        <Stack.SearchBar
          placeholder={t('codes.search')}
          onChangeText={(e) => setFilter(e.nativeEvent.text)}
        />
      ) : null}
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu icon="plus" title={t('add.title')}>
          <Stack.Toolbar.MenuAction icon="qrcode.viewfinder" onPress={() => router.push('/scan')}>
            {t('add.scan')}
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction icon="keyboard" onPress={() => router.push('/add')}>
            {t('add.manual')}
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction icon="checkmark.shield" onPress={() => router.push('/connect')}>
            {t('opngw.connect')}
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
    </>
  );

  if (accounts.length === 0 && connections.length === 0) {
    return (
      <>
        {toolbar}
        <Empty
          title={t('codes.empty')}
          description={t('codes.emptyHint')}
          icon={{ sf: 'key.viewfinder', md: 'qr_code_scanner' }}
          action={{ label: t('add.scan'), onPress: () => router.push('/scan') }}
        />
      </>
    );
  }

  return (
    <>
      {toolbar}
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.page}
        refreshControl={
          connections.length > 0 ? (
            <RefreshControl refreshing={refreshing} onRefresh={refresh} />
          ) : undefined
        }>
        {connections.length > 0 && !needle ? (
          <View style={styles.group}>
            <Text style={styles.heading}>{t('home.signIn')}</Text>
            {connections.map((c) => (
              <OpngwCard key={c.origin} connection={c} pending={pending[c.origin] ?? null} />
            ))}
          </View>
        ) : null}

        <View style={styles.group}>
          <Text style={styles.heading}>{t('home.codes')}</Text>
          {accounts.length === 0 ? (
            <Pressable
              onPress={() => router.push('/scan')}
              accessibilityRole="button"
              style={({ pressed }) => [styles.add, pressed && { opacity: 0.6 }]}>
              <SymbolIcon icon={{ sf: 'qrcode.viewfinder', md: 'qr_code_scanner' }} color={tint} />
              <View style={{ flex: 1 }}>
                <Text style={styles.addTitle}>{t('home.addFirst')}</Text>
                <Text style={styles.addHint}>{t('home.addFirstHint')}</Text>
              </View>
            </Pressable>
          ) : shown.length === 0 ? (
            <Text style={styles.none}>{t('codes.noMatch')}</Text>
          ) : (
            shown.map((account) => <CodeRow key={account.id} account={account} />)
          )}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 16, paddingBottom: 32, gap: 28 },
  group: { gap: 12 },
  heading: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: muted,
    marginLeft: 4,
    marginTop: 8,
  },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: card,
    borderRadius: 20,
    borderCurve: 'continuous',
    padding: 16,
  },
  addTitle: { fontSize: 16, fontWeight: '600', color: ink },
  addHint: { fontSize: 13, color: muted, marginTop: 2 },
  none: { fontSize: 15, color: muted, marginLeft: 4 },
});
