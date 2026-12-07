import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { AppState, Platform } from 'react-native';

import {
  challengeResponse,
  denyChallenge,
  pendingChallenges,
  registerMfaCategory,
} from './challenges';
import { getConnection, loadConnections } from './opngw';

// Sign-in pushes: a banner even while the app is open, "Review" opens the number choice, "Deny"
// answers from the notification. When the app comes to the front it also asks the connected
// consoles for sign-ins waiting for an answer, for a push that got lost.

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

void registerMfaCategory();

async function handle(response: Notifications.NotificationResponse) {
  await loadConnections();
  const answer = challengeResponse(response);
  if (!answer) return;
  const connection = getConnection(answer.origin);
  if (!connection) return;
  if (answer.action === 'deny') {
    // On iOS the native AuthActions module answers it, also when the app was not running.
    if (Platform.OS !== 'ios')
      await denyChallenge(connection, answer.challenge).catch(() => undefined);
    return;
  }
  router.push({
    pathname: '/challenge',
    params: { origin: answer.origin, id: answer.challenge },
  });
}

Notifications.addNotificationResponseReceivedListener((response) => void handle(response));

// A push tapped while the app was not running.
const last = Notifications.getLastNotificationResponse();
if (last) void handle(last);

/** Opens the first sign-in waiting for an answer at any connected console, if there is one. */
export async function checkPending(origins: string[]): Promise<void> {
  for (const origin of origins) {
    const connection = getConnection(origin);
    // A device not confirmed yet (stage 1c) gets no sign-in requests.
    if (!connection || connection.pending) continue;
    const pending = await pendingChallenges(connection).catch(() => []);
    if (pending.length > 0) {
      router.push({ pathname: '/challenge', params: { origin, id: pending[0].id } });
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
