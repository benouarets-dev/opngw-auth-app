import { api, type Connection } from './opngw';

// Confirming a new connection once (number matching, like a sign-in): after the code is traded,
// the console shows a number and the app offers three; the person taps the console's number and
// confirms with Face ID. The right one makes the session active; a wrong one, or none within ten
// minutes, makes the console revoke it. See docs/sign-in-confirmation.md.

export interface Pairing {
  status: 'pending' | 'active' | 'rejected' | 'expired';
  /** The choices; one of them is the number the console shows. */
  numbers: number[];
  expires_at: string;
}

export function getPairing(connection: Connection): Promise<Pairing> {
  return api<Pairing>(connection, '/app/pairing');
}

/** Answers with the chosen number; the console rejects the pairing when it is not its number. */
export function confirmPairing(
  connection: Connection,
  number: number
): Promise<{ status: Pairing['status'] }> {
  return api<{ status: Pairing['status'] }>(connection, '/app/pairing/confirm', {
    method: 'POST',
    body: { number },
  });
}
