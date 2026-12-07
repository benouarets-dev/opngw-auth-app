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

/** A running sign-in Live Activity (SignInActivity). */
export interface LiveActivity {
  activityId: string;
  /** Its update token as hex, once ActivityKit has one. */
  pushToken?: string;
  status: 'pending' | 'approved' | 'denied' | 'expired' | string;
  /** Unix seconds. */
  expiresAt: number;
  /** Still shown (active or stale), not ended or dismissed. */
  active: boolean;
}

export type LiveActivityStatus = 'approved' | 'denied' | 'expired';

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
  /** The latest push-to-start token of sign-in Live Activities as hex (iOS 17.2+), else null. */
  liveActivityToken(): Promise<string | null>;
  /** The sign-in Live Activities of this app. */
  liveActivities(): LiveActivity[];
  /** Ends every sign-in Live Activity with this final status; resolves how many. */
  endAll(status: LiveActivityStatus): Promise<number>;
  /** Ends the sign-in Live Activities whose request expired; resolves how many. */
  endExpired(): Promise<number>;
  addListener(event: 'onLiveActivityToken', listener: (event: { token: string }) => void): EventSubscription;
  addListener(
    event: 'onActivityStarted',
    listener: (event: { activityId: string; pushToken?: string }) => void
  ): EventSubscription;
  addListener(
    event: 'onActivityToken',
    listener: (event: { activityId: string; token: string }) => void
  ): EventSubscription;
  addListener(
    event: 'onResponse',
    listener: (response: PushNotification & { action: string }) => void
  ): EventSubscription;
  addListener(event: 'onNotification', listener: (notification: PushNotification) => void): EventSubscription;
}

export default requireOptionalNativeModule<OpngwPushModule>('OpngwPush');
