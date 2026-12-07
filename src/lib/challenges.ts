import * as Notifications from 'expo-notifications';

import { t } from './i18n';
import { api, getConnection, MFA_EVENT, type Connection } from './opngw';

// Sign-in confirmation (number matching): someone signs in to an opngw console with a password or
// SSO; the console sends a push to the person's devices, shows a number, and waits. The app shows
// where the sign-in comes from, the person picks the number the browser shows and confirms with
// Face ID. A wrong number denies the sign-in. The same contract is in the opngw app
// (src/lib/mfa.ts); see docs/sign-in-confirmation.md for the API both expect.

export const MFA_CATEGORY = MFA_EVENT;
export const MFA_REVIEW = 'mfa.review';
export const MFA_DENY = 'mfa.deny';

export interface Challenge {
  id: string;
  status: 'pending' | 'approved' | 'denied' | 'expired';
  /** `console` or `platform`. */
  surface: string;
  /** The account signing in. */
  account: string;
  /** Where the sign-in comes from, as the console saw it. */
  client: {
    browser: string | null;
    os: string | null;
    ip: string | null;
    location: string | null;
  };
  /** The choices; one of them is the number the browser shows. */
  numbers: number[];
  created_at: string;
  expires_at: string;
}

/** "Review" opens the app (the number is chosen there); "Deny" refuses from the notification. */
export function registerMfaCategory(): Promise<unknown> {
  return Notifications.setNotificationCategoryAsync(MFA_CATEGORY, [
    {
      identifier: MFA_REVIEW,
      buttonTitle: t('challenge.review'),
      options: { opensAppToForeground: true },
    },
    {
      identifier: MFA_DENY,
      buttonTitle: t('challenge.deny'),
      options: { isDestructive: true, isAuthenticationRequired: true, opensAppToForeground: false },
    },
  ]).catch(() => undefined);
}

const ID = /^[A-Za-z0-9_-]{1,128}$/;

/** The console and challenge of a sign-in push; null for other pushes and unknown consoles. */
export function challengeOf(
  notification: Notifications.Notification
): { origin: string; challenge: string } | null {
  const content = notification.request.content;
  // Null for a remote push whose payload has no `body` (expo-notifications reads only that).
  const data = (content.data ?? {}) as { kind?: string; challenge?: string; origin?: string };
  if (content.categoryIdentifier !== MFA_CATEGORY && data.kind !== MFA_CATEGORY) return null;
  if (typeof data.challenge !== 'string' || !ID.test(data.challenge)) return null;
  if (typeof data.origin !== 'string' || !getConnection(data.origin)) return null;
  return { origin: data.origin, challenge: data.challenge };
}

/** The console, challenge and chosen action of a tapped sign-in push; null for other pushes. */
export function challengeResponse(
  response: Notifications.NotificationResponse
): { origin: string; challenge: string; action: 'review' | 'deny' } | null {
  const found = challengeOf(response.notification);
  if (!found) return null;
  return { ...found, action: response.actionIdentifier === MFA_DENY ? 'deny' : 'review' };
}

const path = (id: string) => `/app/mfa/challenges/${encodeURIComponent(id)}`;

export function getChallenge(connection: Connection, id: string): Promise<Challenge> {
  return api<Challenge>(connection, path(id));
}

/** The account's sign-in requests, newest first, answered ones too (the history). */
export async function allChallenges(connection: Connection): Promise<Challenge[]> {
  const list = await api<{ challenges: Challenge[] }>(connection, '/app/mfa/challenges');
  return list.challenges;
}

/** Sign-ins of the account waiting for an answer, for when a push did not arrive. */
export async function pendingChallenges(connection: Connection): Promise<Challenge[]> {
  const list = await allChallenges(connection);
  // Still pending by status but past its time counts as expired.
  return list.filter((c) => c.status === 'pending' && Date.parse(c.expires_at) > Date.now());
}

/** Approves with the chosen number; the console denies the sign-in when it is not its number. */
export function approveChallenge(connection: Connection, id: string, number: number) {
  return api<{ status: Challenge['status'] }>(connection, `${path(id)}/approve`, {
    method: 'POST',
    body: { number },
  });
}

/**
 * Approves a sign-in made in the browser on this device: the handoff code from the link the
 * console opened stands in for the number.
 */
export function approveWithHandoff(connection: Connection, id: string, handoff: string) {
  return api<{ status: Challenge['status'] }>(connection, `${path(id)}/approve`, {
    method: 'POST',
    body: { handoff },
  });
}

/** Denies; `report` marks it as not the person's own (the console records a security event). */
export function denyChallenge(connection: Connection, id: string, report = false) {
  return api<void>(connection, `${path(id)}/deny`, { method: 'POST', body: { report } });
}
