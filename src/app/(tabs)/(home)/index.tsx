import { Stack, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { pendingChallenges } from '@/lib/challenges';
import { t } from '@/lib/i18n';
import { connectionTitle, useConnections, type Connection } from '@/lib/opngw';
import { checkPendingOnce } from '@/lib/push';
import { Empty, Row, Screen, Section } from '@/ui/native';
import { showInfo } from '@/ui/tip';

/**
 * The sign-in tab (the start screen): the opngw accounts whose sign-ins this device confirms, one
 * row each. A waiting sign-in shows in the row and a tap opens it; otherwise a tap opens the
 * account. Pull down to look for requests a push did not bring.
 */
export default function SignIn() {
  const connections = useConnections();
  const [pending, setPending] = useState<Record<string, string | null>>({});

  const loadPending = useCallback(async (list: Connection[]) => {
    const entries = await Promise.all(
      list.map(async (c) => {
        const open = c.pending ? [] : await pendingChallenges(c).catch(() => []);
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

  function open(c: Connection) {
    if (c.pending) {
      router.push({ pathname: '/pairing', params: { origin: c.origin } });
      return;
    }
    const id = pending[c.origin];
    if (id) router.push({ pathname: '/challenge', params: { origin: c.origin, id } });
    else router.push({ pathname: '/connection', params: { origin: c.origin } });
  }

  const toolbar = (
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.Button
        icon="info.circle"
        accessibilityLabel={t('info.label')}
        onPress={() => showInfo(t('tab.signIn'), t('info.signIn'))}
      />
      <Stack.Toolbar.Button
        icon="plus"
        accessibilityLabel={t('opngw.connect')}
        onPress={() => router.push('/connect')}
      />
    </Stack.Toolbar>
  );

  if (connections.length === 0) {
    return (
      <>
        {toolbar}
        <Empty
          title={t('home.noAccounts')}
          description={t('home.noAccountsHint')}
          icon={{ sf: 'checkmark.shield', md: 'verified_user' }}
          action={{ label: t('opngw.connect'), onPress: () => router.push('/connect') }}
        />
      </>
    );
  }

  return (
    <>
      {toolbar}
      <Screen onRefresh={() => loadPending(connections)}>
        <Section>
          {connections.map((c) => {
            const host = c.origin.replace(/^https?:\/\//, '');
            const waiting = pending[c.origin];
            return (
              <Row
                key={c.origin}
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
                onPress={() => open(c)}
              />
            );
          })}
        </Section>
      </Screen>
    </>
  );
}
