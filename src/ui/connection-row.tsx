import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { pendingChallenges } from '@/lib/challenges';
import { t } from '@/lib/i18n';
import { connectionTitle, useConnections, type Connection } from '@/lib/opngw';
import { checkPendingOnce } from '@/lib/push';

import { SymbolIcon } from './kit/internal/symbol';
import { faint, group, ink, muted, tint } from './look';

/**
 * The connected opngw accounts and, per console, the newest sign-in waiting for an answer. Loaded
 * whenever the screen comes into view (also without push, so a lost push still shows up);
 * `refresh` for pull to refresh.
 */
export function useConnectionsWithRequests(): {
  connections: Connection[];
  pending: Record<string, string | null>;
  refresh: () => Promise<void>;
} {
  const connections = useConnections();
  const [pending, setPending] = useState<Record<string, string | null>>({});

  const load = useCallback(async (list: Connection[]) => {
    const entries = await Promise.all(
      list.map(async (c) => {
        const open = c.pending ? [] : await pendingChallenges(c).catch(() => []);
        return [c.origin, open[0]?.id ?? null] as const;
      })
    );
    setPending(Object.fromEntries(entries));
  }, []);

  const origins = connections.map((c) => c.origin).join(',');
  useFocusEffect(
    useCallback(() => {
      checkPendingOnce(origins ? origins.split(',') : []);
      void load(connections);
      // `origins` stands for the list.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [origins, load])
  );

  return { connections, pending, refresh: () => load(connections) };
}

/**
 * One opngw account: a device still to confirm, a waiting sign-in (a tap opens it) or its status
 * (a tap opens the account). Drawn like the code rows so both sit in one list.
 */
export function ConnectionRow({
  connection: c,
  waiting,
}: {
  connection: Connection;
  /** Id of the newest sign-in waiting for an answer. */
  waiting: string | null;
}) {
  const host = c.origin.replace(/^https?:\/\//, '');
  const status = c.pending
    ? t('home.confirmDevice')
    : waiting
      ? t('home.waiting')
      : `${c.alias ? c.email || host : host} · ${c.push ? t('home.ready') : t('home.noPush')}`;
  const flag = c.pending ? '!' : waiting ? '1' : null;

  function open() {
    if (c.pending) router.push({ pathname: '/pairing', params: { origin: c.origin } });
    else if (waiting) {
      router.push({ pathname: '/challenge', params: { origin: c.origin, id: waiting } });
    } else router.push({ pathname: '/connection', params: { origin: c.origin } });
  }

  return (
    <Pressable
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel={`${connectionTitle(c)}, ${status}`}
      style={({ pressed }) => [styles.row, { backgroundColor: group }, pressed && styles.pressed]}>
      <View style={styles.icon}>
        <View style={styles.tile}>
          <SymbolIcon
            icon={{ sf: 'checkmark.shield.fill', md: 'verified_user' }}
            size={20}
            color="white"
          />
        </View>
      </View>
      <View style={styles.names}>
        <Text style={styles.name} numberOfLines={1}>
          {connectionTitle(c)}
        </Text>
        <Text
          style={[styles.status, waiting || c.pending ? { color: tint } : null]}
          numberOfLines={2}>
          {status}
        </Text>
      </View>
      {flag ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{flag}</Text>
        </View>
      ) : null}
      <SymbolIcon icon={{ sf: 'chevron.right', md: 'chevron_right' }} size={14} color={faint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 12,
    paddingRight: 16,
    paddingVertical: 10,
    minHeight: 66,
  },
  pressed: { opacity: 0.6 },
  icon: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  tile: {
    width: 36,
    height: 36,
    borderRadius: 9,
    borderCurve: 'continuous',
    backgroundColor: '#0C0E12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  names: { flex: 1 },
  name: { fontSize: 17, color: ink },
  status: { fontSize: 15, color: muted, marginTop: 1 },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: 'white', fontSize: 13, fontWeight: '700' },
});
