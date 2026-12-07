import * as Haptics from 'expo-haptics';
import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { t } from '@/lib/i18n';
import { ALGORITHMS, parseUri, validate, type Algorithm } from '@/lib/otp';
import { addAccounts } from '@/lib/vault';
import { Field, PickerRow } from '@/ui/form';
import { Row, Screen, Section } from '@/ui/native';
import { parseError } from '@/ui/parse-error';
import { toast } from '@/ui/toast';
import { showInfo } from '@/ui/tip';

const DIGITS = ['6', '7', '8'] as const;
const PERIODS = ['30', '60'] as const;

/**
 * Adds an account by the key a service shows under its QR code ("can't scan?"), or by pasting the
 * otpauth:// link itself. Algorithm, digits and period stay at the usual defaults unless the
 * service names others.
 */
export default function AddManually() {
  const [issuer, setIssuer] = useState('');
  const [label, setLabel] = useState('');
  const [secret, setSecret] = useState('');
  const [algorithm, setAlgorithm] = useState<Algorithm>('SHA1');
  const [digits, setDigits] = useState<(typeof DIGITS)[number]>('6');
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('30');

  async function save() {
    const text = secret.trim();
    const parsed = /^otpauth(-migration)?:/i.test(text)
      ? parseUri(text)
      : (() => {
          const result = validate({ secret: text, issuer, label, algorithm, digits, period });
          return result.ok ? { ok: true as const, accounts: [result.params] } : result;
        })();
    if (!parsed.ok) {
      Alert.alert(t('add.invalid'), parseError(parsed.error));
      return;
    }
    const added = await addAccounts(parsed.accounts);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast(added === 0 ? t('add.exists') : t('add.added'));
    router.back();
  }

  return (
    <>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="info.circle"
          accessibilityLabel={t('info.label')}
          onPress={() => showInfo(t('add.title'), t('info.add'))}
        />
      </Stack.Toolbar>
      <Screen>
        <Section>
          <Field label={t('add.issuer')} onChange={setIssuer} autoFocus />
          <Field label={t('add.label')} onChange={setLabel} />
        </Section>
        <Section>
          <Field label={t('add.secret')} onChange={setSecret} secure />
        </Section>
        <Section title={t('add.advanced')}>
          <PickerRow
            label={t('add.algorithm')}
            value={algorithm}
            options={ALGORITHMS.map((a) => ({ value: a, label: a.replace('SHA', 'SHA-') }))}
            onChange={setAlgorithm}
          />
          <PickerRow
            label={t('add.digits')}
            value={digits}
            options={DIGITS.map((d) => ({ value: d, label: d }))}
            onChange={setDigits}
          />
          <PickerRow
            label={t('add.period')}
            value={period}
            options={PERIODS.map((p) => ({ value: p, label: t('add.seconds', p) }))}
            onChange={setPeriod}
          />
        </Section>
        <Section>
          <Row
            title={t('add.save')}
            icon={{ sf: 'plus.circle.fill', md: 'add_circle' }}
            onPress={secret.trim() ? save : undefined}
          />
        </Section>
      </Screen>
    </>
  );
}
