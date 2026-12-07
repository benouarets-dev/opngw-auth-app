import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';

import { t } from '@/lib/i18n';
import { parseConnectLink } from '@/lib/link';
import { connectWithCode, getConnection, type ConnectResult } from '@/lib/opngw';
import { Empty, Loading } from '@/ui/native';

/**
 * Connects the console of a connect link (`/link?origin=…&code=…`, from the scanner or a Universal
 * Link): asks first, since a link can come from anywhere, then trades the code for an app session.
 */
export default function ConnectLink() {
  const params = useLocalSearchParams<{ origin?: string; code?: string }>();
  // Checked again: the route can also be opened with made-up parameters.
  const link =
    params.origin && params.code
      ? parseConnectLink(`${params.origin}/authenticator/connect?code=${params.code}`, __DEV__)
      : null;
  const [state, setState] = useState<'ask' | 'busy' | ConnectResult>('ask');
  const started = useRef(false);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!link) {
    return (
      <Empty
        title={t('link.invalid')}
        icon={{ sf: 'qrcode', md: 'qr_code' }}
        action={{ label: t('common.close'), onPress: close }}
      />
    );
  }
  const host = link.origin.replace(/^https?:\/\//, '');

  async function run() {
    if (started.current || !link) return;
    started.current = true;
    setState('busy');
    try {
      const result = await connectWithCode(link.origin, link.code);
      void Haptics.notificationAsync(
        result.ok
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Error
      );
      if (result.ok && result.pairing) {
        router.replace({ pathname: '/pairing', params: { origin: link.origin } });
        return;
      }
      setState(result);
    } catch (error) {
      setState({
        ok: false,
        reason: 'failed',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  if (state === 'busy') return <Loading />;
  if (state === 'ask') {
    const again = getConnection(link.origin);
    return (
      <Empty
        title={t('link.ask', host)}
        description={again ? t('link.again', again.email || host) : t('link.askHint')}
        icon={{ sf: 'person.badge.shield.checkmark', md: 'verified_user' }}
        action={{ label: t('link.connect'), onPress: () => void run() }}
      />
    );
  }
  if (!state.ok) {
    return (
      <Empty
        title={t('connect.failed')}
        description={state.message ?? t('link.expired')}
        icon={{ sf: 'xmark.circle', md: 'cancel' }}
        action={{ label: t('common.close'), onPress: close }}
      />
    );
  }
  return (
    <Empty
      title={t('link.connected', host)}
      description={
        state.push === 'denied'
          ? t('push.denied')
          : state.push === 'unavailable'
            ? t('push.unavailable')
            : t('link.connectedHint')
      }
      icon={{ sf: 'checkmark.shield', md: 'verified_user' }}
      action={{ label: t('common.close'), onPress: close }}
    />
  );
}
