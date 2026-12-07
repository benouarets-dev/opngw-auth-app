// Connecting a console without typing an address: the console shows a QR code with a one-time link
// (https://<console>/authenticator/connect?code=…, 5 minutes), the camera or the app's scanner opens
// it, the app loads the console's public configuration (/.well-known/opngw-configuration) from the
// link's origin and trades the code for an app session. No imports, so `npm test` runs it in Node.

/** The paths whose links connect this app; `/app/connect` is the opngw app's, taken by the scanner. */
const PATHS = ['/authenticator/connect', '/app/connect'];
const CODE = /^[A-Za-z0-9_-]{8,128}$/;

/** Plain HTTP only for development: localhost and private networks (a mock console). */
function insecureAllowed(host: string): boolean {
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    host.endsWith('.local')
  );
}

/** The origin of a URL when it may be used: https, or http on a private network in development. */
export function trustedOrigin(text: string, development: boolean): string | null {
  try {
    const url = new URL(text);
    if (url.username || url.password) return null;
    if (url.protocol === 'https:') return url.origin;
    if (url.protocol === 'http:' && development && insecureAllowed(url.hostname)) return url.origin;
    return null;
  } catch {
    return null;
  }
}

/** The console and one-time code of a connect link; null for anything else. */
export function parseConnectLink(
  text: string,
  development = false
): { origin: string; code: string } | null {
  const origin = trustedOrigin(text.trim(), development);
  if (!origin) return null;
  const url = new URL(text.trim());
  if (!PATHS.includes(url.pathname.replace(/\/+$/, ''))) return null;
  const code = url.searchParams.get('code') ?? '';
  return CODE.test(code) ? { origin, code } : null;
}

/** `GET <console>/.well-known/opngw-configuration`, public. */
export interface OpngwConfiguration {
  version: 1;
  /** The console's origin; must be the origin it was loaded from. */
  console: string;
  platform: string | null;
  /**
   * The management API with its path. The configuration sends its base (ADR-0163:
   * `https://app.example.com`, without `/api/v1`); this is that base plus `/api/v1`.
   */
  api: string;
  /** The registry's host (`registry.example.com`) or null; the app does not use it. */
  registry: string | null;
  push: { provider: 'apns' | 'relay' | 'none'; relay_url: string | null };
}

const PROVIDERS = ['apns', 'relay', 'none'];

/**
 * Checks a configuration loaded from `origin`. It must name that origin as its console, and every
 * address in it must be one the app may use, so a QR code cannot point the app somewhere else.
 */
export function parseConfiguration(
  value: unknown,
  origin: string,
  development = false
): OpngwConfiguration | null {
  if (typeof value !== 'object' || value === null) return null;
  const v = value as Record<string, unknown>;
  if (v.version !== 1 || v.console !== origin) return null;
  const address = (field: unknown, required: boolean): string | null | undefined => {
    if (field === null || field === undefined) return required ? undefined : null;
    if (typeof field !== 'string' || !trustedOrigin(field, development)) return undefined;
    return field.replace(/\/+$/, '');
  };
  // `api` is the base of the API (ADR-0163); the API itself is always under /api/v1 there.
  const base = address(v.api, true);
  const api = base ? `${base}/api/v1` : base;
  const platform = address(v.platform, false);
  // The registry is a host name, not a URL, and only shown, never fetched from.
  const registry =
    v.registry === null || v.registry === undefined
      ? null
      : typeof v.registry === 'string'
        ? v.registry
        : undefined;
  const push = v.push as Record<string, unknown> | undefined;
  const provider = push?.provider;
  const relay = address(push?.relay_url, provider === 'relay');
  if (!api || platform === undefined || registry === undefined) return null;
  if (typeof provider !== 'string' || !PROVIDERS.includes(provider) || relay === undefined) {
    return null;
  }
  // The relay is always https, also in development: it is a public service.
  if (relay && !relay.startsWith('https://')) return null;
  return {
    version: 1,
    console: origin,
    platform,
    api,
    registry,
    push: { provider: provider as OpngwConfiguration['push']['provider'], relay_url: relay },
  };
}
