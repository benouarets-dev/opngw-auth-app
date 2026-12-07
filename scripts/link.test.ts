// Connect links and the console's public configuration: `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseConfiguration, parseConnectLink, trustedOrigin } from '../src/lib/link.ts';

test('connect links', () => {
  assert.deepEqual(
    parseConnectLink('https://app.example.com/authenticator/connect?code=abcDEF12_-'),
    {
      origin: 'https://app.example.com',
      code: 'abcDEF12_-',
    }
  );
  assert.deepEqual(parseConnectLink('https://app.example.com/app/connect/?code=abcdefgh'), {
    origin: 'https://app.example.com',
    code: 'abcdefgh',
  });
  assert.equal(parseConnectLink('https://app.example.com/authenticator/connect?code=short'), null);
  assert.equal(parseConnectLink('https://app.example.com/other?code=abcdefgh'), null);
  assert.equal(parseConnectLink('http://app.example.com/app/connect?code=abcdefgh', true), null);
  assert.equal(parseConnectLink('https://u:p@app.example.com/app/connect?code=abcdefgh'), null);
  assert.equal(parseConnectLink('otpauth://totp/x?secret=JBSWY3DPEHPK3PXP'), null);
  // A mock console on the local network, in development builds only.
  assert.deepEqual(
    parseConnectLink('http://10.20.30.40:8795/authenticator/connect?code=abcdefgh', true),
    {
      origin: 'http://10.20.30.40:8795',
      code: 'abcdefgh',
    }
  );
  assert.equal(
    parseConnectLink('http://10.20.30.40:8795/authenticator/connect?code=abcdefgh'),
    null
  );
});

test('trusted origins', () => {
  assert.equal(trustedOrigin('https://a.example.com/x', false), 'https://a.example.com');
  assert.equal(trustedOrigin('http://localhost:3000', true), 'http://localhost:3000');
  assert.equal(trustedOrigin('http://8.8.8.8', true), null);
  assert.equal(trustedOrigin('ftp://a.example.com', true), null);
});

test('configuration', () => {
  const origin = 'https://app.example.com';
  const good = {
    version: 1,
    console: origin,
    platform: 'https://platform.example.com',
    api: 'https://app.example.com/api/v1/',
    registry: null,
    push: { provider: 'relay', relay_url: 'https://apn.opngw.com' },
  };
  assert.deepEqual(parseConfiguration(good, origin), {
    ...good,
    api: 'https://app.example.com/api/v1',
    push: { provider: 'relay', relay_url: 'https://apn.opngw.com' },
  });
  // Another console than the one the link came from.
  assert.equal(parseConfiguration({ ...good, console: 'https://evil.example.com' }, origin), null);
  assert.equal(parseConfiguration({ ...good, api: 'http://app.example.com/api/v1' }, origin), null);
  assert.equal(parseConfiguration({ ...good, version: 2 }, origin), null);
  assert.equal(
    parseConfiguration({ ...good, push: { provider: 'relay', relay_url: null } }, origin),
    null
  );
  assert.equal(
    parseConfiguration({ ...good, push: { provider: 'fcm', relay_url: null } }, origin),
    null
  );
  assert.ok(parseConfiguration({ ...good, push: { provider: 'none', relay_url: null } }, origin));
  assert.equal(parseConfiguration('nope', origin), null);
  // TST's answer: the API as a bare origin, the registry as a host.
  assert.deepEqual(
    parseConfiguration(
      {
        version: 1,
        console: 'https://app.opngw.test',
        platform: 'https://platform.opngw.test',
        api: 'https://app.opngw.test',
        registry: 'registry.opngw.test',
        push: { provider: 'relay', relay_url: 'https://apn.opngw.com' },
      },
      'https://app.opngw.test'
    ),
    {
      version: 1,
      console: 'https://app.opngw.test',
      platform: 'https://platform.opngw.test',
      api: 'https://app.opngw.test/api/v1',
      registry: 'registry.opngw.test',
      push: { provider: 'relay', relay_url: 'https://apn.opngw.com' },
    }
  );
  // The registry comes as a host, as on TST.
  assert.equal(
    parseConfiguration({ ...good, registry: 'registry.example.com' }, origin)?.registry,
    'registry.example.com'
  );
});
