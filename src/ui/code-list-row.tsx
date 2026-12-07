import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Link, router } from 'expo-router';
import { useRef, type ReactNode } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { useCode } from '@/lib/codes';
import { t } from '@/lib/i18n';
import { groupCode } from '@/lib/otp';
import {
  deleteAccount,
  markUsed,
  moveAccount,
  setAlias,
  setPinned,
  subtitle,
  title,
  type Account,
} from '@/lib/vault';

import { SymbolIcon } from './kit/internal/symbol';
import { danger, group, ink, monogram, muted, ringColor, warning } from './look';
import { Ring } from './ring';
import { toast } from './toast';

/** The last seconds of a code: orange, then red. */
const SOON = 5;
const LAST = 2;

/** Asks for the account's alias (empty brings back the original name). */
export function editAlias(account: Account) {
  Alert.prompt(
    t('alias.title'),
    t('alias.hint'),
    (alias) => {
      if (alias !== undefined) void setAlias(account.id, alias);
    },
    'plain-text',
    account.alias ?? ''
  );
}

/** Removes the account after a confirmation that says what is lost. */
export function confirmDelete(account: Account, after?: () => void) {
  Alert.alert(t('account.deleteConfirm', title(account)), t('account.deleteHint'), [
    { text: t('common.cancel'), style: 'cancel' },
    {
      text: t('account.delete'),
      style: 'destructive',
      onPress: async () => {
        await deleteAccount(account.id);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        after?.();
      },
    },
  ]);
}

/**
 * One account in the list: its initials in a circle with the time left as a ring right around it
 * (orange, then red shortly before the code changes), name and account, the current code on the
 * trailing edge. A tap copies the code. Touch and hold: a menu (copy, copy the next code, details,
 * favorite, alias, order, remove). Swipe left: remove and favorite.
 */
export function CodeListRow({
  account,
  first,
  last: lastRow,
}: {
  account: Account;
  first: boolean;
  last: boolean;
}) {
  const current = useCode(account);
  const swipe = useRef<SwipeableMethods>(null);
  const soon = current !== null && current.remaining <= SOON;
  const last = current !== null && current.remaining <= LAST;
  const name = title(account);
  const below = subtitle(account);
  const mark = monogram(name);

  async function copy(code: string | undefined, said: string) {
    if (!code) return;
    await Clipboard.setStringAsync(code);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast(said);
    void markUsed(account.id);
  }

  const togglePin = () => {
    swipe.current?.close();
    void Haptics.selectionAsync();
    void setPinned(account.id, !account.pinned);
  };
  const remove = () => {
    swipe.current?.close();
    confirmDelete(account);
  };

  return (
    <Swipeable
      ref={swipe}
      friction={1.6}
      rightThreshold={60}
      overshootRight={false}
      renderRightActions={(progress) => (
        <Shown progress={progress}>
          <Pressable
            onPress={togglePin}
            accessibilityLabel={account.pinned ? t('account.unpin') : t('account.pin')}
            style={[styles.action, { backgroundColor: '#FF9F0A' }]}>
            <SymbolIcon
              icon={
                account.pinned
                  ? { sf: 'star.slash.fill', md: 'star' }
                  : { sf: 'star.fill', md: 'star' }
              }
              size={20}
              color="white"
            />
          </Pressable>
          <Pressable
            onPress={remove}
            accessibilityLabel={t('account.delete')}
            style={[styles.action, { backgroundColor: '#FF3B30' }]}>
            <SymbolIcon icon={{ sf: 'trash.fill', md: 'delete' }} size={20} color="white" />
          </Pressable>
        </Shown>
      )}>
      <Link
        href={{ pathname: '/account/[id]', params: { id: account.id } }}
        asChild
        onPress={(event) => {
          // A tap copies; the account opens from the menu.
          event.preventDefault();
          void copy(current?.code, t('codes.copied'));
        }}>
        <Link.Trigger>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={[
              name,
              below,
              current
                ? t('codes.spoken', current.code.split('').join(' '), String(current.remaining))
                : undefined,
            ]
              .filter(Boolean)
              .join(', ')}
            accessibilityHint={t('codes.copyHint')}
            style={({ pressed }) => [
              styles.row,
              { backgroundColor: group },
              pressed && styles.pressed,
            ]}>
            <View style={styles.icon}>
              {current ? (
                <Ring
                  period={current.period}
                  counter={current.counter}
                  color={last ? ringColor.last : soon ? ringColor.soon : ringColor.normal}
                  size={RING}
                  stroke={2.5}
                />
              ) : null}
              <View style={[styles.circle, { backgroundColor: mark.color }]}>
                <Text style={styles.initials} allowFontScaling={false}>
                  {mark.initials}
                </Text>
              </View>
            </View>
            <View style={styles.names}>
              <Text style={styles.name} numberOfLines={1}>
                {name}
                {account.pinned ? <Text style={{ color: warning }}>{'  ★'}</Text> : null}
              </Text>
              {below ? (
                <Text style={styles.account} numberOfLines={1}>
                  {below}
                </Text>
              ) : null}
            </View>
            <Text
              style={[styles.code, { color: last ? danger : soon ? warning : ink }]}
              numberOfLines={1}>
              {current ? groupCode(current.code) : '··· ···'}
            </Text>
          </Pressable>
        </Link.Trigger>
        <Link.Menu>
          <Link.MenuAction
            icon="doc.on.doc"
            onPress={() => void copy(current?.code, t('codes.copied'))}>
            {t('codes.copy')}
          </Link.MenuAction>
          <Link.MenuAction
            icon="forward"
            onPress={() => void copy(current?.following, t('codes.copiedNext'))}>
            {t('codes.copyNext')}
          </Link.MenuAction>
          <Link.MenuAction
            icon="info.circle"
            onPress={() => router.push({ pathname: '/account/[id]', params: { id: account.id } })}>
            {t('codes.details')}
          </Link.MenuAction>
          <Link.MenuAction icon={account.pinned ? 'star.slash' : 'star'} onPress={togglePin}>
            {account.pinned ? t('account.unpin') : t('account.pin')}
          </Link.MenuAction>
          <Link.MenuAction icon="pencil" onPress={() => editAlias(account)}>
            {account.alias ? t('alias.change') : t('alias.set')}
          </Link.MenuAction>
          <Link.MenuAction
            icon="arrow.up"
            hidden={first}
            onPress={() => void moveAccount(account.id, -1)}>
            {t('account.moveUp')}
          </Link.MenuAction>
          <Link.MenuAction
            icon="arrow.down"
            hidden={lastRow}
            onPress={() => void moveAccount(account.id, 1)}>
            {t('account.moveDown')}
          </Link.MenuAction>
          <Link.MenuAction icon="trash" destructive onPress={() => confirmDelete(account)}>
            {t('account.delete')}
          </Link.MenuAction>
        </Link.Menu>
      </Link>
    </Swipeable>
  );
}

/** Swipe actions only while swiping, never under the row at rest or when it is lifted. */
function Shown({ progress, children }: { progress: SharedValue<number>; children: ReactNode }) {
  const style = useAnimatedStyle(() => ({ opacity: progress.value > 0.01 ? 1 : 0 }));
  return <Animated.View style={[{ flexDirection: 'row' }, style]}>{children}</Animated.View>;
}

/** The ring's diameter; the initials circle sits inside it with a little air. */
const RING = 46;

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
  icon: { width: RING, height: RING, alignItems: 'center', justifyContent: 'center' },
  circle: {
    position: 'absolute',
    width: RING - 10,
    height: RING - 10,
    borderRadius: (RING - 10) / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { color: 'white', fontSize: 14, fontWeight: '700', letterSpacing: 0.4 },
  names: { flex: 1 },
  name: { fontSize: 17, color: ink },
  account: { fontSize: 15, color: muted, marginTop: 1 },
  code: { fontSize: 22, fontWeight: '600', letterSpacing: 1, fontVariant: ['tabular-nums'] },
  action: { width: 72, alignItems: 'center', justifyContent: 'center' },
});
