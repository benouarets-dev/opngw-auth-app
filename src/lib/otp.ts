// One-time codes of other services: TOTP (RFC 6238) on top of HOTP (RFC 4226), the secrets as
// Base32 (RFC 4648), added through an otpauth:// link (the QR code a service shows) or a Google
// Authenticator export (otpauth-migration://). This file has no imports so that `npm test` runs it
// in plain Node; the digest comes from the caller (expo-crypto in the app, node:crypto in tests).

export type Algorithm = 'SHA1' | 'SHA256' | 'SHA512';
export const ALGORITHMS: Algorithm[] = ['SHA1', 'SHA256', 'SHA512'];

/** A hash function: the digest of `data` with `algorithm`. */
export type Digest = (algorithm: Algorithm, data: Uint8Array) => Promise<Uint8Array>;

/** What a code is made from, as an otpauth:// link describes it. */
export interface OtpParams {
  /** Base32, upper case, without padding. */
  secret: string;
  /** The service, e.g. `GitHub`; may be empty. */
  issuer: string;
  /** Whose codes they are, e.g. an email address; may be empty. */
  label: string;
  algorithm: Algorithm;
  digits: 6 | 7 | 8;
  /** Seconds a code is valid. */
  period: number;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const BLOCK: Record<Algorithm, number> = { SHA1: 64, SHA256: 64, SHA512: 128 };

/** The secret as typed (spaces, dashes, lower case, padding allowed) in canonical form. */
export function normalizeSecret(text: string): string {
  return text.toUpperCase().replace(/[\s=-]/g, '');
}

/** The bytes of a Base32 secret; null when it is not Base32. */
export function base32Decode(text: string): Uint8Array | null {
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const char of normalizeSecret(text)) {
    const index = ALPHABET.indexOf(char);
    if (index < 0) return null;
    value = ((value << 5) | index) & 0xffff;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

export function base32Encode(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let out = '';
  for (const byte of bytes) {
    value = ((value << 8) | byte) & 0xffff;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

/** HMAC (RFC 2104) on top of the digest. */
async function hmac(
  algorithm: Algorithm,
  key: Uint8Array,
  message: Uint8Array,
  digest: Digest
): Promise<Uint8Array> {
  const block = BLOCK[algorithm];
  const k = key.length > block ? await digest(algorithm, key) : key;
  const inner = new Uint8Array(block + message.length);
  const pad = new Uint8Array(block);
  for (let i = 0; i < block; i++) {
    const byte = k[i] ?? 0;
    inner[i] = byte ^ 0x36;
    pad[i] = byte ^ 0x5c;
  }
  inner.set(message, block);
  const innerHash = await digest(algorithm, inner);
  const outer = new Uint8Array(block + innerHash.length);
  outer.set(pad);
  outer.set(innerHash, block);
  return digest(algorithm, outer);
}

/** The HOTP code of `counter`. */
export async function hotp(
  key: Uint8Array,
  counter: number,
  digits: number,
  algorithm: Algorithm,
  digest: Digest
): Promise<string> {
  const message = new Uint8Array(8);
  let rest = counter;
  for (let i = 7; i >= 0; i--) {
    message[i] = rest & 0xff;
    rest = Math.floor(rest / 256);
  }
  const mac = await hmac(algorithm, key, message, digest);
  const offset = mac[mac.length - 1] & 0x0f;
  const binary =
    ((mac[offset] & 0x7f) << 24) |
    (mac[offset + 1] << 16) |
    (mac[offset + 2] << 8) |
    mac[offset + 3];
  return String(binary % 10 ** digits).padStart(digits, '0');
}

/** The code at `now` (ms) and the seconds until it changes; null for a secret that is not Base32. */
export async function totp(
  params: Pick<OtpParams, 'secret' | 'algorithm' | 'digits' | 'period'>,
  now: number,
  digest: Digest
): Promise<{ code: string; remaining: number } | null> {
  const key = base32Decode(params.secret);
  if (!key || key.length === 0) return null;
  const seconds = Math.floor(now / 1000);
  const code = await hotp(
    key,
    Math.floor(seconds / params.period),
    params.digits,
    params.algorithm,
    digest
  );
  return { code, remaining: params.period - (seconds % params.period) };
}

/** A code in two halves for reading (`123 456`, `1234 5678`). */
export function groupCode(code: string): string {
  const half = Math.ceil(code.length / 2);
  return `${code.slice(0, half)} ${code.slice(half)}`;
}

export type ParseError = 'not_otpauth' | 'hotp' | 'secret' | 'algorithm' | 'digits' | 'period';

export type Parsed = { ok: true; accounts: OtpParams[] } | { ok: false; error: ParseError };

/** Checks what was typed or scanned and fills the defaults (SHA1, 6 digits, 30 seconds). */
export function validate(input: {
  secret: string;
  issuer?: string;
  label?: string;
  algorithm?: string | null;
  digits?: string | number | null;
  period?: string | number | null;
}): { ok: true; params: OtpParams } | { ok: false; error: ParseError } {
  const secret = normalizeSecret(input.secret);
  const key = base32Decode(secret);
  // A key below 80 bits is too weak to accept (RFC 4226 asks for 128, recommends 160).
  if (!key || key.length < 10) return { ok: false, error: 'secret' };
  const algorithm = (input.algorithm ?? 'SHA1').toUpperCase().replace('-', '') as Algorithm;
  if (!ALGORITHMS.includes(algorithm)) return { ok: false, error: 'algorithm' };
  const digits = Number(input.digits ?? 6);
  if (digits !== 6 && digits !== 7 && digits !== 8) return { ok: false, error: 'digits' };
  const period = Number(input.period ?? 30);
  if (!Number.isInteger(period) || period < 10 || period > 300) {
    return { ok: false, error: 'period' };
  }
  return {
    ok: true,
    params: {
      secret,
      issuer: (input.issuer ?? '').trim(),
      label: (input.label ?? '').trim(),
      algorithm,
      digits,
      period,
    },
  };
}

/**
 * Reads an otpauth://totp/Issuer:label?secret=…&issuer=… link (the Key Uri Format of Google
 * Authenticator) or an otpauth-migration://offline?data=… export of several accounts.
 */
export function parseUri(text: string): Parsed {
  const uri = text.trim();
  if (/^otpauth-migration:/i.test(uri)) return parseMigration(uri);
  const match = /^otpauth:\/\/([a-z]+)\/([^?]*)(?:\?(.*))?$/i.exec(uri);
  if (!match) return { ok: false, error: 'not_otpauth' };
  const [, type, path, query = ''] = match;
  if (type.toLowerCase() === 'hotp') return { ok: false, error: 'hotp' };
  if (type.toLowerCase() !== 'totp') return { ok: false, error: 'not_otpauth' };
  const params = new URLSearchParams(query);
  const name = safeDecode(path);
  const colon = name.indexOf(':');
  const prefix = colon >= 0 ? name.slice(0, colon).trim() : '';
  const label = colon >= 0 ? name.slice(colon + 1).trim() : name.trim();
  const result = validate({
    secret: params.get('secret') ?? '',
    issuer: params.get('issuer') ?? prefix,
    label,
    algorithm: params.get('algorithm'),
    digits: params.get('digits'),
    period: params.get('period'),
  });
  return result.ok ? { ok: true, accounts: [result.params] } : result;
}

function safeDecode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

// otpauth-migration: base64 of a protobuf MigrationPayload, whose field 1 repeats OtpParameters
// { 1 secret bytes, 2 name, 3 issuer, 4 algorithm (1 SHA1, 2 SHA256, 3 SHA512, 4 MD5),
//   5 digits (1 six, 2 eight), 6 type (1 HOTP, 2 TOTP), 7 counter }.

function parseMigration(uri: string): Parsed {
  const data = /[?&]data=([^&]+)/.exec(uri)?.[1];
  const bytes = data ? base64Decode(safeDecode(data)) : null;
  if (!bytes) return { ok: false, error: 'not_otpauth' };
  const accounts: OtpParams[] = [];
  let skippedHotp = false;
  try {
    for (const [field, value] of protoFields(bytes)) {
      if (field !== 1 || !(value instanceof Uint8Array)) continue;
      const entry = new Map(protoFields(value));
      const secret = entry.get(1);
      if (!(secret instanceof Uint8Array)) continue;
      if (entry.get(6) === 1) {
        skippedHotp = true;
        continue;
      }
      const name = text(entry.get(2));
      const colon = name.indexOf(':');
      const result = validate({
        secret: base32Encode(secret),
        issuer: text(entry.get(3)) || (colon >= 0 ? name.slice(0, colon) : ''),
        label: colon >= 0 ? name.slice(colon + 1) : name,
        algorithm: ({ 2: 'SHA256', 3: 'SHA512', 4: 'MD5' } as Record<number, string>)[
          Number(entry.get(4))
        ],
        digits: entry.get(5) === 2 ? 8 : 6,
      });
      if (result.ok) accounts.push(result.params);
    }
  } catch {
    return { ok: false, error: 'not_otpauth' };
  }
  if (accounts.length === 0) return { ok: false, error: skippedHotp ? 'hotp' : 'not_otpauth' };
  return { ok: true, accounts };
}

function text(value: unknown): string {
  return value instanceof Uint8Array ? new TextDecoder().decode(value).trim() : '';
}

/** The fields of a protobuf message: varints as numbers, length-delimited ones as bytes. */
function* protoFields(bytes: Uint8Array): Generator<[number, number | Uint8Array]> {
  let at = 0;
  const varint = () => {
    let result = 0;
    let shift = 0;
    for (;;) {
      if (at >= bytes.length) throw new Error('truncated');
      const byte = bytes[at++];
      result += (byte & 0x7f) * 2 ** shift;
      if ((byte & 0x80) === 0) return result;
      shift += 7;
    }
  };
  while (at < bytes.length) {
    const tag = varint();
    const field = Math.floor(tag / 8);
    switch (tag & 7) {
      case 0:
        yield [field, varint()];
        break;
      case 2: {
        const length = varint();
        if (at + length > bytes.length) throw new Error('truncated');
        yield [field, bytes.subarray(at, at + length)];
        at += length;
        break;
      }
      case 1:
        at += 8;
        break;
      case 5:
        at += 4;
        break;
      default:
        throw new Error('wire type');
    }
  }
}

function base64Decode(text: string): Uint8Array | null {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = text.replace(/-/g, '+').replace(/_/g, '/').replace(/[\s=]/g, '');
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const char of clean) {
    const index = alphabet.indexOf(char);
    if (index < 0) return null;
    value = ((value << 6) | index) & 0xffff;
    bits += 6;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}
