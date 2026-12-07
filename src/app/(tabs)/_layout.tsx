import { NativeTabs } from 'expo-router/native-tabs';

import { t } from '@/lib/i18n';

export const unstable_settings = { anchor: '(home)' };

/**
 * The system tab bar, as in the opngw app: Liquid Glass on iOS 26, Material 3 on Android. Home
 * with the opngw accounts whose sign-ins this device confirms, Sign-in with the codes of other
 * services, the settings.
 */
export default function TabsLayout() {
  return (
    <NativeTabs minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="(home)">
        <NativeTabs.Trigger.Label>{t('tab.signIn')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="codes">
        <NativeTabs.Trigger.Label>{t('tab.codes')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="key.fill" md="key" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>{t('tab.settings')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gearshape" md="settings" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
