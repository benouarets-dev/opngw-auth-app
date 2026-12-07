import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { AppState, Platform } from 'react-native';

import {
  challengeOf,
  challengeResponse,
  denyChallenge,
  pendingChallenges,
  registerMfaCategory,
} from './challenges';
import {
  clearLiveActivityRegistration,
  liveActivityRegistration,
  onLiveActivityTokenChange,
  settleLiveActivities,
} from './live-activity';
import {
  getConnection,
  getConnections,
  loadConnections,
  registerApns,
  setLiveActivityHooks,
} from './opngw';

const connectedOrigins = () => getConnections().map((c) => c.origin);

setLiveActivityHooks({
  registration: liveActivityRegistration,
  clear: clearLiveActivityRegistration,
});

// A new push-to-start token (the first after a registration, or rotated): the consoles that do not
// have it yet get the device registered again, one at a time.
let reregistering = false;
onLiveActivityTokenChange((origins) => {
  if (reregistering) return;
  reregistering = true;
  void (async () => {
    for (const origin of origins) {
      const connection = getConnection(origin);
      if (connection?.push && !connection.pending) {
        await registerApns(connection).catch(() => undefined);
      }
    }
  })().finally(() => {
    reregistering = false;
  });
});

// Sign-in pushes: while the app is open the request opens at once (no banner on top of it);
// otherwise "Review" opens the number choice and "Deny" answers from the notification. When the
// app comes to the front it also asks the connected consoles for sign-ins waiting for an answer,
// for a push that got lost.

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const request = challengeOf(notification);
    return {
      // The request opens in the app right away; a banner would only repeat it.
      shouldShowBanner: request === null,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    };
  },
});

/** Requests already opened in this run, so a push, its tap and a check never open one twice. */
const opened = new Set<string>();

/** Opens a sign-in request, once. */
export function openChallenge(origin: string, id: string) {
  if (opened.has(id)) return;
  opened.add(id);
  router.push({ pathname: '/challenge', params: { origin, id } });
}

// A push while the app is open: open its request; a push without one (the extension could not
// fill it in) makes the app ask the consoles instead.
Notifications.addNotificationReceivedListener((notification) => {
  const request = challengeOf(notification);
  if (request) openChallenge(request.origin, request.challenge);
  else void checkPending(connectedOrigins());
});

void registerMfaCategory();

async function handle(response: Notifications.NotificationResponse) {
  await loadConnections();
  const answer = challengeResponse(response);
  if (!answer) return;
  const connection = getConnection(answer.origin);
  if (!connection) return;
  if (answer.action === 'deny') {
    // On iOS modules/opngw-push answers it natively, also when the app was not running.
    if (Platform.OS !== 'ios')
      await denyChallenge(connection, answer.challenge).catch(() => undefined);
    return;
  }
  openChallenge(answer.origin, answer.challenge);
}

Notifications.addNotificationResponseReceivedListener((response) => void handle(response));

// A push tapped while the app was not running.
const last = Notifications.getLastNotificationResponse();
if (last) void handle(last);

/** Opens the first sign-in waiting for an answer at any connected console, if there is one. */
export async function checkPending(origins: string[]): Promise<void> {
  // Live Activities of requests answered elsewhere end here (quiet, iOS only).
  void settleLiveActivities();
  for (const origin of origins) {
    const connection = getConnection(origin);
    // A device not confirmed yet (stage 1c) gets no sign-in requests.
    if (!connection || connection.pending) continue;
    const pending = await pendingChallenges(connection).catch(() => []);
    if (pending.length > 0) {
      openChallenge(origin, pending[0].id);
      return;
    }
  }
}

let shown = false;
AppState.addEventListener('change', (state) => {
  if (state !== 'active') shown = false;
});

/** Checks once per foreground; called by the codes screen when it is visible. */
export function checkPendingOnce(origins: string[]): void {
  if (shown || origins.length === 0) return;
  shown = true;
  void checkPending(origins);
}
