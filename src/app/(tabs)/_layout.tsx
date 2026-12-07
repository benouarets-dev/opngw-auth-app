import { NativeTabs } from 'expo-router/native-tabs';

import { t } from '@/lib/i18n';

export const unstable_settings = { anchor: '(home)' };

/**
 * The system tab bar, as in the opngw app: Liquid Glass on iOS 26, Material 3 on Android. The
 * codes and sign-in accounts first, the settings in their own tab.
 */
export default function TabsLayout() {
  return (
    <NativeTabs minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="(home)">
        <NativeTabs.Trigger.Label>{t('tab.codes')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="key.viewfinder" md="key" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>{t('tab.settings')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gearshape" md="settings" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
