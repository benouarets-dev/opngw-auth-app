import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Link, useTheme } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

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
import { danger, ink, muted, positive, ringColor, warning } from './look';
import { Monogram } from './monogram';
import { Ring } from './ring';
import { toast } from './toast';

/** The last seconds of a code: the ring turns orange, then red. */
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
 * One account in the codes list. A tap copies the code (said in the row). Touch and hold: a menu
 * with a preview of the code (copy, copy the next code, alias, favorite, remove); a tap on the
 * preview opens the account. Swipe right: favorite. Swipe left: alias and remove. In edit mode the row
 * shows arrows to move it instead.
 */
export function CodeListRow({
  account,
  editing = false,
  first = false,
  last: lastRow = false,
}: {
  account: Account;
  editing?: boolean;
  first?: boolean;
  last?: boolean;
}) {
  const current = useCode(account);
  const { colors } = useTheme();
  const [copied, setCopied] = useState(false);
  const swipe = useRef<SwipeableMethods>(null);
  const name = title(account);
  const below = subtitle(account);
  const soon = current !== null && current.remaining <= SOON;
  const last = current !== null && current.remaining <= LAST;
  const href = { pathname: '/account/[id]', params: { id: account.id } } as const;

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy(code: string | undefined, said = true) {
    if (!code) return;
    await Clipboard.setStringAsync(code);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (said) setCopied(true);
    void markUsed(account.id);
  }

  function togglePin() {
    void Haptics.selectionAsync();
    void setPinned(account.id, !account.pinned);
    swipe.current?.close();
  }

  const content = (
    // Opaque, so the swipe actions underneath show only while swiping.
    <View style={[styles.row, { backgroundColor: colors.background }]}>
      <Monogram name={name} size={44} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {name}
          {account.pinned ? <Text style={styles.pin}>{'  ★'}</Text> : null}
        </Text>
        {below ? (
          <Text style={styles.account} numberOfLines={2}>
            {below}
          </Text>
        ) : null}
        <Text
          style={[styles.code, { color: last ? danger : soon ? warning : ink }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}>
          {current ? groupCode(current.code) : '··· ···'}
        </Text>
      </View>
      {editing ? (
        <View style={styles.move}>
          <Pressable
            onPress={() => void moveAccount(account.id, -1)}
            disabled={first}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('account.moveUp')}>
            <SymbolIcon
              icon={{ sf: 'chevron.up', md: 'keyboard_arrow_up' }}
              size={22}
              color={first ? muted : ink}
            />
          </Pressable>
          <Pressable
            onPress={() => void moveAccount(account.id, 1)}
            disabled={lastRow}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('account.moveDown')}>
            <SymbolIcon
              icon={{ sf: 'chevron.down', md: 'keyboard_arrow_down' }}
              size={22}
              color={lastRow ? muted : ink}
            />
          </Pressable>
        </View>
      ) : copied ? (
        <SymbolIcon
          icon={{ sf: 'checkmark.circle.fill', md: 'check_circle' }}
          size={28}
          color={positive}
        />
      ) : current ? (
        <Ring
          period={current.period}
          counter={current.counter}
          color={last ? ringColor.last : soon ? ringColor.soon : ringColor.normal}
        />
      ) : null}
    </View>
  );

  if (editing) return content;

  return (
    <Swipeable
      ref={swipe}
      friction={1.6}
      leftThreshold={60}
      rightThreshold={60}
      overshootLeft={false}
      overshootRight={false}
      renderLeftActions={(progress) => (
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
              size={22}
              color="white"
            />
          </Pressable>
        </Shown>
      )}
      renderRightActions={(progress) => (
        <Shown progress={progress}>
          <View style={styles.actions}>
            <Pressable
              onPress={() => {
                swipe.current?.close();
                editAlias(account);
              }}
              accessibilityLabel={t('alias.set')}
              style={[styles.action, { backgroundColor: '#8E8E93' }]}>
              <SymbolIcon icon={{ sf: 'pencil', md: 'edit' }} size={22} color="white" />
            </Pressable>
            <Pressable
              onPress={() => {
                swipe.current?.close();
                confirmDelete(account);
              }}
              accessibilityLabel={t('account.delete')}
              style={[styles.action, { backgroundColor: '#FF3B30' }]}>
              <SymbolIcon icon={{ sf: 'trash.fill', md: 'delete' }} size={22} color="white" />
            </Pressable>
          </View>
        </Shown>
      )}>
      <Link
        href={href}
        asChild
        onPress={(event) => {
          // A tap copies; the account opens from the menu's preview.
          event.preventDefault();
          void copy(current?.code);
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
            style={({ pressed }) => pressed && styles.pressed}>
            {content}
          </Pressable>
        </Link.Trigger>
        <Link.Preview style={{ width: 320, height: 200 }}>
          <View style={[styles.preview, { backgroundColor: colors.card }]}>
            <Monogram name={name} size={48} />
            <Text style={styles.name} numberOfLines={1}>
              {name}
            </Text>
            {below ? (
              <Text style={styles.account} numberOfLines={1}>
                {below}
              </Text>
            ) : null}
            <Text style={[styles.code, styles.previewCode]}>
              {current ? groupCode(current.code) : '··· ···'}
            </Text>
          </View>
        </Link.Preview>
        <Link.Menu>
          <Link.MenuAction
            icon="doc.on.doc"
            onPress={() => void copy(current?.code, false).then(() => toast(t('codes.copied')))}>
            {t('codes.copy')}
          </Link.MenuAction>
          <Link.MenuAction
            icon="forward"
            onPress={() =>
              void copy(current?.following, false).then(() => toast(t('codes.copiedNext')))
            }>
            {t('codes.copyNext')}
          </Link.MenuAction>
          <Link.MenuAction icon={account.pinned ? 'star.slash' : 'star'} onPress={togglePin}>
            {account.pinned ? t('account.unpin') : t('account.pin')}
          </Link.MenuAction>
          <Link.MenuAction icon="pencil" onPress={() => editAlias(account)}>
            {account.alias ? t('alias.change') : t('alias.set')}
          </Link.MenuAction>
          <Link.MenuAction icon="trash" destructive onPress={() => confirmDelete(account)}>
            {t('account.delete')}
          </Link.MenuAction>
        </Link.Menu>
      </Link>
    </Swipeable>
  );
}

/**
 * Swipe actions that are only there while the row is swiped: hidden at rest, so a lifted row (the
 * long-press menu) or a transparent moment never shows them underneath.
 */
function Shown({ progress, children }: { progress: SharedValue<number>; children: ReactNode }) {
  const style = useAnimatedStyle(() => ({ opacity: progress.value > 0.01 ? 1 : 0 }));
  return <Animated.View style={[{ flexDirection: 'row' }, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  pressed: { opacity: 0.55 },
  body: { flex: 1 },
  name: { fontSize: 17, fontWeight: '600', color: ink },
  pin: { fontSize: 13, color: warning },
  account: { fontSize: 14, color: muted, marginTop: 1 },
  code: {
    fontSize: 34,
    fontWeight: '500',
    letterSpacing: 2,
    fontVariant: ['tabular-nums'],
    marginTop: 6,
    color: ink,
  },
  move: { gap: 14, paddingLeft: 8 },
  preview: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 20 },
  previewCode: { marginTop: 10, fontSize: 40 },
  actions: { flexDirection: 'row' },
  action: { width: 76, alignItems: 'center', justifyContent: 'center' },
});
