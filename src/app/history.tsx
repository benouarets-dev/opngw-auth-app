import { Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';

import { allChallenges, type Challenge } from '@/lib/challenges';
import { t } from '@/lib/i18n';
import { connectionTitle, getConnection } from '@/lib/opngw';
import { HistoryRow } from '@/ui/history-row';
import { Row, Screen, Section } from '@/ui/native';

/** All sign-in requests of an account the console keeps (the last 24 hours, up to 50). */
export default function History() {
  const { origin } = useLocalSearchParams<{ origin: string }>();
  const connection = origin ? getConnection(origin) : undefined;
  const [list, setList] = useState<Challenge[] | null>(null);

  const load = useCallback(async () => {
    if (!connection) return;
    setList(await allChallenges(connection).catch(() => []));
    // The origin identifies the connection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origin]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const counts = (list ?? []).reduce<Record<string, number>>((all, c) => {
    all[c.status] = (all[c.status] ?? 0) + 1;
    return all;
  }, {});
  const summary = [
    counts.approved ? t('history.countApproved', String(counts.approved)) : null,
    counts.denied ? t('history.countDenied', String(counts.denied)) : null,
    counts.expired ? t('history.countExpired', String(counts.expired)) : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      <Stack.Screen options={{ title: connection ? connectionTitle(connection) : '' }} />
      <Screen onRefresh={load}>
        <Section
          title={summary ? `${t('connection.history')} · ${summary}` : t('connection.history')}>
          {list === null ? (
            <Row title={t('connection.historyLoading')} />
          ) : list.length === 0 ? (
            <Row title={t('connection.historyEmpty')} icon={{ sf: 'clock', md: 'schedule' }} />
          ) : (
            list.map((c) => <HistoryRow key={c.id} origin={origin} request={c} />)
          )}
        </Section>
      </Screen>
    </>
  );
}
