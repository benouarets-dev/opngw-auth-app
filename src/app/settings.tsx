import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert } from 'react-native';

import { t } from '@/lib/i18n';
import { canConfirmWithBiometrics, setLockEnabled, useLockEnabled } from '@/lib/lock';
import { disconnect, setPush, useConnections, type Connection } from '@/lib/opngw';
import { Row, Screen, Section, ToggleRow } from '@/ui/native';

/** The app lock and the opngw accounts whose sign-ins this device confirms. */
export default function Settings() {
  const lock = useLockEnabled();
  const connections = useConnections();
  const biometrics = canConfirmWithBiometrics();

  async function togglePush(connection: Connection, on: boolean) {
    try {
      const result = await setPush(connection, on);
      if (result === 'denied') Alert.alert(t('push.denied'));
      if (result === 'unavailable') Alert.alert(t('push.unavailable'));
    } catch (error) {
      Alert.alert(t('common.error'), error instanceof Error ? error.message : String(error));
    }
  }

  function confirmDisconnect(connection: Connection) {
    const host = new URL(connection.origin).host;
    Alert.alert(t('opngw.disconnectConfirm', host), t('opngw.disconnectHint'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('opngw.disconnect'),
        style: 'destructive',
        onPress: () => void disconnect(connection.origin),
      },
    ]);
  }

  return (
    <Screen>
      <Section title={t('settings.security')} footer={t('lock.footer')}>
        <ToggleRow
          title={t('lock.toggle')}
          value={lock}
          disabled={!biometrics}
          onChange={(on) => void setLockEnabled(on, t('lock.prompt'))}
        />
      </Section>

      <Section title={t('opngw.title')} footer={t('opngw.footer')}>
        {connections.map((connection) => (
          <Row
            key={connection.origin}
            title={connection.email || new URL(connection.origin).host}
            subtitle={new URL(connection.origin).host}
            icon={{ sf: 'person.badge.shield.checkmark', md: 'verified_user' }}
            menu={[
              {
                label: connection.push ? t('opngw.pushOff') : t('opngw.pushOn'),
                icon: connection.push
                  ? { sf: 'bell.slash', md: 'notifications_off' }
                  : { sf: 'bell', md: 'notifications' },
                onPress: () => void togglePush(connection, !connection.push),
              },
              {
                label: t('opngw.disconnect'),
                destructive: true,
                onPress: () => confirmDisconnect(connection),
              },
            ]}
            value={connection.push ? t('opngw.active') : t('opngw.paused')}
          />
        ))}
        <Row
          title={t('opngw.connect')}
          icon={{ sf: 'plus.circle', md: 'add_circle' }}
          onPress={() => router.push('/connect')}
        />
      </Section>

      <Section footer={t('settings.storage')}>
        <Row
          title={t('settings.version')}
          value={Constants.expoConfig?.version ?? ''}
          icon={{ sf: 'info.circle', md: 'info' }}
        />
      </Section>
    </Screen>
  );
}
