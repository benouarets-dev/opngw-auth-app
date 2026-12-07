import { Stack } from 'expo-router';
import type { ComponentProps } from 'react';
import { Platform } from 'react-native';

/**
 * The native stack of a tab: large titles that collapse into the Liquid Glass navigation bar on
 * iOS, a Material top app bar on Android.
 */
export function TabStack(props: ComponentProps<typeof Stack>) {
  return (
    <Stack
      {...props}
      screenOptions={{
        headerLargeTitle: true,
        headerTransparent: Platform.OS === 'ios',
        headerLargeTitleShadowVisible: false,
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        ...props.screenOptions,
      }}
    />
  );
}
