import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { allChallenges, pendingChallenges, type Challenge } from '@/lib/challenges';
import { formatDateTime } from '@/lib/format';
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

/** How many past sign-in requests the account page lists. */
const HISTORY = 10;

/** How a request in the history looks: its outcome in words, a symbol and colour. */
function statusLook(c: Challenge) {
  const open = c.status === 'pending' && Date.parse(c.expires_at) > Date.now();
  if (open) {
    return {
      label: t('history.pending'),
      sf: 'hourglass',
      md: 'hourglass_top',
      color: '#FF9F0A',
      open,
    } as const;
  }
  switch (c.status) {
    case 'approved':
      return {
        label: t('history.approved'),
        sf: 'checkmark.circle.fill',
        md: 'check_circle',
        color: '#34C759',
        open,
      } as const;
    case 'denied':
      return {
        label: t('history.denied'),
        sf: 'xmark.circle.fill',
        md: 'cancel',
        color: '#FF3B30',
        open,
      } as const;
    default:
      return {
        label: t('history.expired'),
        sf: 'clock.badge.xmark',
        md: 'timer_off',
        color: '#8E8E93',
        open,
      } as const;
  }
}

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

  // The history of sign-in requests, loaded whenever the page comes into view.
  useFocusEffect(
    useCallback(() => {
      if (!connection || connection.pending) return;
      allChallenges(connection)
        .then((list) => setHistory(list.slice(0, HISTORY)))
        .catch(() => setHistory([]));
      // The connection object changes on every save; its origin is what matters.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [connection?.origin, connection?.pending])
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
              history.map((c) => {
                const look = statusLook(c);
                const where = [c.client.browser, c.client.os, c.client.location]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <Row
                    key={c.id}
                    title={look.label}
                    subtitle={[formatDateTime(c.created_at), where].filter(Boolean).join(' · ')}
                    icon={{ sf: look.sf, md: look.md, color: look.color }}
                    chevron={look.open}
                    onPress={
                      look.open
                        ? () =>
                            router.push({
                              pathname: '/challenge',
                              params: { origin: connection.origin, id: c.id },
                            })
                        : undefined
                    }
                  />
                );
              })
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
