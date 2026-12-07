import { View } from 'react-native';

import { EmptyState } from './kit';
import type { EmptyProps } from './types';

/**
 * A full-screen empty or error state: the kit's EmptyState (ContentUnavailableView on iOS, the
 * Material 3 Expressive cookie on Android), centered in the remaining space.
 */
export function Empty({ title, description, icon, action }: EmptyProps) {
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <EmptyState
        title={title}
        // The kit fills a missing description with an English placeholder; '' keeps it empty.
        description={description ?? ''}
        icon={{ sf: icon.sf, md: icon.md }}
        actionLabel={action?.label}
        onAction={action?.onPress}
      />
    </View>
  );
}
