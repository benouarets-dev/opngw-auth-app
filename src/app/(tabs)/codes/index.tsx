import { Stack, router } from 'expo-router';
import { Fragment, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { t } from '@/lib/i18n';
import { setSortOrder, sorted, useAccounts, useSortOrder, type Account } from '@/lib/vault';
import { CodeListRow } from '@/ui/code-list-row';
import { group, muted, separator } from '@/ui/look';
import { Empty } from '@/ui/native';

/**
 * The codes tab: every service with two-step sign-in codes, pinned ones first, each with its
 * current code and a ring for the time left. A tap copies a code; its info button opens it.
 */
export default function Codes() {
  const all = useAccounts();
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

  if (all.length === 0) {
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
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.page}>
        {list.length === 0 ? <Text style={styles.none}>{t('codes.noMatch')}</Text> : null}
        {pinned.length > 0 ? <Group title={t('codes.favorites')} accounts={pinned} /> : null}
        {others.length > 0 ? (
          <Group title={pinned.length > 0 ? t('codes.all') : undefined} accounts={others} />
        ) : null}
      </ScrollView>
    </>
  );
}

/** An inset grouped section, like the system's settings lists. */
function Group({ title, accounts }: { title?: string; accounts: Account[] }) {
  return (
    <View style={styles.section}>
      {title ? (
        <Text style={styles.heading} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      <View style={styles.group}>
        {accounts.map((account, index) => (
          <Fragment key={account.id}>
            {index > 0 ? <View style={styles.separator} /> : null}
            <CodeListRow account={account} />
          </Fragment>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32, gap: 24 },
  section: { gap: 8 },
  heading: {
    fontSize: 13,
    fontWeight: '600',
    color: muted,
    textTransform: 'uppercase',
    marginLeft: 16,
  },
  group: {
    backgroundColor: group,
    borderRadius: 14,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: separator, marginLeft: 70 },
  none: { fontSize: 15, color: muted, textAlign: 'center', marginTop: 24 },
});
