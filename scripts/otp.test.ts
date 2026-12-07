// The test vectors of RFC 4226 and RFC 6238 and the link formats: `npm test` (Node's own runner).
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';

import {
  base32Decode,
  base32Encode,
  groupCode,
  hotp,
  parseUri,
  totp,
  type Algorithm,
  type Digest,
} from '../src/lib/otp.ts';

const digest: Digest = async (algorithm: Algorithm, data: Uint8Array) =>
  new Uint8Array(createHash(algorithm.replace('SHA', 'sha')).update(data).digest());

const ascii = (text: string) => new TextEncoder().encode(text);

test('HOTP, RFC 4226 appendix D', async () => {
  const expected = ['755224', '287082', '359152', '969429', '338314'];
  for (const [counter, code] of expected.entries()) {
    assert.equal(await hotp(ascii('12345678901234567890'), counter, 6, 'SHA1', digest), code);
  }
});

test('TOTP, RFC 6238 appendix B', async () => {
  const keys: Record<Algorithm, string> = {
    SHA1: '12345678901234567890',
    SHA256: '12345678901234567890123456789012',
    SHA512: '1234567890123456789012345678901234567890123456789012345678901234',
  };
  const vectors: [number, Algorithm, string][] = [
    [59, 'SHA1', '94287082'],
    [59, 'SHA256', '46119246'],
    [59, 'SHA512', '90693936'],
    [1111111109, 'SHA1', '07081804'],
    [1111111109, 'SHA256', '68084774'],
    [1111111109, 'SHA512', '25091201'],
    [2000000000, 'SHA1', '69279037'],
    [2000000000, 'SHA256', '90698825'],
    [2000000000, 'SHA512', '38618901'],
    [20000000000, 'SHA1', '65353130'],
    [20000000000, 'SHA256', '77737706'],
    [20000000000, 'SHA512', '47863826'],
  ];
  for (const [time, algorithm, code] of vectors) {
    const secret = base32Encode(ascii(keys[algorithm]));
    const result = await totp({ secret, algorithm, digits: 8, period: 30 }, time * 1000, digest);
    assert.equal(result?.code, code, `${algorithm} at ${time}`);
  }
  const result = await totp(
    { secret: base32Encode(ascii(keys.SHA1)), algorithm: 'SHA1', digits: 6, period: 30 },
    59_000,
    digest
  );
  assert.deepEqual(result, { code: '287082', remaining: 1 });
});

test('Base32 round trip and loose input', () => {
  const bytes = ascii('Hello!\xde\xad');
  assert.deepEqual(base32Decode(base32Encode(bytes)), bytes);
  assert.deepEqual(base32Decode('jbsw y3dp-ehpk 3pxp===='), base32Decode('JBSWY3DPEHPK3PXP'));
  assert.equal(base32Decode('JBSW1'), null);
});

test('otpauth://totp links', () => {
  // The example of the Key Uri Format documentation, not a real key.
  const parsed = parseUri(
    'otpauth://totp/ACME%20Co:john.doe@email.com?secret=HXDMVJECJJWSRB3HWIZR4IFUGFTMXBOZ&issuer=ACME%20Co&algorithm=SHA256&digits=8&period=60'
  );
  assert.deepEqual(parsed, {
    ok: true,
    accounts: [
      {
        secret: 'HXDMVJECJJWSRB3HWIZR4IFUGFTMXBOZ', // gitleaks:allow
        issuer: 'ACME Co',
        label: 'john.doe@email.com',
        algorithm: 'SHA256',
        digits: 8,
        period: 60,
      },
    ],
  });
  const plain = parseUri('otpauth://totp/GitHub:me?secret=JBSWY3DPEHPK3PXP');
  assert.ok(plain.ok && plain.accounts[0].issuer === 'GitHub' && plain.accounts[0].digits === 6);
  assert.deepEqual(parseUri('otpauth://hotp/x?secret=JBSWY3DPEHPK3PXP&counter=1'), {
    ok: false,
    error: 'hotp',
  });
  assert.deepEqual(parseUri('otpauth://totp/x?secret=AAAA'), { ok: false, error: 'secret' });
  assert.deepEqual(parseUri('otpauth://totp/x?secret=JBSWY3DPEHPK3PXP&algorithm=MD5'), {
    ok: false,
    error: 'algorithm',
  });
  assert.deepEqual(parseUri('https://example.com'), { ok: false, error: 'not_otpauth' });
});

test('otpauth-migration export', () => {
  // Two accounts as Google Authenticator exports them: a TOTP and an HOTP one, which is skipped.
  const otp = (secret: number[], name: string, issuer: string, type: number) => {
    const s = ascii(name);
    const i = ascii(issuer);
    return [
      0x0a,
      secret.length,
      ...secret,
      0x12,
      s.length,
      ...s,
      0x1a,
      i.length,
      ...i,
      0x20,
      1,
      0x28,
      1,
      0x30,
      type,
    ];
  };
  const secret = [...ascii('12345678901234567890')];
  const first = otp(secret, 'Example:alice@example.com', 'Example', 2);
  const second = otp(secret, 'counter', 'Old', 1);
  const payload = new Uint8Array([
    0x0a,
    first.length,
    ...first,
    0x0a,
    second.length,
    ...second,
    0x10,
    1,
  ]);
  const data = encodeURIComponent(Buffer.from(payload).toString('base64'));
  const parsed = parseUri(`otpauth-migration://offline?data=${data}`);
  assert.deepEqual(parsed, {
    ok: true,
    accounts: [
      {
        secret: base32Encode(new Uint8Array(secret)),
        issuer: 'Example',
        label: 'alice@example.com',
        algorithm: 'SHA1',
        digits: 6,
        period: 30,
      },
    ],
  });
});

test('codes are grouped for reading', () => {
  assert.equal(groupCode('123456'), '123 456');
  assert.equal(groupCode('12345678'), '1234 5678');
  assert.equal(groupCode('1234567'), '1234 567');
});
