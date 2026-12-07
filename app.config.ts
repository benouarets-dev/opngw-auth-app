import type { ConfigContext, ExpoConfig } from 'expo/config';

// app.json plus what differs per installation: the console hosts whose connect links the app
// opens (Universal Links, https://<console>/authenticator/connect?code=…). The app's own scanner
// reads them without this. `OPNGW_ASSOCIATED_DOMAINS` lists the hosts comma-separated at
// prebuild; the console serves the matching apple-app-site-association
// (`OPNGW_APPLE_APP_IDS`). A console that Apple's CDN cannot reach (a private lab host) needs
// `OPNGW_ASSOCIATED_DOMAINS_MODE=developer` and, on the iPhone, Settings › Developer ›
// Associated Domains Development.
const HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;

export default ({ config }: ConfigContext): ExpoConfig => {
  const developer = process.env.OPNGW_ASSOCIATED_DOMAINS_MODE === 'developer';
  const hosts = (process.env.OPNGW_ASSOCIATED_DOMAINS ?? '')
    .split(',')
    .map((host: string) => host.trim().toLowerCase())
    .filter((host: string) => HOST.test(host));
  return {
    ...(config as ExpoConfig),
    ios: {
      ...config.ios,
      ...(hosts.length > 0
        ? {
            associatedDomains: hosts.map(
              (host: string) => `applinks:${host}${developer ? '?mode=developer' : ''}`
            ),
          }
        : {}),
    },
  };
};
