# Authenticator (opngw-auth-app)

opngw is a product of Benouarets DigITal.

A standalone authenticator app for iOS and Android, built with Expo / React Native. On the home
screen it is called **Authenticator**.

- **Codes from any service.** TOTP (RFC 6238) from SHA-1, SHA-256 or SHA-512, with 6, 7 or 8
  digits and any period from 10 to 300 s. You add an account by scanning its QR code
  (`otpauth://totp/…`), by typing its key, or by pasting the link. A **Google Authenticator export**
  (`otpauth-migration://…`) brings several accounts in one scan. Tap a code to copy it. Touch and
  hold for rename, order and remove.
- **opngw sign-in confirmation.** Connect one or more opngw consoles without typing an address:
  scan the QR code under Settings › Sign-in & security › Mobile apps › Connect Authenticator in the console (with the app or the Camera
  app). Signing in through the browser stays under Advanced. A sign-in then arrives as a push: pick
  the number the browser shows and confirm with Face ID. See [docs/sign-in-confirmation.md](docs/sign-in-confirmation.md). The control plane's
  part of this is not built yet.
- **App lock** with Face ID / Touch ID (optional).

The opngw app (`opngw-app`) confirms the same sign-ins, but only from the notification. It has no
codes and no list.

## Security

- Each account (with its key) is its own Keychain / Keystore item,
  `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. It is not in iCloud and not in a backup (`allowBackup: false`
  on Android). A new phone therefore needs each service's recovery codes, or setting it up again
  there.
- The Face ID confirmation is a Keychain item with `requireAuthentication`, so no extra native
  module is needed.
- The camera only reads QR codes. The app has no analytics, and it talks only to the opngw
  consoles you connect.

## Development

```bash
npm install
npm test               # RFC 4226 / RFC 6238 test vectors, otpauth and migration parsing
npx expo run:ios       # development build (expo-camera, expo-secure-store need one)
scripts/check.sh       # all gates: lint, typecheck, expo-doctor, bundle, secret scan
node scripts/mock-console.mjs   # a mock console on the local network (connect code, sign-in requests)
```

The mock console prints a connect link (and a QR code with `qrencode`). A development build
connects to it over plain HTTP on the local network; release builds accept only https. Press Enter
in the mock for a new sign-in request; the app picks it up when it comes to the front.

`src/ui/kit` is vendored from opngw-ui, like in opngw-app (`scripts/sync-native-ui.sh`). Do not
edit it here. `modules/opngw-push` (native APNs, the Notification Service Extension that fills in
content-free pushes) is copied unchanged from opngw-app. Change it there and copy it again; its
options are in `app.json`. The first device build needs `-allowProvisioningUpdates`, so that Xcode
creates the App Group and the extension's profile.

## Still open

- Its own app icon (it uses the opngw icons for now).
- Encrypted export / transfer to a new phone.
- HOTP (counter-based) and Steam codes.
