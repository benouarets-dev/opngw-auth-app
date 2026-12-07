import * as Haptics from 'expo-haptics';
import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { copyCode } from '@/lib/codes';
import { t } from '@/lib/i18n';
import { deleteAccount, subtitle, title, useAccounts, type Account } from '@/lib/vault';
import { Empty, Row, Screen, Section } from '@/ui/native';
import { toast } from '@/ui/toast';

/**
 * The codes tab: every service with two-step sign-in codes, one row each like other authenticator
 * apps. The code is one tap away on the account's screen; a swipe or a long press copies it.
 */
export default function Codes() {
  const accounts = useAccounts();
  const [filter, setFilter] = useState('');
  const needle = filter.trim().toLowerCase();
  const shown = needle
    ? accounts.filter((a) =>
        `${a.alias ?? ''} ${a.issuer} ${a.label}`.toLowerCase().includes(needle)
      )
    : accounts;

  async function copy(account: Account) {
    if (!(await copyCode(account))) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast(t('codes.copied'));
  }

  function confirmDelete(account: Account) {
    Alert.alert(t('account.deleteConfirm', title(account)), t('account.deleteHint'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('account.delete'),
        style: 'destructive',
        onPress: () => void deleteAccount(account.id),
      },
    ]);
  }

  const toolbar = (
    <>
      {accounts.length > 4 ? (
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
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
    </>
  );

  if (accounts.length === 0) {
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
      <Screen>
        <Section>
          {shown.map((account) => (
            <Row
              key={account.id}
              title={title(account)}
              subtitle={subtitle(account)}
              avatar={title(account)}
              chevron
              onPress={() => router.push({ pathname: '/account/[id]', params: { id: account.id } })}
              menu={[
                {
                  label: t('codes.copy'),
                  icon: { sf: 'doc.on.doc', md: 'content_copy' },
                  onPress: () => void copy(account),
                },
                {
                  label: t('account.delete'),
                  destructive: true,
                  onPress: () => confirmDelete(account),
                },
              ]}
              swipeActions={[
                {
                  label: t('codes.copy'),
                  icon: { sf: 'doc.on.doc', md: 'content_copy' },
                  onPress: () => void copy(account),
                },
              ]}
            />
          ))}
          {shown.length === 0 ? <Row title={t('codes.noMatch')} /> : null}
        </Section>
      </Screen>
    </>
  );
}
