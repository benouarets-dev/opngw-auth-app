# Test plan: Authenticator on TST (stage 1c and 3)

Do this on the iPhone with the Authenticator dev build. TST must trust the root CA
(Settings › General › About › Certificate Trust Settings). The console is
`https://app.opngw.lab`.

## Stage 1c: connecting and confirming the device

1. In the console, go to Settings › Sign-in & security › Mobile apps › **Connect Authenticator**.
   You get a QR code that is valid for 5 minutes.
2. In the Authenticator, go to Settings › Connect opngw account › **Scan QR code** and scan it.
   Tap **Connect**.
   - Expected: the "Confirm this device" sheet with three numbers and a 10-minute ring.
3. Tap the number the console shows next to the device and confirm with Face ID.
   - Expected: "Device confirmed". The Sign-in tab shows the account.
4. Do it again with a **wrong number**.
   - Expected: "Pairing rejected". The account is gone from the app, and the console shows the
     device as revoked.
5. Do it again and tap **Cancel pairing**.
   - Expected: the account is gone from the app, and the console shows nothing pending.
6. Do it again and wait more than 10 minutes.
   - Expected: "Pairing rejected" when the app opens.
7. While a device is waiting for confirmation, it gets no sign-in requests (see stage 3).

## Stage 3: confirming a sign-in

1. Sign out of the console and sign in again with your password or SSO.
   - Expected: the browser shows a number and waits. The iPhone gets a "Sign-in request"
     notification. It reads "Approve the sign-in of … to app.opngw.lab?", never the
     generic "New activity".
2. Tap the notification.
   - Expected: a sheet with account, location, device, IP and time, a 2-minute ring and three
     numbers.
3. Tap the browser's number and confirm with Face ID.
   - Expected: "Sign-in approved", and the browser continues.
4. Again, but tap a **wrong number**.
   - Expected: "Wrong number", and the browser refuses the sign-in.
5. Again, and choose **Deny** from the notification itself (long press on the notification).
   - Expected: the browser refuses without the app opening.
6. Again, and choose **It wasn't me**.
   - Expected: denied, and the console's audit log has a security event.
7. Again, and let the 2 minutes run out.
   - Expected: "Expired", the numbers are locked, and the browser stops waiting.
8. Turn off notifications for the Authenticator in iOS Settings and sign in again. Then open the
   app.
   - Expected: the request opens anyway, because the app checks for open requests when it
     comes to the front. Pulling down on the Sign-in tab does the same.

## Note it if

- The banner says "New activity" instead of the sign-in text. That means the extension could not
  load the request.
- Something shows an error dialog instead of a quiet note.
- An error message is unclear. Send the exact text.
