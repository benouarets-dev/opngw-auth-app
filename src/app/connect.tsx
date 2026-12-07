import * as Haptics from 'expo-haptics';
import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { t } from '@/lib/i18n';
import { CLOUD_ORIGIN, connect, normalizeOrigin } from '@/lib/opngw';
import { Field } from '@/ui/form';
import { Row, Screen, Section } from '@/ui/native';
import { toast } from '@/ui/toast';
import { askToAllowNotifications, showInfo } from '@/ui/tip';

/**
 * Connects an opngw account for sign-in confirmations. The way to do it is the QR code the console
 * shows under Settings › Sign-in & security › Mobile apps; signing in through the browser at opngw Cloud or a
 * typed address is kept under Advanced.
 */
export default function Connect() {
  const [advanced, setAdvanced] = useState(false);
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
      // Push not ready is no error: the connection works, requests show when the app opens.
      if (result.push === 'denied') askToAllowNotifications();
      else toast(t('connect.done'));
      router.back();
    } catch (error) {
      Alert.alert(t('connect.failed'), error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="info.circle"
          accessibilityLabel={t('info.label')}
          onPress={() => showInfo(t('connect.title'), t('info.connect'))}
        />
      </Stack.Toolbar>
      <Screen>
        <Section>
          <Row
            title={t('connect.scan')}
            icon={{ sf: 'qrcode.viewfinder', md: 'qr_code_scanner' }}
            onPress={() => router.replace('/scan')}
          />
        </Section>
        <Section>
          <Row
            title={t('connect.advanced')}
            icon={
              advanced
                ? { sf: 'chevron.down', md: 'expand_more' }
                : { sf: 'chevron.right', md: 'chevron_right' }
            }
            onPress={() => setAdvanced(!advanced)}
          />
        </Section>
        {advanced ? (
          <>
            <Section>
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
                title={t('connect.browser')}
                icon={{ sf: 'person.badge.key', md: 'passkey' }}
                onPress={busy || (own && !address.trim()) ? undefined : run}
              />
            </Section>
          </>
        ) : null}
      </Screen>
    </>
  );
}
