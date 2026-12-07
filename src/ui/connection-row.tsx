import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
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
import { checkPending, checkPendingOnce } from '@/lib/push';

import { NativeConnectionRow } from './swift-connection-row';
import { toast } from './toast';
import { askToAllowNotifications } from './tip';
import type { RowAction } from './types';

/**
 * The connected opngw accounts and, per console, the newest sign-in waiting for an answer. Loaded
 * whenever the screen comes into view (also without push, so a lost push still shows up);
 * `refresh` for pull to refresh.
 */
export function useConnectionsWithRequests(): {
  connections: Connection[];
  pending: Record<string, string | null>;
  refresh: () => Promise<void>;
} {
  const connections = useConnections();
  const [pending, setPending] = useState<Record<string, string | null>>({});

  const load = useCallback(async (list: Connection[]) => {
    const entries = await Promise.all(
      list.map(async (c) => {
        const open = c.pending ? [] : await pendingChallenges(c).catch(() => []);
        return [c.origin, open[0]?.id ?? null] as const;
      })
    );
    setPending(Object.fromEntries(entries));
  }, []);

  const origins = connections.map((c) => c.origin).join(',');
  useFocusEffect(
    useCallback(() => {
      checkPendingOnce(origins ? origins.split(',') : []);
      void load(connections);
      // `origins` stands for the list.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [origins, load])
  );

  return { connections, pending, refresh: () => load(connections) };
}

/**
 * One opngw account: a device still to confirm, a waiting sign-in (a tap opens it) or its status
 * (a tap opens the account). Touch and hold or swipe: check for requests, notifications, alias,
 * disconnect.
 */
export function ConnectionRow({
  connection: c,
  waiting,
}: {
  connection: Connection;
  /** Id of the newest sign-in waiting for an answer. */
  waiting: string | null;
}) {
  const host = c.origin.replace(/^https?:\/\//, '');

  function open() {
    if (c.pending) router.push({ pathname: '/pairing', params: { origin: c.origin } });
    else if (waiting) {
      router.push({ pathname: '/challenge', params: { origin: c.origin, id: waiting } });
    } else router.push({ pathname: '/connection', params: { origin: c.origin } });
  }

  async function togglePush() {
    try {
      const result = await setPush(c, !c.push);
      if (result === 'denied') askToAllowNotifications();
      if (result === 'unavailable') toast(t('push.unavailable'), 'info');
    } catch {
      toast(t('push.unavailable'), 'info');
    }
  }

  function editAlias() {
    Alert.prompt(
      t('alias.title'),
      t('alias.hint'),
      (alias) => {
        if (alias !== undefined) void setConnectionAlias(c.origin, alias);
      },
      'plain-text',
      c.alias ?? ''
    );
  }

  function confirmDisconnect() {
    Alert.alert(t('opngw.disconnectConfirm', host), t('opngw.disconnectHint'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('opngw.disconnect'),
        style: 'destructive',
        onPress: () => void disconnect(c.origin),
      },
    ]);
  }

  const alias: RowAction = {
    label: c.alias ? t('alias.change') : t('alias.set'),
    icon: { sf: 'pencil', md: 'edit' },
    tint: '#8E8E93',
    onPress: editAlias,
  };
  const push: RowAction = {
    label: c.push ? t('connection.pushOff') : t('connection.pushOn'),
    icon: c.push
      ? { sf: 'bell.slash', md: 'notifications_off' }
      : { sf: 'bell', md: 'notifications' },
    tint: '#FF9F0A',
    onPress: () => void togglePush(),
  };
  const remove: RowAction = {
    label: t('opngw.disconnect'),
    icon: { sf: 'xmark.circle', md: 'link_off' },
    destructive: true,
    onPress: confirmDisconnect,
  };

  return (
    <NativeConnectionRow
      title={connectionTitle(c)}
      subtitle={
        c.pending
          ? t('home.confirmDevice')
          : waiting
            ? t('home.waiting')
            : `${c.alias ? c.email || host : host} · ${c.push ? t('home.ready') : t('home.noPush')}`
      }
      attention={c.pending === true || waiting !== null}
      badge={c.pending ? '!' : waiting ? '1' : undefined}
      onPress={open}
      menu={
        c.pending
          ? [alias, remove]
          : [
              {
                label: t('connection.check'),
                icon: { sf: 'arrow.clockwise', md: 'refresh' },
                onPress: () => void checkPending([c.origin]),
              },
              push,
              alias,
              remove,
            ]
      }
      swipe={c.pending ? [remove, alias] : [remove, alias, push]}
    />
  );
}
