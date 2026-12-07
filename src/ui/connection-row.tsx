import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { pendingChallenges } from '@/lib/challenges';
import { t } from '@/lib/i18n';
import { connectionTitle, useConnections, type Connection } from '@/lib/opngw';
import { checkPendingOnce } from '@/lib/push';

import { Row } from './native';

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
 * (a tap opens the account).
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
    else if (waiting)
      router.push({ pathname: '/challenge', params: { origin: c.origin, id: waiting } });
    else router.push({ pathname: '/connection', params: { origin: c.origin } });
  }

  return (
    <Row
      title={connectionTitle(c)}
      subtitle={
        c.pending
          ? t('home.confirmDevice')
          : waiting
            ? t('home.waiting')
            : `${c.alias ? c.email || host : host} · ${c.push ? t('home.ready') : t('home.noPush')}`
      }
      icon={{ sf: 'checkmark.shield.fill', md: 'verified_user', color: '#0C0E12' }}
      tile
      badge={c.pending ? '!' : waiting ? '1' : undefined}
      chevron
      onPress={open}
    />
  );
}
