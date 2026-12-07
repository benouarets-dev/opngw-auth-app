import * as Crypto from 'expo-crypto';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import OpngwPush from '../../modules/opngw-push';
import { t } from './i18n';
import { parseConfiguration, type OpngwConfiguration } from './link';

// opngw accounts whose sign-ins this app confirms, like the opngw app (ADR-0078): the console's
// /app/authorize page runs in the system's authentication browser, the person approves, and the app
// redeems the one-time code with its PKCE verifier for a revocable app session. With that session
// the app registers for one push event only, `mfa_challenge`. Several consoles (opngw Cloud, an
// own instance) can be connected.
//
// Pushes are content-free (docs/sign-in-confirmation.md): the Notification Service Extension of
// modules/opngw-push reads the connections from the keychain group shared with it (service
// `auth.shared`, key `auth.opngw`, a list; see the plugin options in app.json), loads the newest
// notification from every console and shows it, so the connections must be readable after the
// first unlock. A list from before (default location, readable only while unlocked) moves there
// on first load.

export const REDIRECT_URI = 'opngw-auth://auth';
export const CLOUD_ORIGIN = 'https://app.opngw.com';
export const MFA_EVENT = 'mfa_challenge';

export interface Connection {
  /** Console origin, e.g. `https://app.opngw.com`; the management API is under `/api/v1`. */
  origin: string;
  token: string;
  /** The person's email, shown in the list. */
  email: string;
  /** Whether this device is registered for its sign-in pushes. */
  push: boolean;
  /** The management API from the console's configuration; `<origin>/api/v1` when absent. */
  api?: string;
  /** The person's own name for this account, e.g. `Work` or `Lab`. */
  alias?: string;
  /**
   * Connected by a code but not yet confirmed on this device (the number the console shows).
   * Such a session reaches only `/me` and `/app/pairing/*`, and gets no pushes.
   */
  pending?: boolean;
}

/**
 * Live Activity hooks (live-activity.ts, set by push.ts): handed in rather than imported, so this
 * module and live-activity.ts do not import each other.
 */
interface LiveActivityHooks {
  registration: (
    origin: string,
    target: {
      provider: 'apns' | 'relay';
      relay_url: string | null;
      installation?: string | null;
      environment: 'sandbox' | 'production';
      topic: string;
    }
  ) => Promise<{ token: string; commit: () => Promise<void> } | undefined>;
  clear: (origin: string) => Promise<void>;
}
let liveActivity: LiveActivityHooks | null = null;

export function setLiveActivityHooks(hooks: LiveActivityHooks) {
  liveActivity = hooks;
}

const KEY = 'auth.opngw';
const legacy: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};
/** Shared with the extension when the build has the group, else private to the app. */
const options: SecureStore.SecureStoreOptions = OpngwPush?.sharedKeychainGroup
  ? {
      keychainService: 'auth.shared',
      accessGroup: OpngwPush.sharedKeychainGroup,
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    }
  : legacy;

/** The stored list; moves a list from the default location into the shared group once. */
async function readStored(): Promise<string | null> {
  const raw = await SecureStore.getItemAsync(KEY, options).catch(() => null);
  if (raw || options === legacy) return raw;
  const old = await SecureStore.getItemAsync(KEY, legacy).catch(() => null);
  if (!old) return null;
  try {
    await SecureStore.setItemAsync(KEY, old, options);
    await SecureStore.deleteItemAsync(KEY, legacy);
  } catch {
    // Stays in the default location; the next start tries again.
  }
  return old;
}

let connections: Connection[] = [];
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function loadConnections(): Promise<void> {
  if (loaded) return;
  const raw = await readStored();
  try {
    connections = raw ? (JSON.parse(raw) as Connection[]) : [];
  } catch {
    connections = [];
  }
  loaded = true;
  emit();
}

export function useConnections(): Connection[] {
  return useSyncExternalStore(subscribe, () => connections);
}

/** All connections, for code outside React. */
export function getConnections(): Connection[] {
  return connections;
}

export function getConnection(origin: string): Connection | undefined {
  return connections.find((c) => c.origin === origin);
}

async function save(next: Connection[]): Promise<void> {
  await SecureStore.setItemAsync(KEY, JSON.stringify(next), options);
  connections = next;
  emit();
}

/** Adds a connection at the end, or replaces the one of its console in place. */
async function put(connection: Connection): Promise<void> {
  const known = connections.some((c) => c.origin === connection.origin);
  await save(
    known
      ? connections.map((c) => (c.origin === connection.origin ? connection : c))
      : [...connections, connection]
  );
}

/** Sets (or, empty, removes) the alias of a connected account. */
export async function setConnectionAlias(origin: string, alias: string): Promise<void> {
  const connection = getConnection(origin);
  if (connection) await put({ ...connection, alias: alias.trim() || undefined });
}

/** How a connected account is called: its alias, else the email, else the console's host. */
export function connectionTitle(connection: Connection): string {
  return connection.alias || connection.email || connection.origin.replace(/^https?:\/\//, '');
}

/** Error answer of the management API: `{"error": code, "message": text}`. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string
  ) {
    super(message);
  }
}

async function toError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as { error?: string; message?: string };
    return new ApiError(
      response.status,
      body.error ?? 'error',
      body.message ?? response.statusText
    );
  } catch {
    return new ApiError(response.status, 'error', response.statusText || `HTTP ${response.status}`);
  }
}

/** A request to a connected console's API with its app session. */
export async function api<T>(
  connection: Pick<Connection, 'origin' | 'token' | 'api'>,
  path: string,
  init: { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; body?: unknown } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    accept: 'application/json',
    authorization: `Bearer ${connection.token}`,
  };
  if (init.body !== undefined) headers['content-type'] = 'application/json';
  const response = await fetch(`${connection.api ?? `${connection.origin}/api/v1`}${path}`, {
    method: init.method ?? 'GET',
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (response.status === 401) {
    // The app session ended (revoked in the console): the connection is gone.
    await save(connections.filter((c) => c.origin !== connection.origin));
  }
  if (!response.ok) throw await toError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

/** Normalizes what the person typed (`app.example.com`, a full URL) to an https origin. */
export function normalizeOrigin(input: string): string {
  const trimmed = input.trim().replace(/\/+$/, '');
  const url = new URL(/^[a-z]+:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) {
    throw new Error('https_required');
  }
  return url.origin;
}

function base64url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export type ConnectResult =
  | { ok: true; push: PushResult; pairing?: boolean }
  | { ok: false; reason: 'cancelled' | 'failed'; message?: string };

/** Connects an opngw account and registers this device for its sign-in pushes. */
export async function connect(origin: string): Promise<ConnectResult> {
  const verifier = base64url(Crypto.getRandomBytes(32));
  const challenge = base64url(
    new Uint8Array(
      await Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, new TextEncoder().encode(verifier))
    )
  );
  const state = base64url(Crypto.getRandomBytes(16));
  const params = new URLSearchParams({
    redirect_uri: REDIRECT_URI,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
    name: `${t('app.name')} · ${Device.deviceName ?? Device.modelName ?? 'iPhone'}`,
  });
  const result = await WebBrowser.openAuthSessionAsync(
    `${origin}/app/authorize?${params}`,
    REDIRECT_URI
  );
  if (result.type !== 'success') return { ok: false, reason: 'cancelled' };

  const answer = new URL(result.url).searchParams;
  if (answer.get('state') !== state) return { ok: false, reason: 'failed', message: 'state' };
  const code = answer.get('code');
  if (!code) {
    return { ok: false, reason: answer.get('error') === 'access_denied' ? 'cancelled' : 'failed' };
  }
  const response = await fetch(`${origin}/api/v1/app/token`, {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({ code, code_verifier: verifier }),
  });
  if (!response.ok) {
    return { ok: false, reason: 'failed', message: (await toError(response)).message };
  }
  const { token } = (await response.json()) as { token: string };
  const me = await api<{ user: { email: string } }>({ origin, token }, '/me').catch(() => null);
  const connection: Connection = { origin, token, email: me?.user.email ?? '', push: false };
  await put(connection);
  return { ok: true, push: await registerQuietly(connection) };
}

/**
 * The console's public configuration (`/.well-known/opngw-configuration`): its API and how it
 * delivers pushes, or why it could not be used, in words for the person.
 */
export async function discoverOrWhy(
  origin: string
): Promise<{ ok: true; config: OpngwConfiguration } | { ok: false; why: string }> {
  let response: Response;
  try {
    response = await fetch(`${origin}/.well-known/opngw-configuration`, {
      headers: { accept: 'application/json' },
    });
  } catch (error) {
    // TLS (an untrusted certificate), DNS, no network: the system's own words.
    return {
      ok: false,
      why: t('connect.unreachable', error instanceof Error ? error.message : String(error)),
    };
  }
  if (!response.ok) return { ok: false, why: t('connect.httpStatus', String(response.status)) };
  const body = (await response.json().catch(() => null)) as { console?: unknown } | null;
  const config = parseConfiguration(body, origin, __DEV__);
  if (config) return { ok: true, config };
  if (body && typeof body.console === 'string' && body.console !== origin) {
    return { ok: false, why: t('connect.otherConsole', body.console, origin) };
  }
  return { ok: false, why: t('connect.noConfiguration') };
}

/** The console's public configuration, or null when it cannot be used. */
export async function discover(origin: string): Promise<OpngwConfiguration | null> {
  const result = await discoverOrWhy(origin);
  return result.ok ? result.config : null;
}

/**
 * Connects the console of a scanned or opened connect link: loads its configuration from the
 * link's origin and trades the one-time code for an app session (`POST /app/connect`), like the
 * browser sign-in but without typing an address. Registers for sign-in pushes afterwards.
 */
export async function connectWithCode(origin: string, code: string): Promise<ConnectResult> {
  const found = await discoverOrWhy(origin);
  if (!found.ok) return { ok: false, reason: 'failed', message: found.why };
  const config = found.config;
  let response: Response;
  try {
    response = await fetch(`${config.api}/app/connect`, {
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/json' },
      body: JSON.stringify({
        code,
        device_name: `${t('app.name')} · ${Device.deviceName ?? Device.modelName ?? 'iPhone'}`,
        // The console made the code for one app; another app's code is refused (409).
        client: 'authenticator',
      }),
    });
  } catch (error) {
    return {
      ok: false,
      reason: 'failed',
      message: t('connect.unreachable', error instanceof Error ? error.message : String(error)),
    };
  }
  if (response.status === 409) return { ok: false, reason: 'failed', message: t('link.otherApp') };
  if (!response.ok) {
    const error = await toError(response);
    // Unknown, used or expired codes are all `invalid_grant`.
    const message = error.code === 'invalid_grant' ? t('link.expired') : error.message;
    return { ok: false, reason: 'failed', message };
  }
  const { token } = (await response.json()) as { token: string };
  const session = { origin, token, api: config.api };
  const me = await api<{ user: { email: string } }>(session, '/me').catch(() => null);
  // Pending until confirmed with the number the console shows; push only after that.
  const connection: Connection = {
    ...session,
    email: me?.user.email ?? '',
    push: false,
    pending: true,
  };
  await put(connection);
  return { ok: true, push: 'unavailable', pairing: true };
}

/** Marks a confirmed pairing active and registers it for sign-in pushes (quietly). */
export async function activate(origin: string): Promise<PushResult> {
  const connection = getConnection(origin);
  if (!connection) return 'unavailable';
  const active = { ...connection, pending: undefined };
  await put(active);
  return registerQuietly(active);
}

/** Forgets a connection on this device only (a pairing the console refused or let expire). */
export async function forget(origin: string): Promise<void> {
  await liveActivity?.clear(origin);
  await save(connections.filter((c) => c.origin !== origin));
}

export type PushResult = 'ok' | 'denied' | 'unavailable';

/** How a console delivers pushes (`GET /app/push/config`). */
interface PushConfig {
  provider: 'apns' | 'relay' | 'none';
  relay_url: string | null;
  /** The control plane's relay installation, sent along so the relay knows whose device it is. */
  installation?: string | null;
  bundle_id: string;
  events: string[];
}

/** The push configuration, or null when the console does not have it yet (404). */
async function pushConfig(connection: Connection): Promise<PushConfig | null> {
  try {
    return await api<PushConfig>(connection, '/app/push/config');
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/**
 * Registers for content-free pushes the extension fills in: straight with the APNs token
 * (`apns`), or through the relay, which only learns the APNs token and answers a relay token
 * (`relay`). False when this build has no APNs module or the console has no APNs delivery.
 */
export async function registerApns(connection: Connection): Promise<boolean> {
  if (!OpngwPush || !Device.isDevice) return false;
  // The console's own push configuration: it names the relay installation too.
  const config = await pushConfig(connection);
  if (!config || config.provider === 'none') return false;
  const apns = await OpngwPush.registerAsync();
  let token = apns.token;
  if (config.provider === 'relay') {
    // Only with an https relay and the installation it should file the device under.
    if (!config.relay_url?.startsWith('https://') || !config.installation) return false;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 10_000);
    try {
      const response = await fetch(`${config.relay_url.replace(/\/+$/, '')}/v1/devices`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          token: apns.token,
          environment: apns.environment,
          topic: apns.bundleId,
          installation: config.installation,
        }),
        signal: abort.signal,
      });
      if (!response.ok) {
        throw new ApiError(response.status, 'relay', `Push relay: HTTP ${response.status}`);
      }
      token = ((await response.json()) as { relay_token: string }).relay_token;
    } finally {
      clearTimeout(timer);
    }
  }
  // The push-to-start token of sign-in Live Activities (iOS 17.2+), when there is one yet.
  const activity =
    Platform.OS === 'ios' && liveActivity
      ? await liveActivity
          .registration(connection.origin, {
            provider: config.provider,
            relay_url: config.relay_url,
            installation: config.installation,
            environment: apns.environment,
            topic: apns.bundleId,
          })
          .catch(() => undefined)
      : undefined;
  const body = {
    provider: config.provider,
    token,
    environment: apns.environment,
    bundle_id: apns.bundleId,
    events: [MFA_EVENT],
  };
  if (activity) {
    try {
      await api(connection, '/app/push', {
        method: 'PUT',
        body: { ...body, live_activity_token: activity.token },
      });
      await activity.commit();
      return true;
    } catch (error) {
      // A console that does not know Live Activities yet refuses the unknown field (422): the
      // device is registered without it, so notifications still work.
      if (!(error instanceof ApiError && error.status === 422)) throw error;
    }
  }
  await api(connection, '/app/push', { method: 'PUT', body });
  return true;
}

/** Registers this device for a console's sign-in pushes, or ends that. */
export async function setPush(connection: Connection, on: boolean): Promise<PushResult> {
  if (on) {
    const permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted) return 'denied';
    // Native APNs only, no Expo push service: a console without push delivery (no
    // configuration, provider `none`) gets no registration; open requests still show up when the
    // app comes to the front.
    if (!(await registerApns(connection))) {
      console.info(`push: ${connection.origin} has no APNs delivery, not registered`);
      return 'unavailable';
    }
  } else {
    await api(connection, '/app/push', { method: 'DELETE' });
    await liveActivity?.clear(connection.origin);
  }
  await put({ ...connection, push: on });
  return 'ok';
}

/**
 * Registers a fresh connection for pushes without letting a push problem fail the connection:
 * a console whose push delivery is not ready yet (or a relay that refuses) counts as unavailable.
 */
async function registerQuietly(connection: Connection): Promise<PushResult> {
  try {
    return await setPush(connection, true);
  } catch (error) {
    console.info(`push: registering at ${connection.origin} failed`, error);
    return 'unavailable';
  }
}

/** Ends the app session on the console (best effort) and forgets the connection. */
export async function disconnect(origin: string): Promise<void> {
  const connection = getConnection(origin);
  if (connection) {
    await api(connection, '/app/session', { method: 'DELETE' }).catch(() => undefined);
  }
  await liveActivity?.clear(origin);
  await save(connections.filter((c) => c.origin !== origin));
}
