import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { t } from '@/lib/i18n';
import { CLOUD_ORIGIN, connect, normalizeOrigin } from '@/lib/opngw';
import { Field } from '@/ui/form';
import { Row, Screen, Section } from '@/ui/native';
import { toast } from '@/ui/toast';

/** Connects an opngw account (opngw Cloud or an own instance) for sign-in confirmations. */
export default function Connect() {
  const [own, setOwn] = useState(false);
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);

  async function run() {
    let origin = CLOUD_ORIGIN;
    if (own) {
      try {
        origin = normalizeOrigin(address);
      } catch (error) {
        Alert.alert(
          error instanceof Error && error.message === 'https_required'
            ? t('connect.https')
            : t('connect.invalid')
        );
        return;
      }
    }
    setBusy(true);
    try {
      const result = await connect(origin);
      if (!result.ok) {
        if (result.reason === 'failed') Alert.alert(t('connect.failed'), result.message);
        return;
      }
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (result.push === 'denied') Alert.alert(t('push.denied'));
      else if (result.push === 'unavailable') Alert.alert(t('push.unavailable'));
      else toast(t('connect.done'));
      router.back();
    } catch (error) {
      Alert.alert(t('connect.failed'), error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Section footer={t('connect.hint')}>
        {own ? (
          <Field label={t('connect.placeholder')} onChange={setAddress} autoFocus />
        ) : (
          <Row title={t('connect.cloud')} icon={{ sf: 'cloud', md: 'cloud' }} />
        )}
        <Row
          title={own ? t('connect.useCloud') : t('connect.ownInstance')}
          icon={{ sf: 'arrow.left.arrow.right', md: 'swap_horiz' }}
          onPress={() => setOwn(!own)}
        />
      </Section>
      <Section>
        <Row
          title={t('connect.button')}
          icon={{ sf: 'person.badge.key', md: 'passkey' }}
          onPress={busy || (own && !address.trim()) ? undefined : run}
        />
      </Section>
    </Screen>
  );
}
