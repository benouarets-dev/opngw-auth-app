import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { allChallenges, pendingChallenges, type Challenge } from '@/lib/challenges';
import { t } from '@/lib/i18n';
import {
  connectionTitle,
  disconnect,
  setConnectionAlias,
  setPush,
  useConnections,
  type Connection,
} from '@/lib/opngw';
import { HistoryRow } from '@/ui/history-row';
import { DetailList } from '@/ui/kit';
import { Empty, Row, Screen, Section, ToggleRow } from '@/ui/native';
import { toast } from '@/ui/toast';
import { askToAllowNotifications, showInfo } from '@/ui/tip';

/** How many past sign-in requests the account page lists; the rest are under Show all. */
const HISTORY = 5;

/**
 * One connected opngw account (`/connection?origin=…`): whether its sign-in requests come to this
 * device by notification, a look for open requests, its alias, the recent sign-in requests and how
 * each ended, and disconnecting it.
 */
export default function ConnectionDetail() {
  const { origin } = useLocalSearchParams<{ origin: string }>();
  const connection = useConnections().find((c) => c.origin === origin);
  const [checking, setChecking] = useState(false);
  const [history, setHistory] = useState<Challenge[] | null>(null);

  const loadHistory = useCallback(async () => {
    if (!connection || connection.pending) return;
    setHistory(await allChallenges(connection).catch(() => []));
    // The origin identifies the connection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connection?.origin, connection?.pending]);

  // The history of sign-in requests, loaded whenever the page comes into view.
  useFocusEffect(
    useCallback(() => {
      void loadHistory();
    }, [loadHistory])
  );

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
      if (result === 'denied') askToAllowNotifications();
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
      <Screen onRefresh={connection.pending ? undefined : loadHistory}>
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
        <Section title={t('connection.notifications')}>
          <ToggleRow
            icon={{ sf: 'bell.badge', md: 'notifications' }}
            disabled={connection.pending}
            title={t('connection.push')}
            value={connection.push}
            onChange={(on) => void togglePush(connection, on)}
          />
        </Section>
        <Section>
          <Row
            title={t('connection.check')}
            icon={{ sf: 'arrow.clockwise', md: 'refresh' }}
            onPress={checking ? undefined : () => void check(connection)}
          />
          <Row
            title={connection.alias ? t('alias.change') : t('alias.set')}
            value={connection.alias}
            icon={{ sf: 'pencil', md: 'edit' }}
            onPress={() => editAlias(connection)}
          />
        </Section>
        {connection.pending ? null : (
          <Section title={t('connection.history')}>
            {history === null ? (
              <Row title={t('connection.historyLoading')} />
            ) : history.length === 0 ? (
              <Row title={t('connection.historyEmpty')} icon={{ sf: 'clock', md: 'schedule' }} />
            ) : (
              <>
                {history.slice(0, HISTORY).map((c) => (
                  <HistoryRow key={c.id} origin={connection.origin} request={c} />
                ))}
                {history.length > HISTORY ? (
                  <Row
                    title={t('history.showAll', String(history.length))}
                    icon={{ sf: 'list.bullet', md: 'list' }}
                    chevron
                    onPress={() =>
                      router.push({ pathname: '/history', params: { origin: connection.origin } })
                    }
                  />
                ) : null}
              </>
            )}
          </Section>
        )}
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
