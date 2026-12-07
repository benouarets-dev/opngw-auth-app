import { requireOptionalNativeModule, type EventSubscription } from 'expo';

// APNs push without Expo's push service (modules/opngw-push/ios). `null` in builds without the
// module (an older dev build, Android), so callers fall back.

export type PushStatus = 'granted' | 'denied' | 'provisional' | 'notDetermined';

export interface ApnsRegistration {
  /** The device token as hex. */
  token: string;
  /** From the build's provisioning profile: development builds use the APNs sandbox. */
  environment: 'sandbox' | 'production';
  bundleId: string;
}

export interface PushCategory {
  id: string;
  actions: {
    id: string;
    title: string;
    destructive?: boolean;
    /** Only with the device unlocked. */
    authenticationRequired?: boolean;
    /** Opens the app. */
    foreground?: boolean;
  }[];
}

export interface PushNotification {
  id: string;
  category: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
}

interface OpngwPushModule {
  /**
   * The keychain access group shared with the Notification Service Extension
   * (`<team>.<keychainAccessGroup>` from app.plugin.js); null without the plugin.
   */
  sharedKeychainGroup: string | null;
  /** The App Group shared with the Notification Service Extension; null without the plugin. */
  appGroup: string | null;
  getStatusAsync(): Promise<PushStatus>;
  requestAsync(): Promise<PushStatus>;
  registerAsync(): Promise<ApnsRegistration>;
  unregisterAsync(): Promise<void>;
  setCategories(categories: PushCategory[]): void;
  handleNotifications(): void;
  addListener(
    event: 'onResponse',
    listener: (response: PushNotification & { action: string }) => void
  ): EventSubscription;
  addListener(event: 'onNotification', listener: (notification: PushNotification) => void): EventSubscription;
}

export default requireOptionalNativeModule<OpngwPushModule>('OpngwPush');
