import { router, useLocalSearchParams } from 'expo-router';

import { approveChallenge, denyChallenge, getChallenge } from '@/lib/challenges';
import { t } from '@/lib/i18n';
import { getConnection } from '@/lib/opngw';
import { ChallengeView } from '@/ui/challenge-view';
import { Empty } from '@/ui/native';

/** A sign-in to confirm, opened from its push (`/challenge?origin=…&id=…`). */
export default function ChallengeScreen() {
  const { origin, id } = useLocalSearchParams<{ origin: string; id: string }>();
  const connection = origin ? getConnection(origin) : undefined;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!connection || !id) {
    return (
      <Empty
        title={t('challenge.unavailable')}
        icon={{ sf: 'exclamationmark.triangle', md: 'warning' }}
        action={{ label: t('common.close'), onPress: close }}
      />
    );
  }
  return (
    <ChallengeView
      origin={connection.origin}
      load={() => getChallenge(connection, id)}
      approve={(number) => approveChallenge(connection, id, number ?? 0)}
      deny={(report) => denyChallenge(connection, id, report)}
      done={close}
    />
  );
}
