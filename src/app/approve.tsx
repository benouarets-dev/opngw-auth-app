import { router, useLocalSearchParams } from 'expo-router';

import {
  approveChallenge,
  approveWithHandoff,
  denyChallenge,
  getChallenge,
} from '@/lib/challenges';
import { t } from '@/lib/i18n';
import { getConnection } from '@/lib/opngw';
import { ChallengeView } from '@/ui/challenge-view';
import { Empty } from '@/ui/native';

const ID = /^[A-Za-z0-9_-]{1,128}$/;

/**
 * A sign-in in the browser on this iPhone (`opngw-auth://approve?origin=…&challenge=…&handoff=…`,
 * opened by the console's sign-in page): Yes or No with Face ID, no number, as the handoff code
 * proves the request comes from this device's browser. If the console finds it does not (another
 * network: 409 handoff_not_same_device), the sheet asks for the number instead.
 */
export default function SameDeviceApproval() {
  const params = useLocalSearchParams<{ origin?: string; challenge?: string; handoff?: string }>();
  const connection = params.origin ? getConnection(params.origin) : undefined;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const id = params.challenge;
  const handoff = params.handoff;

  if (!connection || connection.pending || !id || !ID.test(id) || !handoff || !ID.test(handoff)) {
    return (
      <Empty
        title={t('challenge.unavailable')}
        description={connection ? undefined : t('approve.unknownConsole')}
        icon={{ sf: 'exclamationmark.triangle', md: 'warning' }}
        action={{ label: t('common.close'), onPress: close }}
      />
    );
  }
  return (
    <ChallengeView
      origin={connection.origin}
      sameDevice
      load={() => getChallenge(connection, id)}
      approve={(number) =>
        number === undefined
          ? approveWithHandoff(connection, id, handoff)
          : approveChallenge(connection, id, number)
      }
      deny={(report) => denyChallenge(connection, id, report)}
      done={close}
    />
  );
}
