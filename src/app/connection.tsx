import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { pendingChallenges } from '@/lib/challenges';
import { t } from '@/lib/i18n';
import {
  connectionTitle,
  disconnect,
  setConnectionAlias,
  setPush,
  useConnections,
  type Connection,
} from '@/lib/opngw';
import { DetailList } from '@/ui/kit';
import { Empty, Row, Screen, Section, ToggleRow } from '@/ui/native';
import { toast } from '@/ui/toast';
import { showInfo } from '@/ui/tip';

/**
 * One connected opngw account (`/connection?origin=…`): whether its sign-in requests come to this
 * device, a look for open requests, and disconnecting it.
 */
export default function ConnectionDetail() {
  const { origin } = useLocalSearchParams<{ origin: string }>();
  const connection = useConnections().find((c) => c.origin === origin);
  const [checking, setChecking] = useState(false);

  if (!connection) {
    return (
      <Empty
        title={t('connection.gone')}
        icon={{ sf: 'person.badge.minus', md: 'person_remove' }}
        action={{ label: t('common.close'), onPress: () => router.back() }}
      />
    );
  }
  const host = connection.origin.replace(/^https?:\/\//, '');

  async function togglePush(current: Connection, on: boolean) {
    try {
      const result = await setPush(current, on);
      if (result === 'denied') Alert.alert(t('push.denied'));
      if (result === 'unavailable') toast(t('push.unavailable'), 'info');
    } catch (error) {
      // The console's push delivery is not ready yet: said quietly, not as an error.
      console.info('push', error);
      toast(t('push.unavailable'), 'info');
    }
  }

  async function check(current: Connection) {
    setChecking(true);
    try {
      const open = await pendingChallenges(current);
      if (open.length > 0) {
        router.push({ pathname: '/challenge', params: { origin: current.origin, id: open[0].id } });
      } else {
        toast(t('connection.noRequests'), 'info');
      }
    } catch (error) {
      Alert.alert(t('common.error'), error instanceof Error ? error.message : String(error));
    } finally {
      setChecking(false);
    }
  }

  function editAlias(current: Connection) {
    Alert.prompt(
      t('alias.title'),
      t('alias.hint'),
      (alias) => {
        if (alias !== undefined) void setConnectionAlias(current.origin, alias);
      },
      'plain-text',
      current.alias ?? ''
    );
  }

  function confirmDisconnect(current: Connection) {
    Alert.alert(t('opngw.disconnectConfirm', host), t('opngw.disconnectHint'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('opngw.disconnect'),
        style: 'destructive',
        onPress: async () => {
          await disconnect(current.origin);
          router.back();
        },
      },
    ]);
  }

  return (
    <>
      <Stack.Screen options={{ title: connectionTitle(connection) }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="info.circle"
          accessibilityLabel={t('info.label')}
          onPress={() =>
            showInfo(
              connectionTitle(connection),
              connection.pending ? t('info.pending') : t('info.connection')
            )
          }
        />
      </Stack.Toolbar>
      <Screen>
        {connection.pending ? (
          <Section>
            <Row
              title={t('pairing.title')}
              icon={{ sf: 'checkmark.shield', md: 'verified_user' }}
              chevron
              onPress={() =>
                router.push({ pathname: '/pairing', params: { origin: connection.origin } })
              }
            />
          </Section>
        ) : null}
        <Section>
          <ToggleRow
            icon={{ sf: 'bell.badge', md: 'notifications' }}
            disabled={connection.pending}
            title={t('connection.push')}
            value={connection.push}
            onChange={(on) => void togglePush(connection, on)}
          />
          <Row
            title={t('connection.check')}
            icon={{ sf: 'arrow.clockwise', md: 'refresh' }}
            onPress={checking ? undefined : () => void check(connection)}
          />
        </Section>
        <Section>
          <Row
            title={connection.alias ? t('alias.change') : t('alias.set')}
            value={connection.alias}
            icon={{ sf: 'pencil', md: 'edit' }}
            onPress={() => editAlias(connection)}
          />
        </Section>
        <Section>
          <DetailList
            items={[
              { label: t('connection.account'), value: connection.email || '—' },
              { label: t('connection.console'), value: host, mono: true },
            ]}
          />
        </Section>
        <Section>
          <Row
            title={t('opngw.disconnect')}
            destructive
            onPress={() => confirmDisconnect(connection)}
          />
        </Section>
      </Screen>
    </>
  );
}
