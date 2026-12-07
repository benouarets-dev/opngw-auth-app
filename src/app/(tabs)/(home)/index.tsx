import { Stack, router } from 'expo-router';

import { Alert } from 'react-native';

import { t } from '@/lib/i18n';
import { canConfirmWithBiometrics, setLockEnabled, useLockEnabled } from '@/lib/lock';
import { setPush, type Connection } from '@/lib/opngw';
import { sorted, useAccounts, useSortOrder } from '@/lib/vault';
import { CodeListRow } from '@/ui/code-list-row';
import { ConnectionRow, useConnectionsWithRequests } from '@/ui/connection-row';
import { StatusHero } from '@/ui/kit';
import { Row, Screen, Section } from '@/ui/native';
import { showInfo } from '@/ui/tip';
import { toast } from '@/ui/toast';

const host = (c: Connection) => c.origin.replace(/^https?:\/\//, '');

/** How many recently used codes Home shows besides the favorites. */
const RECENT = 3;

/**
 * Home: how things stand at a glance (a sign-in waiting, a device to confirm, or all clear), the
 * favorite codes, the opngw accounts whose sign-ins this device confirms, the recently used codes,
 * and the ways to add more. Pull down to look for requests a push did not bring.
 */
export default function Home() {
  const { connections, pending, refresh } = useConnectionsWithRequests();
  const order = useSortOrder();
  const accounts = useAccounts();
  const lock = useLockEnabled();
  const favorites = sorted(accounts, order).filter((a) => a.pinned);
  const recent = accounts
    .filter((a) => !a.pinned && a.used_at)
    .sort((a, b) => (b.used_at ?? '').localeCompare(a.used_at ?? ''))
    .slice(0, RECENT);

  const waiting = connections.filter((c) => pending[c.origin]).length;
  // Active accounts without notifications: requests only show when the app is opened.
  const silent = connections.filter((c) => !c.pending && !c.push);
  const suggestLock =
    !lock && canConfirmWithBiometrics() && connections.length + accounts.length > 0;
  const toConfirm = connections.filter((c) => c.pending).length;
  const status = waiting
    ? {
        title: t('home.statusWaiting'),
        subtitle: t('home.statusWaitingHint'),
        icon: { sf: 'bell.badge.fill', md: 'notifications_active' } as const,
        tone: 'warning' as const,
      }
    : toConfirm
      ? {
          title: t('home.statusConfirm'),
          subtitle: t('home.statusConfirmHint'),
          icon: { sf: 'exclamationmark.shield.fill', md: 'gpp_maybe' } as const,
          tone: 'info' as const,
        }
      : connections.length + accounts.length === 0
        ? {
            title: t('home.statusEmpty'),
            subtitle: t('home.statusEmptyHint'),
            icon: { sf: 'shield', md: 'shield' } as const,
            tone: 'neutral' as const,
          }
        : {
            title: t('home.statusOk'),
            subtitle:
              connections.length === 0
                ? t('home.statusOkCodes')
                : silent.length === 0
                  ? t('home.statusOkPush')
                  : t('home.statusOkNoPush', silent.map(host).join(', ')),
            icon: { sf: 'checkmark.shield.fill', md: 'verified_user' } as const,
            tone: 'success' as const,
          };

  async function turnOnLock() {
    if (await setLockEnabled(true, t('lock.prompt'))) toast(t('home.lockOn'));
  }

  async function turnOnPush(connection: Connection) {
    try {
      const result = await setPush(connection, true);
      if (result === 'ok') toast(t('home.pushOn'));
      else if (result === 'denied') Alert.alert(t('push.denied'));
      else toast(t('push.unavailable'), 'info');
    } catch {
      toast(t('push.unavailable'), 'info');
    }
  }

  return (
    <>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="info.circle"
          accessibilityLabel={t('info.label')}
          onPress={() => showInfo(t('tab.signIn'), t('info.home'))}
        />
        <Stack.Toolbar.Menu icon="plus" title={t('add.title')}>
          <Stack.Toolbar.MenuAction icon="checkmark.shield" onPress={() => router.push('/connect')}>
            {t('opngw.connect')}
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction icon="qrcode.viewfinder" onPress={() => router.push('/scan')}>
            {t('add.scan')}
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
      <Screen onRefresh={refresh}>
        <Section>
          <StatusHero
            title={status.title}
            subtitle={status.subtitle}
            icon={status.icon}
            tone={status.tone}
          />
          {suggestLock ? (
            <Row
              title={t('home.suggestLock')}
              subtitle={t('home.suggestLockHint')}
              icon={{ sf: 'faceid', md: 'fingerprint', color: '#34C759' }}
              tile
              onPress={() => void turnOnLock()}
            />
          ) : null}
          {silent.map((c) => (
            <Row
              key={c.origin}
              title={t('home.suggestPush', host(c))}
              subtitle={t('home.suggestPushHint')}
              icon={{ sf: 'bell.badge.fill', md: 'notifications', color: '#FF3B30' }}
              tile
              onPress={() => void turnOnPush(c)}
            />
          ))}
        </Section>

        {accounts.length > 0 ? (
          <Section title={t('codes.favorites')}>
            {favorites.length > 0 ? (
              favorites.map((account, index) => (
                <CodeListRow
                  key={account.id}
                  account={account}
                  first={index === 0}
                  last={index === favorites.length - 1}
                />
              ))
            ) : (
              <Row
                title={t('home.noFavorites')}
                subtitle={t('home.noFavoritesHint')}
                icon={{ sf: 'star', md: 'star' }}
                onPress={() => router.navigate('/codes')}
              />
            )}
          </Section>
        ) : null}

        {connections.length > 0 ? (
          <Section title={t('home.opngw')}>
            {connections.map((c) => (
              <ConnectionRow key={c.origin} connection={c} waiting={pending[c.origin] ?? null} />
            ))}
          </Section>
        ) : null}

        {recent.length > 0 ? (
          <Section title={t('home.recent')}>
            {recent.map((account, index) => (
              <CodeListRow
                key={account.id}
                account={account}
                first={index === 0}
                last={index === recent.length - 1}
              />
            ))}
          </Section>
        ) : null}

        <Section title={t('home.add')}>
          <Row
            title={t('add.scan')}
            icon={{ sf: 'qrcode.viewfinder', md: 'qr_code_scanner', color: '#0A84FF' }}
            tile
            chevron
            onPress={() => router.push('/scan')}
          />
          <Row
            title={t('add.manual')}
            icon={{ sf: 'keyboard', md: 'keyboard', color: '#8E8E93' }}
            tile
            chevron
            onPress={() => router.push('/add')}
          />
          <Row
            title={t('opngw.connect')}
            icon={{ sf: 'checkmark.shield.fill', md: 'verified_user', color: '#0C0E12' }}
            tile
            chevron
            onPress={() => router.push('/connect')}
          />
        </Section>
      </Screen>
    </>
  );
}
