# Sign-in confirmation (number matching)

Status (2026-12-07): **both apps are done, including the push module and its extension. The
control plane is not.** Until the control plane has these endpoints,
the toggle "Sign-in requests" in the opngw app is rejected by `PUT /app/push`.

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

## Connecting an app

Nobody types an address into the apps. Each console publishes its configuration:

```http
GET https://<console>/.well-known/opngw-configuration   (public)
→ { "version": 1, "console": "https://<console>", "platform": "…" | null, "api": "https://<console>",
    "registry": "<host>" | null, "push": { "provider": "apns" | "relay" | "none", "relay_url": "…" | null } }
```

Under Settings › Sign-in & security › Mobile apps, the console shows a QR code with a one-time link (valid for 5 minutes). The
Camera app opens the app through a Universal Link, or the app's own scanner reads the code. The app
loads the configuration from the link's origin and trades the code for an app session:

```http
POST <api>/app/connect { "code": "…", "device_name": "…", "client": "app" | "authenticator" }
→ { "token": "opngw_app_…", "id": "…", "expires_at": "…" }   (like /app/token)
400 invalid_grant: unknown, used or expired code · 409 client_mismatch: the code is for the
other app (not used up) · 400 without client
```

| App | Link | AASA |
| --- | --- | --- |
| opngw | `https://<console>/app/connect?code=…` | `/app/connect*` → `<team>.com.opngw.app` |
| Authenticator | `https://<console>/authenticator/connect?code=…` | `/authenticator/connect*` → `<team>.com.opngw.authenticator` |

If both apps claimed the same path, iOS would open only one of them. That is why there are two
paths, and two QR codes in the console. The console stores the client with the code
(`OPNGW_APPLE_APP_IDS` lists both app IDs), and the session carries it. The configuration must name exactly the origin it was
loaded from as `console`, and every address in it must be https. `api` is the base of the API
without `/api/v1` (ADR-0163): clients always append `/api/v1`. `registry` is a bare host or
null. A development build also accepts
http on the local network (`scripts/mock-console.mjs`). The app asks before it connects, because
a link can come from anywhere. Signing in through the browser (`/app/authorize`) stays under
Advanced.

## Confirming a new device (stage 1c)

Trading the code makes a **pending** app session. A pending session may only call
`GET /api/v1/me`, `GET /api/v1/app/pairing` and `POST /api/v1/app/pairing/confirm`. Anything else
answers 403 `pairing_pending`, and the session gets no pushes. The console shows a number next to
the new device. The app offers three numbers, the person taps the console's number and confirms
with Face ID. Error bodies are `{ "error", "message" }` everywhere.

```http
GET <api>/api/v1/app/pairing
→ 200 { "id", "status": "pending" | "active", "client", "surface": "console" | "platform" | "cli",
        "account", "numbers": [3 ints] (pending) | [], "expires_at": "…" (10 min after the scan) | null }
→ 404 no_pairing   the session did not come from a code (browser sign-in): treat it as active
→ 401              the session was revoked (rejected or expired): forget it, "start again in the console"

POST <api>/api/v1/app/pairing/confirm { "number": 42 }
→ 200 { "status": "active" | "rejected" | "expired" }   (an already confirmed device gets "active")
→ 404 no_pairing · 400 bad_request · 401 after rejected or expired

DELETE <api>/api/v1/app/pairing   (Cancel in the pairing sheet)
→ 204 the pending session is revoked · 409 pairing_active
```

Cancel calls it and forgets the connection on the device whatever the answer.

Only an `active` session registers for pushes. `surface: "cli"` means the pairing came from
`opngw app connect`. The mock (`scripts/mock-console.mjs`) answers exactly like this.

## Same device: Yes or No (ADR-0163 addendum)

If the browser sign-in happens on the phone itself, the console's waiting page (mobile user agents
only, at most once per request) opens the app with a one-time handoff code instead of making the
person match a number:

```http
POST <api>/api/v1/auth/mfa/challenges/{id}/handoff        (the waiting browser session) → { "code": "…" }
opngw-auth://approve?origin=<console>&challenge=<id>&handoff=<code>   (opngw app: opngw://approve?…)
POST <api>/api/v1/app/mfa/challenges/{id}/approve { "handoff": "<code>" } → { "status": … }
```

The app still shows the full context (account, browser and system, place, IP, time) and asks
"Is this you signing in on this iPhone?". Yes needs Face ID, and nothing is approved on its own.
The code is single use, valid for 2 minutes and bound to the waiting session. A wrong or expired
code denies the request, like a wrong number. If the approval does not come from the browser's
network, the server answers 409 `handoff_not_same_device`; the app then asks for the number and
denies nothing. Pushes to another device keep number matching.

## Push

Pushes go through native APNs (the shared module `modules/opngw-push` of opngw-app, no Expo push
service, no EAS). They go either directly with the installation's `.p8` key or through the relay
`apn.opngw.com`. Pushes carry **no content**: every push is the fixed alert "New activity" with
`mutable-content` and no data. The relay never sees an email, host or challenge id.

Registration:

```http
GET /api/v1/app/push/config                                   → whether direct APNs or relay, and the relay URL
POST {relay_url}/v1/devices                                   → relay_token (relay mode only)
PUT /api/v1/app/push { "provider": "relay" | "apns", "token": "…", "environment": "…", "bundle_id": "…", "events": ["mfa_challenge"] }
```

In relay mode, `token` is the relay token. When a push arrives, the Notification Service
Extension takes the app session from the shared Keychain (App Group) and loads the pending
notifications from every connected console:

```http
GET  /api/v1/app/notifications       → { "notifications": [{ id, title, body, category, data, created_at }] }
POST /api/v1/app/notifications/ack
```

For a sign-in, `category` is `mfa_challenge`, the body is "Approve the sign-in of <email> to
<host>?" and `data.challenge` holds the id. The extension sets `categoryIdentifier = category` and
`userInfo = data + { kind, notification, origin }`, also under `userInfo.body`, which is what
expo-notifications passes to JS as `content.data` for a remote push. The apps read `kind: "mfa_challenge"`,
`challenge` (`[A-Za-z0-9_-]{1,128}`) and `origin`. The opngw app ignores a push whose origin is
not its session's, and Authenticator uses `origin` to pick the connection. The category has two
actions: **Review** opens the app and **Deny** answers from the notification (device must be
unlocked).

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

- Challenge ids are UUIDs. An Authenticator session reaches only `/api/v1/app/*` and
  `GET /api/v1/me` (else 403 `app_scope`).
- A challenge belongs to one user. Another user's id answers `404`.
- `approve` with a wrong number sets `denied` and answers `{ "status": "denied" }` with `200`,
  not an error. After expiry it answers `{ "status": "expired" }`.
- A challenge is answered once. Later calls return the final status.
- Only app sessions can answer, never a browser session (the second factor has to be another
  device).
- The audit log records approve, deny and report. `report` also writes a security event.

## Still open

- Control plane (opngw-ceo): the endpoints above, the challenge state, the notifications feed
  and the sign-in page that shows the number and waits (poll or SSE).
- The console's `/app/authorize` must accept Authenticator's redirect `opngw-auth://auth`
  (the opngw app uses `opngw://auth`).
- Deny from the notification while the app is not running needs a background notification task
  (`expo-task-manager`). Until then, the request runs out after its two minutes.
