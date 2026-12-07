# Sign-in confirmation (number matching)

Status: **the apps are done, the control plane is not.** opngw-control does not have these
endpoints or the `mfa_challenge` push event yet (as of 2026-12-07). Until it does, the toggle
"Sign-in requests" in the opngw app is rejected by `PUT /app/push`, and in Authenticator,
connecting an account works but its push registration fails.

The same contract is used by two apps:

| App | Where it confirms | What else |
| --- | --- | --- |
| **Authenticator** (`opngw-auth-app`, `com.opngw.authenticator`) | push + the list of open requests when the app comes to the front | TOTP codes of any service |
| **opngw** (`opngw-app`, `com.opngw.app`) | **only** from the push (no list, no codes) | the console |

A person can have both. Every registered device gets the push, and the first answer counts.

## Flow

1. Someone signs in to a console (or platform console) with a password or SSO. The account has
   app confirmation turned on.
2. The console creates a challenge. It picks a number from 10 to 99, shows it in the browser, and
   sends a push to every app session of the user that registered for `mfa_challenge`.
3. The app loads the challenge and shows where the sign-in comes from, plus three numbers. One of
   them is the browser's number, the order is random.
4. The person taps a number and confirms with Face ID (Keychain item that only biometrics
   release). Then the app sends `approve` with the chosen number.
5. If it is the right number, the browser's sign-in continues. A wrong number **denies** the
   challenge, so guessing does not work. "Deny" and "It wasn't me" (`report: true`, recorded as a
   security event) refuse it.

## Push

Registration uses the existing endpoint (ADR-0078), with the new event:

```http
PUT /api/v1/app/push
{ "token": "ExponentPushToken[…]", "events": ["mfa_challenge"] }
```

The message:

```json
{
  "to": "ExponentPushToken[…]",
  "title": "Sign-in request",
  "body": "Approve the sign-in of alice@example.com to app.example.com?",
  "categoryId": "mfa_challenge",
  "priority": "high",
  "data": { "kind": "mfa_challenge", "challenge": "<id>", "origin": "https://app.example.com" }
}
```

`origin` is the console's public origin. Authenticator uses it to pick the connection, and the opngw
app ignores a push whose origin is not its session's. `challenge` matches `[A-Za-z0-9_-]{1,128}`.
The category has two actions: **Review** opens the app and **Deny** answers from the notification
(device must be unlocked).

## API (app session, `Authorization: Bearer opngw_app_…`)

```http
GET  /api/v1/app/mfa/challenges              → { "challenges": [Challenge] }   (the user's, newest first)
GET  /api/v1/app/mfa/challenges/{id}         → Challenge
POST /api/v1/app/mfa/challenges/{id}/approve { "number": 42 }      → { "status": "approved" | "denied" | "expired" }
POST /api/v1/app/mfa/challenges/{id}/deny    { "report": false }   → 204
```

```ts
interface Challenge {
  id: string;
  status: 'pending' | 'approved' | 'denied' | 'expired';
  surface: 'console' | 'platform';
  account: string;                    // the email signing in
  client: { browser: string | null; os: string | null; ip: string | null; location: string | null };
  numbers: number[];                  // three choices, one is the browser's
  created_at: string;                 // RFC 3339
  expires_at: string;                 // created_at + 2 minutes
}
```

Rules for the control plane:

- A challenge belongs to one user. Another user's id answers `404`.
- `approve` with a wrong number sets `denied` and answers `{ "status": "denied" }` with `200`,
  not an error. After expiry it answers `{ "status": "expired" }`.
- A challenge is answered once. Later calls return the final status.
- Only app sessions can answer, never a browser session (the second factor has to be another
  device).
- The audit log records approve, deny and report. `report` also writes a security event.

## Still open

- Control plane: the endpoints above, `mfa_challenge` in `apps::EVENTS`, the challenge state,
  sending the push, and the sign-in page that shows the number and waits (poll or SSE).
- The console's `/app/authorize` must accept Authenticator's redirect `opngw-auth://auth`
  (the opngw app uses `opngw://auth`).
- An EAS project (`extra.eas.projectId`) for Authenticator, so it gets an Expo push token.
- Deny from the notification while the app is not running needs a background notification task
  (`expo-task-manager`). Until then, the request runs out after its two minutes.
