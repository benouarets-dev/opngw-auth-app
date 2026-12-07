import { ApiError, api, type Connection } from './opngw';

// Confirming a new connection once (number matching, like a sign-in): after the code is traded,
// the console shows a number and the app offers three; the person taps the console's number and
// confirms with Face ID. The right one makes the session active; a wrong one, or none within ten
// minutes, makes the console revoke it. See docs/sign-in-confirmation.md.

export interface Pairing {
  id: string;
  status: 'pending' | 'active';
  client: string;
  /** Where the pairing was started: the console, the platform console or `opngw app connect`. */
  surface: 'console' | 'platform' | 'cli';
  /** The account the device is paired with. */
  account: string;
  /** The choices while pending (one is the number the console shows); empty once active. */
  numbers: number[];
  /** Ten minutes after the scan; null once active. */
  expires_at: string | null;
}

/**
 * The pairing of this connection; null when the session did not come from a code (signed in
 * through the browser, `404 no_pairing`), which counts as active. A revoked session (rejected,
 * expired) answers 401, and the connection is gone afterwards.
 */
export async function getPairing(connection: Connection): Promise<Pairing | null> {
  try {
    return await api<Pairing>(connection, '/app/pairing');
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Answers with the chosen number; the console rejects the pairing when it is not its number. */
export function confirmPairing(
  connection: Connection,
  number: number
): Promise<{ status: 'active' | 'rejected' | 'expired' }> {
  return api<{ status: 'active' | 'rejected' | 'expired' }>(connection, '/app/pairing/confirm', {
    method: 'POST',
    body: { number },
  });
}

/** Cancels a pending pairing: the console revokes the session (409 once it is active). */
export async function cancelPairing(connection: Connection): Promise<void> {
  await api<void>(connection, '/app/pairing', { method: 'DELETE' }).catch(() => undefined);
}
