import Constants from 'expo-constants';
import { Stack, router } from 'expo-router';

import { t } from '@/lib/i18n';
import { canConfirmWithBiometrics, setLockEnabled, useLockEnabled } from '@/lib/lock';
import { connectionTitle, useConnections } from '@/lib/opngw';
import { useAccounts } from '@/lib/vault';
import { Row, Screen, Section, ToggleRow } from '@/ui/native';
import { showInfo } from '@/ui/tip';

/** The settings tab: the app lock, the connected opngw accounts, and where the keys are kept. */
export default function Settings() {
  const lock = useLockEnabled();
  const connections = useConnections();
  const accounts = useAccounts();
  const biometrics = canConfirmWithBiometrics();

  return (
    <>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="info.circle"
          accessibilityLabel={t('info.label')}
          onPress={() => showInfo(t('settings.title'), t('info.settings'))}
        />
      </Stack.Toolbar>
      <Screen>
        <Section title={t('settings.security')}>
          <ToggleRow
            title={t('lock.toggle')}
            value={lock}
            disabled={!biometrics}
            onChange={(on) => void setLockEnabled(on, t('lock.prompt'))}
          />
        </Section>

        <Section title={t('opngw.title')}>
          {connections.map((connection) => {
            const host = connection.origin.replace(/^https?:\/\//, '');
            return (
              <Row
                key={connection.origin}
                title={connectionTitle(connection)}
                subtitle={host}
                icon={{ sf: 'checkmark.shield.fill', md: 'verified_user', color: '#0C0E12' }}
                tile
                value={connection.push ? t('opngw.active') : t('opngw.paused')}
                chevron
                onPress={() =>
                  router.push({ pathname: '/connection', params: { origin: connection.origin } })
                }
              />
            );
          })}
          <Row
            title={t('opngw.connect')}
            icon={{ sf: 'plus.circle', md: 'add_circle' }}
            onPress={() => router.push('/connect')}
          />
        </Section>

        <Section>
          <Row
            title={t('settings.codes')}
            value={String(accounts.length)}
            icon={{ sf: 'key.fill', md: 'key' }}
          />
          <Row
            title={t('settings.version')}
            value={Constants.expoConfig?.version ?? ''}
            icon={{ sf: 'info.circle', md: 'info' }}
          />
        </Section>
      </Screen>
    </>
  );
}
