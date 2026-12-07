import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import '@/lib/push';
import { t } from '@/lib/i18n';
import { loadLock, unlock, useLocked } from '@/lib/lock';
import { loadConnections } from '@/lib/opngw';
import { loadAccounts } from '@/lib/vault';
import { Empty } from '@/ui/native';
import { ToastHost } from '@/ui/toast';

// A link or push that opens a sheet first still has the tabs underneath.
export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync();
const ready = Promise.all([loadAccounts(), loadLock(), loadConnections()]).finally(() =>
  SplashScreen.hideAsync()
);

export default function RootLayout() {
  const scheme = useColorScheme();
  const [loaded, setLoaded] = useState(false);
  const locked = useLocked();

  useEffect(() => {
    void ready.then(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded && locked) void unlock(t('lock.prompt'));
  }, [loaded, locked]);

  if (!loaded) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
        {locked ? (
          <Empty
            title={t('lock.title')}
            description={t('lock.hint')}
            icon={{ sf: 'lock.fill', md: 'lock' }}
            action={{ label: t('lock.unlock'), onPress: () => void unlock(t('lock.prompt')) }}
          />
        ) : (
          <Stack
            screenOptions={{
              headerBackButtonDisplayMode: 'minimal',
              headerShadowVisible: false,
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t('app.name') }} />
            <Stack.Screen
              name="add"
              options={{ title: t('add.title'), presentation: 'formSheet' }}
            />
            <Stack.Screen
              name="scan"
              options={{ title: t('scan.title'), presentation: 'fullScreenModal' }}
            />
            <Stack.Screen name="account/[id]" options={{ title: '' }} />
            <Stack.Screen name="connection" options={{ title: '' }} />
            <Stack.Screen name="history" options={{ title: '' }} />
            <Stack.Screen name="request" options={{ title: '' }} />
            <Stack.Screen
              name="connect"
              options={{ title: t('connect.title'), presentation: 'formSheet' }}
            />
            <Stack.Screen
              name="challenge"
              options={{
                title: t('challenge.title'),
                // No bar: the sheet's own top row holds the time left and the Deny menu.
                headerShown: false,
                presentation: 'formSheet',
                sheetGrabberVisible: true,
                // As tall as the request needs, not the whole screen.
                sheetAllowedDetents: 'fitToContents',
                // Answered with a choice, not by swiping it away.
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="approve"
              options={{
                title: t('challenge.title'),
                // No bar: the sheet's own top row holds the time left and the Deny menu.
                headerShown: false,
                presentation: 'formSheet',
                sheetGrabberVisible: true,
                // As tall as the request needs, not the whole screen.
                sheetAllowedDetents: 'fitToContents',
                // Answered with a choice, not by swiping it away.
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="link"
              options={{ title: t('connect.title'), presentation: 'formSheet' }}
            />
            <Stack.Screen
              name="pairing"
              options={{
                title: t('pairing.title'),
                presentation: 'formSheet',
                sheetGrabberVisible: true,
                sheetAllowedDetents: [1],
                gestureEnabled: false,
              }}
            />
            <Stack.Screen name="auth" options={{ headerShown: false }} />
          </Stack>
        )}
        <ToastHost />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
