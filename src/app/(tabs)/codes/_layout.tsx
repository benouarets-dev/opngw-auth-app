import { Stack } from 'expo-router';

import { t } from '@/lib/i18n';
import { TabStack } from '@/ui/stack';

export default function CodesLayout() {
  return (
    <TabStack>
      <Stack.Screen name="index" options={{ title: t('tab.codes') }} />
    </TabStack>
  );
}
