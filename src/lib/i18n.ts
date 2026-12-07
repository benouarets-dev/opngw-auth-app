import { getLocales } from 'expo-localization';

// The app's messages (English, like the opngw app).

const en = {
  'app.name': 'Authenticator',

  'info.title': 'About this screen',
  'info.label': 'More info',
  'tips.codes.title': 'Quick tips',
  'tips.codes':
    'Tap a code to copy it. Touch and hold for more, like copying the next code or pinning it. Swipe to delete or pin.',
  'info.add':
    'The key is next to the QR code, often behind “Can’t scan?”. Paste it, or the whole otpauth:// link. Leave the advanced options alone unless the service tells you otherwise.',
  'info.connect':
    'In your console, go to Settings › Sign-in & security › Mobile apps and tap Connect Authenticator. Scan the code here or with the Camera app.\n\nWould rather sign in? Use the browser under Advanced.',
  'info.settings':
    'Face ID locks the app whenever you leave it.\n\nopngw sign-in lets you approve sign-ins to your console from this iPhone.\n\nYour keys stay on this iPhone. They’re not in iCloud or any backup.',
  'home.opngw': 'opngw',
  'home.statusOk': 'All clear',
  'home.statusOkPush': 'No sign-ins waiting. New ones arrive as notifications.',
  'home.statusOkNoPush':
    'No sign-ins waiting. %s sends no notifications, so open the app to see new ones.',
  'home.statusOkCodes': 'Your codes are on this iPhone and nowhere else.',
  'home.suggestLock': 'Lock the app with Face ID',
  'home.suggestLockHint': 'So nobody can read your codes on an unlocked phone.',
  'home.suggestPush': 'Turn on notifications for %s',
  'home.suggestPushHint': 'Get sign-in requests right away.',
  'home.lockOn': 'Face ID lock is on',
  'home.pushOn': 'Notifications are on',
  'home.statusWaiting': 'A sign-in is waiting',
  'home.statusWaitingHint': 'Tap the account below to answer it.',
  'home.statusConfirm': 'Confirm this device',
  'home.statusConfirmHint': 'Pick the number your console shows.',
  'home.statusEmpty': 'Nothing here yet',
  'home.statusEmptyHint': 'Connect opngw or add your first code below.',
  'home.noFavorites': 'No favorites yet',
  'home.noFavoritesHint': 'Touch and hold a code and pin it to see it here.',
  'home.recent': 'Recently used',
  'home.add': 'Add',
  'info.home':
    'Your opngw accounts and your favorite codes. When someone signs in to one of these accounts, you’ll get a request here. Pull down to check for one.',
  'info.signIn':
    'When someone signs in to one of these opngw accounts, you’ll get a request here. Pull down to check for one.',
  'info.connection': 'With notifications off, requests still show up when you open the app.',
  'info.pending': 'Your console shows the number next to this device, under Mobile apps.',
  'info.account':
    'This key only lives on this iPhone. It’s not in iCloud or any backup, so keep the service’s recovery codes in case you switch phones.',
  'codes.seconds': '%ss',
  'common.cancel': 'Cancel',
  'common.close': 'Close',
  'common.error': 'Something went wrong',
  'common.ok': 'OK',

  'tab.signIn': 'Home',
  'home.confirmDevice': 'Confirm this device with the number in your console',
  'home.noAccounts': 'No opngw account yet',
  'home.noAccountsHint': 'Connect your opngw account to approve sign-ins from this iPhone.',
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
  'alias.hint': 'Your own name for it, like Work or Lab. Leave empty to use the original name.',
  'alias.set': 'Set alias',
  'alias.change': 'Change alias',
  'account.footer': '%s · %s digits · every %s seconds · added %s',
  'tab.codes': 'Sign-in',
  'tab.settings': 'Settings',

  'home.ready': 'Notifications on',
  'home.noPush': 'No notifications',
  'home.waiting': 'A sign-in is waiting for you',

  'connection.push': 'Sign-in requests by notification',
  'connection.check': 'Check for requests',
  'connection.pushOn': 'Turn on notifications',
  'connection.pushOff': 'Turn off notifications',
  'connection.noRequests': 'No open sign-in requests',
  'connection.account': 'Account',
  'connection.console': 'Console',
  'connection.gone': 'This account is no longer connected',

  'codes.noMatch': 'No code matches your search.',
  'codes.next': 'Next',
  'codes.search': 'Search accounts',
  'codes.empty': 'No accounts yet',
  'codes.emptyHint': 'Turn on two-step sign-in at a service, then scan the QR code it shows you.',

  'add.title': 'Add account',
  'add.scan': 'Scan QR code',
  'add.manual': 'Enter key',
  'add.issuer': 'Service (e.g. GitHub)',
  'add.label': 'Account (e.g. your email)',
  'add.secret': 'Key',
  'add.advanced': 'Advanced',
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
  'scan.hint': 'Point the camera at the QR code.',
  'scan.manual': 'Enter key instead',
  'scan.invalid': 'Not added',
  'scan.permission': 'Camera access needed',
  'scan.permissionHint': 'Only used to read QR codes. Nothing is recorded.',
  'scan.allow': 'Allow camera',
  'scan.openSettings': 'Open Settings',

  'account.moveUp': 'Move up',
  'account.moveDown': 'Move down',
  'account.delete': 'Remove account',
  'account.deleteConfirm': 'Remove %s?',
  'account.deleteHint':
    'You won’t be able to make codes for it anymore. Turn off two-step sign-in at the service first, or keep its recovery codes.',
  'account.gone': 'This account was removed',

  'settings.title': 'Settings',
  'settings.security': 'Security',
  'settings.version': 'Version',
  'settings.codes': 'Codes on this device',

  'lock.toggle': 'Require Face ID',
  'lock.prompt': 'Unlock Authenticator',
  'lock.title': 'Authenticator is locked',
  'lock.hint': 'Use Face ID to see your codes.',
  'lock.unlock': 'Unlock',

  'opngw.title': 'opngw sign-in',
  'opngw.connect': 'Connect opngw account',
  'opngw.active': 'On',
  'opngw.paused': 'Off',
  'opngw.disconnect': 'Disconnect',
  'opngw.disconnectConfirm': 'Disconnect %s?',
  'opngw.disconnectHint': 'Sign-in requests no longer reach this device.',

  'connect.title': 'Connect opngw',
  'connect.scan': 'Scan QR code',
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
    'Sign-in requests for this account will come to this iPhone. Only continue if you just opened this code yourself.',
  'link.again': 'Already connected as %s. Connecting again replaces that connection.',
  'link.connect': 'Connect',
  'link.connected': 'Connected to %s',
  'link.connectedHint': 'Sign-in requests will show up here.',
  'link.otherApp':
    'This code is for the opngw app. In the console, use Mobile apps › Connect Authenticator instead.',
  'link.expired': 'The code may have expired. Show a new one in the console.',
  'connect.cloud': 'opngw Cloud',
  'connect.ownInstance': 'Use your own instance',
  'connect.useCloud': 'Use opngw Cloud',
  'connect.placeholder': 'app.example.com',
  'connect.done': 'Connected',
  'connect.failed': 'Connecting failed',
  'connect.https': 'The address must use https.',
  'connect.invalid': 'Enter a valid address.',

  'push.denied': 'Allow notifications for Authenticator in Settings to get sign-in requests.',
  'push.unavailable':
    'This console doesn’t send notifications yet. You’ll see requests when you open the app.',

  'pairing.title': 'Confirm device',
  'pairing.heading': 'Confirm this device',
  'pairing.sub': '%s at %s',
  'pairing.question': 'Tap the number your console shows',
  'pairing.hint': 'It’s next to this device under Mobile apps.',
  'pairing.prompt': 'Confirm this device',
  'pairing.done': 'Device confirmed',
  'pairing.rejected': 'Pairing rejected',
  'pairing.rejectedHint':
    'The number didn’t match or time ran out. Start over in your console under Mobile apps.',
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
    'We’ll block this sign-in and log it as a security event. If someone else knows your password, change it.',
  'challenge.approved': 'Sign-in approved',
  'challenge.denied': 'Sign-in denied',
  'challenge.expired': 'This request is no longer open',
  'challenge.expiresIn': 'Expires in %s',
  'challenge.expiredNow': 'Expired',
  'challenge.expiredHint': 'This request ran out. Sign in again in your browser.',
  'challenge.wrong': 'Wrong number',
  'challenge.wrongHint': 'We blocked the sign-in. Try again in your browser.',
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
