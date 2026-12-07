import { getLocales } from 'expo-localization';

// The app's messages (English, like the opngw app).

const en = {
  'app.name': 'Authenticator',

  'common.cancel': 'Cancel',
  'common.close': 'Close',
  'common.error': 'Something went wrong',
  'common.ok': 'OK',

  'tab.signIn': 'Sign-in',
  'home.confirmDevice': 'Confirm this device with the number in your console',
  'home.signInFooter':
    'Sign-ins to these opngw accounts are confirmed on this device. Pull down to look for open requests.',
  'home.noAccounts': 'No opngw account yet',
  'home.noAccountsHint':
    'Connect your opngw account to confirm its sign-ins here, with the number your browser shows and Face ID.',
  'codes.copy': 'Copy code',
  'codes.copyNext': 'Copy next code',
  'codes.copiedNext': 'Next code copied',
  'codes.edit': 'Edit',
  'codes.done': 'Done',
  'codes.copiedShort': 'Copied',
  'codes.copyHint': 'Copies the code.',
  'codes.details': 'Details',
  'codes.spoken': 'code %s, %s seconds left',
  'codes.pinned': 'pinned',
  'codes.favorites': 'Favorites',
  'codes.all': 'All codes',
  'codes.sortBy': 'Sort by',
  'codes.sortManual': 'Your order',
  'codes.sortName': 'Name',
  'codes.sortRecent': 'Recently used',
  'codes.addCode': 'Add code',
  'account.pin': 'Pin to top',
  'account.unpin': 'Unpin',
  'codes.copied': 'Code copied',
  'account.code': 'One-time password code',
  'account.tapToCopy': 'Tap the code to copy it',
  'account.remaining': '%s seconds left',
  'account.options': 'Options',
  'alias.title': 'Alias',
  'alias.hint':
    'Your own name for this login, e.g. Work or Lab. Leave it empty to show the original name.',
  'alias.set': 'Set alias',
  'alias.change': 'Change alias',
  'account.footer': '%s · %s digits · every %s seconds · added %s',
  'tab.codes': 'Codes',
  'tab.settings': 'Settings',

  'home.ready': 'Notifications on',
  'home.noPush': 'No notifications',
  'home.waiting': 'A sign-in is waiting for you',

  'connection.push': 'Sign-in requests by notification',
  'connection.pushHint':
    'Off, requests still show on the start screen when you open the app or pull it down.',
  'connection.check': 'Check for requests',
  'connection.noRequests': 'No open sign-in requests',
  'connection.account': 'Account',
  'connection.console': 'Console',
  'connection.gone': 'This account is no longer connected',

  'codes.noMatch': 'No code matches your search.',
  'codes.next': 'Next',
  'codes.search': 'Search accounts',
  'codes.empty': 'No accounts yet',
  'codes.emptyHint':
    'Turn on two-step sign-in at a service such as GitHub, Google or AWS, then scan the QR code it shows.',

  'add.title': 'Add account',
  'add.scan': 'Scan QR code',
  'add.manual': 'Enter key',
  'add.issuer': 'Service (e.g. GitHub)',
  'add.label': 'Account (e.g. your email)',
  'add.secret': 'Key',
  'add.secretHint':
    'The key the service shows next to its QR code, or the whole otpauth:// link. Spaces do not matter.',
  'add.advanced': 'Advanced',
  'add.advancedHint': 'Change these only when the service names other values.',
  'add.algorithm': 'Algorithm',
  'add.digits': 'Digits',
  'add.period': 'Period',
  'add.seconds': '%s seconds',
  'add.save': 'Add account',
  'add.added': 'Account added',
  'add.addedMany': '%s accounts added',
  'add.exists': 'Already added',
  'add.invalid': 'This account cannot be added',

  'parse.notOtpauth': 'This is not a two-step sign-in code. Scan the QR code the service shows.',
  'parse.hotp':
    'Counter-based codes (HOTP) are not supported. Ask the service for time-based codes (TOTP).',
  'parse.secret': 'The key is not valid. Check it, or scan the QR code.',
  'parse.algorithm': 'The service uses an algorithm this app does not support.',
  'parse.digits': 'Codes must have 6, 7 or 8 digits.',
  'parse.period': 'The period must be between 10 and 300 seconds.',

  'scan.title': 'Scan QR code',
  'scan.hint': 'Hold the QR code inside the frame. It is read on its own.',
  'scan.manual': 'Enter key instead',
  'scan.invalid': 'Not added',
  'scan.permission': 'Camera access needed',
  'scan.permissionHint': 'The camera only reads the QR code; nothing is recorded.',
  'scan.allow': 'Allow camera',
  'scan.openSettings': 'Open Settings',

  'account.moveUp': 'Move up',
  'account.moveDown': 'Move down',
  'account.storedHint':
    'The key is stored only on this device, never in iCloud or a backup. Keep the recovery codes of the service for a new phone.',
  'account.delete': 'Remove account',
  'account.deleteConfirm': 'Remove %s?',
  'account.deleteHint':
    'You can no longer make its codes. Turn off two-step sign-in at the service first, or keep its recovery codes.',
  'account.gone': 'This account was removed',

  'settings.title': 'Settings',
  'settings.security': 'Security',
  'settings.version': 'Version',
  'settings.codes': 'Codes on this device',
  'settings.storage':
    'Keys and sessions are kept in the Keychain of this device only and are readable only while it is unlocked.',

  'lock.toggle': 'Require Face ID',
  'lock.footer': 'Asks for Face ID or Touch ID whenever the app opens.',
  'lock.prompt': 'Unlock Authenticator',
  'lock.title': 'Authenticator is locked',
  'lock.hint': 'Unlock with Face ID to see your codes.',
  'lock.unlock': 'Unlock',

  'opngw.title': 'opngw sign-in',
  'opngw.footer':
    'Confirm sign-ins to your opngw console here: you get a notification, pick the number your browser shows and confirm with Face ID. Touch and hold an account for its options.',
  'opngw.connect': 'Connect opngw account',
  'opngw.active': 'On',
  'opngw.paused': 'Off',
  'opngw.disconnect': 'Disconnect',
  'opngw.disconnectConfirm': 'Disconnect %s?',
  'opngw.disconnectHint': 'Sign-in requests no longer reach this device.',

  'connect.title': 'Connect opngw',
  'connect.scan': 'Scan QR code',
  'connect.scanHint':
    'In your opngw console, open Settings › Sign-in & security › Mobile apps › Connect Authenticator and scan the code it shows. The Camera app works too.',
  'connect.advanced': 'Advanced',
  'connect.browser': 'Sign in with the browser',
  'connect.noConfiguration':
    'The console answered, but its configuration is not valid for this app.',
  'connect.unreachable':
    'The console cannot be reached: %s. Check the network, and that the iPhone trusts the console’s certificate.',
  'connect.httpStatus': 'The console answered with HTTP %s instead of its configuration.',
  'connect.otherConsole': 'The configuration names another console (%s) than the code (%s).',

  'link.invalid': 'This connect code is not valid',
  'link.ask': 'Connect %s?',
  'link.askHint':
    'Sign-in requests of this opngw account will come to this device. Connect only if you just opened this code in your own console.',
  'link.again': 'Already connected as %s. Connecting again replaces that connection.',
  'link.connect': 'Connect',
  'link.connected': 'Connected to %s',
  'link.connectedHint': 'Sign-in requests now come to this device.',
  'link.otherApp':
    'This code is for the opngw app. In the console, use Mobile apps › Connect Authenticator instead.',
  'link.expired': 'The code may have expired. Show a new one in the console.',
  'connect.cloud': 'opngw Cloud',
  'connect.ownInstance': 'Use your own instance',
  'connect.useCloud': 'Use opngw Cloud',
  'connect.placeholder': 'app.example.com',
  'connect.hint': 'You confirm the connection in the console with your passkey or SSO.',
  'connect.done': 'Connected',
  'connect.failed': 'Connecting failed',
  'connect.https': 'The address must use https.',
  'connect.invalid': 'Enter a valid address.',

  'push.denied': 'Allow notifications for Authenticator in Settings to get sign-in requests.',
  'push.unavailable':
    'This console does not send push notifications yet. Open requests show up when you open the app.',

  'pairing.title': 'Confirm device',
  'pairing.heading': 'Confirm this device',
  'pairing.sub': '%s at %s',
  'pairing.question': 'Tap the number your console shows',
  'pairing.hint': 'Your console shows it under Mobile apps, next to this device.',
  'pairing.prompt': 'Confirm this device',
  'pairing.done': 'Device confirmed',
  'pairing.rejected': 'Pairing rejected',
  'pairing.rejectedHint':
    'The number did not match or the time ran out. Start again in your console under Mobile apps.',
  'pairing.cancel': 'Cancel pairing',
  'pairing.cancelConfirm': 'Cancel the pairing? You can start again in your console.',
  'challenge.title': 'Sign-in request',
  'challenge.review': 'Review',
  'challenge.deny': 'Deny',
  'challenge.heading': 'Are you trying to sign in?',
  'challenge.sub': '%s at %s',
  'challenge.device': 'Device',
  'challenge.location': 'Location',
  'challenge.ip': 'IP address',
  'challenge.time': 'Time',
  'challenge.question': 'Tap the number your browser shows',
  'challenge.choose': 'Number %s',
  'challenge.prompt': 'Confirm the sign-in',
  'challenge.notMe': 'It wasn’t me',
  'challenge.report': 'Deny and report',
  'challenge.reportConfirm': 'Deny and report this sign-in?',
  'challenge.reportHint':
    'The sign-in is refused and recorded as a security event. Change your password if someone else knows it.',
  'challenge.approved': 'Sign-in approved',
  'challenge.denied': 'Sign-in denied',
  'challenge.expired': 'This request is no longer open',
  'challenge.expiresIn': 'Expires in %s',
  'challenge.expiredNow': 'Expired',
  'challenge.expiredHint': 'This request ran out. Sign in again in your browser for a new one.',
  'challenge.wrong': 'Wrong number',
  'challenge.wrongHint': 'The sign-in was denied. Sign in again in your browser.',
  'challenge.unavailable': 'Sign-in request not found',
} as const;

export type MessageKey = keyof typeof en;

/** The app speaks English; the device's region still picks the clock and number style. */
const region = getLocales()[0]?.regionCode;
export const locale = region ? `en-${region}` : 'en';
const messages: Record<MessageKey, string> = en;

/** The message of `key` with each `%s` replaced by the next of `args`. */
export function t(key: MessageKey, ...args: string[]): string {
  return args.reduce<string>((message, arg) => message.replace('%s', arg), messages[key]);
}
