import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import OpngwPush, { type LiveActivityStatus } from '../../modules/opngw-push';
import { allChallenges, type Challenge } from './challenges';
import { ApiError, api, getConnections, type Connection } from './opngw';

// Live Activities of sign-in requests (iOS 17.2+, modules/opngw-push SignInActivity), the same as
// in the opngw app but for several consoles: a console starts one by push (push-to-start) when a
// sign-in request arrives and ends it once answered. The app
//   - hands the device's push-to-start token to every console it registers push with,
//   - reports a started activity's update token to the console of the newest open request,
//   - ends its activities itself once no console has an open request.
// Quiet throughout: a failure only means no Live Activity. Tokens are never logged.

/** How a console's pushes are delivered (from `GET /app/push/config` and the APNs registration). */
export interface LiveActivityDelivery {
  provider: 'apns' | 'relay';
  relay_url: string | null;
  installation?: string | null;
  environment: 'sandbox' | 'production';
  /** The app's bundle id: the relay files the token under it as `topic`. */
  topic: string;
}

type RelayKind = 'liveactivity_start' | 'liveactivity_update';

/** Per console origin: the push-to-start token (raw hex) last registered there. */
const REGISTERED_KEY = 'auth.live-activity';
const FIRST_TOKEN_WAIT_MS = 3_000;

function iosAtLeast(major: number, minor: number): boolean {
  if (Platform.OS !== 'ios') return false;
  const [a = 0, b = 0] = String(Platform.Version)
    .split('.')
    .map((part) => Number(part) || 0);
  return a > major || (a === major && b >= minor);
}

/** This build has the module with Live Activities and the system has push-to-start. */
const push = OpngwPush && typeof OpngwPush.liveActivityToken === 'function' ? OpngwPush : null;
const supported = !!push && iosAtLeast(17, 2);

/** Per origin: how its pushes go, known from the last registration. */
const deliveries = new Map<string, LiveActivityDelivery>();
let registered: Record<string, string> | undefined;
let latest: string | null = null;
let onTokenChange: ((origins: string[]) => void) | null = null;
/** Activity id → the console and challenge it was reported for, and the token sent last. */
const reported = new Map<string, { origin: string; challenge: string; token: string }>();

const log = (what: string, error?: unknown) =>
  console.warn(`live activity: ${what}`, error instanceof Error ? error.message : (error ?? ''));

async function registeredTokens(): Promise<Record<string, string>> {
  if (registered === undefined) {
    const raw = await SecureStore.getItemAsync(REGISTERED_KEY).catch(() => null);
    try {
      registered = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      registered = {};
    }
  }
  return registered;
}

async function saveRegistered(next: Record<string, string>) {
  registered = next;
  await SecureStore.setItemAsync(REGISTERED_KEY, JSON.stringify(next)).catch(() => undefined);
}

/** Registers a Live Activity token at the push relay; the relay token, or null (quiet). */
async function relayToken(
  target: LiveActivityDelivery,
  token: string,
  kind: RelayKind
): Promise<string | null> {
  if (!target.relay_url?.startsWith('https://') || !target.installation) return null;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 10_000);
  try {
    const response = await fetch(`${target.relay_url.replace(/\/+$/, '')}/v1/devices`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        token,
        environment: target.environment,
        topic: target.topic,
        installation: target.installation,
        kind,
      }),
      signal: abort.signal,
    });
    if (!response.ok) {
      log(`relay refused ${kind} (HTTP ${response.status})`);
      return null;
    }
    return ((await response.json()) as { relay_token?: string }).relay_token ?? null;
  } catch (error) {
    log(`relay registration of ${kind} failed`, error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** The token as a console should get it: hex for APNs, the relay's token through the relay. */
async function deliverable(target: LiveActivityDelivery, token: string, kind: RelayKind) {
  return target.provider === 'relay' ? relayToken(target, token, kind) : token;
}

/** The push-to-start token, waiting up to ~3 s for the first one. */
async function startToken(): Promise<string | null> {
  if (!push || !supported) return null;
  const known = latest ?? (await push.liveActivityToken().catch(() => null));
  if (known) return (latest = known);
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      subscription.remove();
      resolve(null);
    }, FIRST_TOKEN_WAIT_MS);
    const subscription = push.addListener('onLiveActivityToken', ({ token }) => {
      clearTimeout(timer);
      subscription.remove();
      resolve(token);
    });
  });
}

/**
 * The `live_activity_token` for a console's `PUT /app/push` (opngw.ts), or undefined when there is
 * none yet (registered again once it arrives). `commit` records it after the PUT succeeded.
 */
export async function liveActivityRegistration(
  origin: string,
  target: LiveActivityDelivery
): Promise<{ token: string; commit: () => Promise<void> } | undefined> {
  deliveries.set(origin, target);
  if (!supported) return undefined;
  const raw = await startToken();
  if (!raw) return undefined;
  const token = await deliverable(target, raw, 'liveactivity_start');
  if (!token) return undefined;
  return {
    token,
    commit: async () => saveRegistered({ ...(await registeredTokens()), [origin]: raw }),
  };
}

/** Called with the consoles that lack the current push-to-start token (opngw.ts registers again). */
export function onLiveActivityTokenChange(handler: (origins: string[]) => void) {
  onTokenChange = handler;
}

/** Forgets a console's registration (push turned off, disconnected). */
export async function clearLiveActivityRegistration(origin: string) {
  deliveries.delete(origin);
  for (const [id, entry] of reported) if (entry.origin === origin) reported.delete(id);
  const { [origin]: _gone, ...rest } = await registeredTokens();
  await saveRegistered(rest);
}

let settling: ReturnType<typeof setTimeout> | null = null;

/** A push-to-start token arrived: after 5 s, consoles that do not have it are registered again. */
function tokenChanged(token: string) {
  latest = token;
  if (settling) clearTimeout(settling);
  settling = setTimeout(() => {
    settling = null;
    void registeredTokens().then((known) => {
      const stale = getConnections()
        .filter((c) => c.push && !c.pending && known[c.origin] !== latest)
        .map((c) => c.origin);
      if (latest && stale.length > 0) onTokenChange?.(stale);
    });
  }, 5_000);
}

/** A console's delivery for update tokens: from its registration, else asked for once. */
async function deliveryOf(connection: Connection): Promise<LiveActivityDelivery | null> {
  const known = deliveries.get(connection.origin);
  if (known || !push) return known ?? null;
  try {
    const config = await api<{
      provider: 'apns' | 'relay' | 'none';
      relay_url: string | null;
      installation?: string | null;
    }>(connection, '/app/push/config');
    if (config.provider === 'none') return null;
    const apns = await push.registerAsync();
    const delivery: LiveActivityDelivery = {
      provider: config.provider,
      relay_url: config.relay_url,
      installation: config.installation,
      environment: apns.environment,
      topic: apns.bundleId,
    };
    deliveries.set(connection.origin, delivery);
    return delivery;
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) log('no push configuration', error);
    return null;
  }
}

/** A request with the console it belongs to. */
export type OriginChallenge = Challenge & { origin: string };

const isOpen = (c: Challenge) => c.status === 'pending' && Date.parse(c.expires_at) > Date.now();

/** The newest open request of all consoles. */
const newestOpen = (list: OriginChallenge[]) =>
  list.filter(isOpen).sort((a, b) => b.created_at.localeCompare(a.created_at))[0];

/** Every request of the consoles with push, newest first. */
async function allRequests(): Promise<OriginChallenge[]> {
  const lists = await Promise.all(
    getConnections()
      .filter((c) => c.push && !c.pending)
      .map(async (c) =>
        (await allChallenges(c).catch(() => [])).map((x) => ({ ...x, origin: c.origin }))
      )
  );
  return lists.flat().sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/** Sends an activity's update token to the console of the request it shows (the newest open one). */
async function reportToken(activityId: string, token: string, known?: OriginChallenge[]) {
  const previous = reported.get(activityId);
  if (previous?.token === token) return;
  try {
    let target = previous ? { origin: previous.origin, challenge: previous.challenge } : null;
    if (!target) {
      // The activity carries no request id: it shows the newest open request of any console.
      const open = newestOpen(known ?? (await allRequests()));
      if (open) target = { origin: open.origin, challenge: open.id };
    }
    if (!target) return;
    const connection = getConnections().find((c) => c.origin === target.origin);
    if (!connection) return;
    const delivery = await deliveryOf(connection);
    if (!delivery) return;
    const value = await deliverable(delivery, token, 'liveactivity_update');
    if (!value) return;
    await api(connection, `/app/mfa/challenges/${encodeURIComponent(target.challenge)}/activity`, {
      method: 'PUT',
      body: { token: value },
    });
    reported.set(activityId, { ...target, token });
  } catch (error) {
    log('reporting the activity token failed', error);
  }
}

/**
 * On every look at the requests: ends the activities once no console has an open request (with
 * the newest request's outcome), else only the expired ones; reports tokens of activities that
 * started before the app listened; registers a changed push-to-start token.
 */
export async function settleLiveActivities(requests?: OriginChallenge[]) {
  if (!push || !supported) return;
  try {
    const list = requests ?? (await allRequests());
    const open = newestOpen(list);
    const running = push.liveActivities().filter((activity) => activity.active);
    if (!open) {
      if (running.length > 0) {
        const newest = list[0]?.status;
        const status: LiveActivityStatus =
          newest === 'approved' || newest === 'denied' ? newest : 'expired';
        await push.endAll(status);
      }
      reported.clear();
    } else {
      await push.endExpired();
      for (const activity of running) {
        if (activity.pushToken && activity.expiresAt * 1000 > Date.now()) {
          await reportToken(activity.activityId, activity.pushToken, list);
        }
      }
    }
    const token = latest ?? (await push.liveActivityToken().catch(() => null));
    if (token) tokenChanged(token);
  } catch (error) {
    log('settling activities failed', error);
  }
}

if (push && supported) {
  push.addListener('onLiveActivityToken', ({ token }) => tokenChanged(token));
  push.addListener('onActivityStarted', ({ activityId, pushToken }) => {
    if (pushToken) void reportToken(activityId, pushToken);
  });
  push.addListener(
    'onActivityToken',
    ({ activityId, token }) => void reportToken(activityId, token)
  );
}
