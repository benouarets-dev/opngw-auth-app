import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { Stack, router } from 'expo-router';
import { useRef } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { t } from '@/lib/i18n';
import { parseConnectLink } from '@/lib/link';
import { parseUri } from '@/lib/otp';
import { addAccounts } from '@/lib/vault';
import { Empty } from '@/ui/native';
import { parseError } from '@/ui/parse-error';
import { toast } from '@/ui/toast';

/**
 * Scans the QR code a service shows when two-step sign-in is turned on (otpauth://totp/…), a
 * Google Authenticator export (otpauth-migration://…, several accounts at once), or the connect
 * code of an opngw console (https://<console>/authenticator/connect?code=…).
 */
export default function Scan() {
  const [permission, request] = useCameraPermissions();
  // One code at a time: the camera keeps reporting the same code while it is in view.
  const busy = useRef(false);

  async function scanned(data: string) {
    if (busy.current) return;
    busy.current = true;
    const link = parseConnectLink(data, __DEV__);
    if (link) {
      void Haptics.selectionAsync();
      router.replace({ pathname: '/link', params: link });
      return;
    }
    const parsed = parseUri(data);
    if (!parsed.ok) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(t('scan.invalid'), parseError(parsed.error), [
        { text: t('common.ok'), onPress: () => (busy.current = false) },
      ]);
      return;
    }
    const added = await addAccounts(parsed.accounts);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast(
      added === 0
        ? t('add.exists')
        : added === 1
          ? t('add.added')
          : t('add.addedMany', String(added))
    );
    router.back();
  }

  const close = (
    <Stack.Toolbar placement="left">
      <Stack.Toolbar.Button
        icon="xmark"
        accessibilityLabel={t('common.cancel')}
        onPress={() => router.back()}
      />
    </Stack.Toolbar>
  );

  if (!permission) return close;

  if (!permission.granted) {
    return (
      <>
        {close}
        <Empty
          title={t('scan.permission')}
          description={t('scan.permissionHint')}
          icon={{ sf: 'camera', md: 'photo_camera' }}
          action={
            permission.canAskAgain
              ? { label: t('scan.allow'), onPress: () => void request() }
              : { label: t('scan.openSettings'), onPress: () => void Linking.openSettings() }
          }
        />
      </>
    );
  }

  return (
    <>
      {close}
      <View style={styles.fill}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => void scanned(data)}
        />
        <View pointerEvents="none" style={styles.overlay}>
          <View style={styles.frame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          <Text style={styles.hint}>{t('scan.hint')}</Text>
        </View>
        <Pressable
          onPress={() => router.replace('/add')}
          accessibilityRole="button"
          style={styles.manual}>
          <Text style={styles.manualText}>{t('scan.manual')}</Text>
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: 'black' },
  overlay: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' },
  frame: { width: 250, height: 250 },
  corner: { position: 'absolute', width: 44, height: 44, borderColor: 'white' },
  topLeft: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 24 },
  topRight: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 24 },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 24,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 24,
  },
  manual: {
    position: 'absolute',
    bottom: 56,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  manualText: { color: 'white', fontSize: 16, fontWeight: '600' },
  hint: {
    marginTop: 24,
    marginHorizontal: 32,
    color: 'white',
    fontSize: 15,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowRadius: 4,
  },
});
