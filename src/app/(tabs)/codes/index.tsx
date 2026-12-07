import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { t } from '@/lib/i18n';
import { setSortOrder, sorted, useAccounts, useSortOrder, type Account } from '@/lib/vault';
import { CodeListRow } from '@/ui/code-list-row';
import { muted } from '@/ui/look';
import { Empty } from '@/ui/native';
import { Tip } from '@/ui/tip';

/**
 * The codes tab: every service with two-step sign-in codes, favorites first, each with its current
 * code and a ring for the time left. Quiet on purpose: no cards, no lines, one accent colour. A tap
 * copies, touch and hold opens a menu with a preview, swipes pin or remove, Edit reorders.
 */
export default function Codes() {
  const all = useAccounts();
  const order = useSortOrder();
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState(false);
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
      {all.length > 1 ? (
        <Stack.Toolbar placement="left">
          <Stack.Toolbar.Button
            onPress={() => {
              // Reordering is by hand, so the list shows that order while editing.
              if (!editing) void setSortOrder('manual');
              setEditing(!editing);
            }}>
            {editing ? t('codes.done') : t('codes.edit')}
          </Stack.Toolbar.Button>
        </Stack.Toolbar>
      ) : null}
      <Stack.Toolbar placement="right">
        {all.length > 1 && !editing ? (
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
        {!needle && !editing ? (
          <Tip id="codes" title={t('tips.codes.title')} text={t('tips.codes')} />
        ) : null}
        {list.length === 0 ? <Text style={styles.none}>{t('codes.noMatch')}</Text> : null}
        {pinned.length > 0 ? (
          <Group title={t('codes.favorites')} accounts={pinned} editing={editing} />
        ) : null}
        {others.length > 0 ? (
          <Group
            title={pinned.length > 0 ? t('codes.all') : undefined}
            accounts={others}
            editing={editing}
          />
        ) : null}
      </ScrollView>
    </>
  );
}

/** A section without frame or lines: a small heading and the rows on the screen's background. */
function Group({
  title,
  accounts,
  editing,
}: {
  title?: string;
  accounts: Account[];
  editing: boolean;
}) {
  return (
    <View>
      {title ? (
        <Text style={styles.heading} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      {accounts.map((account, index) => (
        <CodeListRow
          key={account.id}
          account={account}
          editing={editing}
          first={index === 0}
          last={index === accounts.length - 1}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingTop: 4, paddingBottom: 40, gap: 20 },
  heading: {
    fontSize: 13,
    fontWeight: '600',
    color: muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginLeft: 20,
    marginBottom: 2,
  },
  none: { fontSize: 15, color: muted, textAlign: 'center', marginTop: 24 },
});
