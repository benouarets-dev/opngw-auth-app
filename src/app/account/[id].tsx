import * as Haptics from 'expo-haptics';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { t } from '@/lib/i18n';
import {
  deleteAccount,
  moveAccount,
  renameAccount,
  title,
  useAccount,
  useAccounts,
} from '@/lib/vault';
import { formatDate } from '@/lib/format';
import { Field } from '@/ui/form';
import { DetailList } from '@/ui/kit';
import { Empty, Row, Screen, Section } from '@/ui/native';
import { toast } from '@/ui/toast';

/** One account: rename it, move it in the list, see its settings, remove it. */
export default function AccountDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const account = useAccount(id);
  const accounts = useAccounts();
  const [issuer, setIssuer] = useState(account?.issuer ?? '');
  const [label, setLabel] = useState(account?.label ?? '');

  if (!account) {
    return <Empty title={t('account.gone')} icon={{ sf: 'key.slash', md: 'key_off' }} />;
  }
  const index = accounts.findIndex((a) => a.id === account.id);
  const changed = issuer.trim() !== account.issuer || label.trim() !== account.label;

  async function save() {
    await renameAccount(account!.id, issuer, label);
    toast(t('account.saved'));
  }

  function confirmDelete() {
    Alert.alert(t('account.deleteConfirm', title(account!)), t('account.deleteHint'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('account.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteAccount(account!.id);
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          router.back();
        },
      },
    ]);
  }

  return (
    <>
      <Stack.Screen options={{ title: title(account) }} />
      <Screen>
        <Section title={t('account.name')}>
          <Field label={t('add.issuer')} initial={account.issuer} onChange={setIssuer} />
          <Field label={t('add.label')} initial={account.label} onChange={setLabel} />
        </Section>
        {changed ? (
          <Section>
            <Row
              title={t('account.save')}
              icon={{ sf: 'checkmark.circle.fill', md: 'check_circle' }}
              onPress={save}
            />
          </Section>
        ) : null}
        <Section title={t('account.order')}>
          <Row
            title={t('account.moveUp')}
            icon={{ sf: 'arrow.up', md: 'arrow_upward' }}
            onPress={index > 0 ? () => void moveAccount(account.id, -1) : undefined}
          />
          <Row
            title={t('account.moveDown')}
            icon={{ sf: 'arrow.down', md: 'arrow_downward' }}
            onPress={
              index < accounts.length - 1 ? () => void moveAccount(account.id, 1) : undefined
            }
          />
        </Section>
        <Section footer={t('account.storedHint')}>
          <DetailList
            items={[
              { label: t('add.algorithm'), value: account.algorithm.replace('SHA', 'SHA-') },
              { label: t('add.digits'), value: String(account.digits) },
              { label: t('add.period'), value: t('add.seconds', String(account.period)) },
              { label: t('account.added'), value: formatDate(account.added_at) },
            ]}
          />
        </Section>
        <Section>
          <Row title={t('account.delete')} destructive onPress={confirmDelete} />
        </Section>
      </Screen>
    </>
  );
}
