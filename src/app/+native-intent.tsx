import { parseConnectLink } from '@/lib/link';

// Links the app opens itself: the console's connect link (Universal Link,
// https://<console>/authenticator/connect?code=…) goes to the connect screen with its console and
// code. `opngw-auth://` links (the browser sign-in's return) keep their path.

export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  const link = parseConnectLink(path, __DEV__);
  if (!link) return path;
  return `/link?${new URLSearchParams(link)}`;
}
