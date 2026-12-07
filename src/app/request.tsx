import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { getChallenge, type Challenge } from '@/lib/challenges';
import { formatDateTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import { connectionTitle, getConnection } from '@/lib/opngw';
import { isOpen, requestLook } from '@/ui/history-row';
import { DetailList, StatusHero } from '@/ui/kit';
import { Empty, Row, Screen, Section } from '@/ui/native';

/**
 * One sign-in request from the history (`/request?origin=…&id=…`): how it ended, when, and where
 * it came from. One that is still open can be answered from here.
 */
export default function RequestDetail() {
  const { origin, id } = useLocalSearchParams<{ origin: string; id: string }>();
  const connection = origin ? getConnection(origin) : undefined;
  const [request, setRequest] = useState<Challenge | null | 'gone'>(null);

  useEffect(() => {
    if (!connection || !id) return;
    getChallenge(connection, id)
      .then(setRequest)
      .catch(() => setRequest('gone'));
    // Loaded once per screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!connection || request === 'gone') {
    return (
      <Empty
        title={t('challenge.unavailable')}
        icon={{ sf: 'exclamationmark.triangle', md: 'warning' }}
        action={{ label: t('common.close'), onPress: () => router.back() }}
      />
    );
  }
  if (request === null) return <Screen>{null}</Screen>;

  const look = requestLook(request);
  const open = isOpen(request);
  const surface = request.surface === 'platform' ? t('request.platform') : t('request.console');

  return (
    <>
      <Stack.Screen options={{ title: look.label }} />
      <Screen>
        <Section>
          <StatusHero
            title={look.label}
            subtitle={formatDateTime(request.created_at)}
            icon={{ sf: look.sf, md: look.md }}
            tone={
              open
                ? 'warning'
                : request.status === 'approved'
                  ? 'success'
                  : request.status === 'denied'
                    ? 'danger'
                    : 'neutral'
            }
          />
        </Section>
        {open ? (
          <Section>
            <Row
              title={t('request.answer')}
              icon={{ sf: 'hand.tap.fill', md: 'touch_app', color: '#FF9F0A' }}
              tile
              chevron
              onPress={() =>
                router.push({
                  pathname: '/challenge',
                  params: { origin: connection.origin, id: request.id },
                })
              }
            />
          </Section>
        ) : null}
        <Section title={t('request.from')}>
          <DetailList
            items={[
              ...(request.client.browser
                ? [{ label: t('request.browser'), value: request.client.browser }]
                : []),
              ...(request.client.os ? [{ label: t('request.os'), value: request.client.os }] : []),
              ...(request.client.location
                ? [{ label: t('challenge.location'), value: request.client.location }]
                : []),
              ...(request.client.ip
                ? [{ label: t('challenge.ip'), value: request.client.ip, mono: true }]
                : []),
            ]}
          />
        </Section>
        <Section title={t('request.details')}>
          <DetailList
            items={[
              { label: t('connection.account'), value: request.account },
              {
                label: t('request.signInTo'),
                value: `${surface} · ${connectionTitle(connection)}`,
              },
              { label: t('request.asked'), value: formatDateTime(request.created_at) },
              { label: t('request.expires'), value: formatDateTime(request.expires_at) },
            ]}
          />
        </Section>
      </Screen>
    </>
  );
}
