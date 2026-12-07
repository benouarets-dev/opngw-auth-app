import * as Clipboard from 'expo-clipboard';
import * as Crypto from 'expo-crypto';
import { useEffect, useState, useSyncExternalStore } from 'react';

import { totp, type Algorithm, type Digest, type OtpParams } from './otp';

// The current codes: one clock for all rows, a code made again only when its period turns over.

const DIGEST: Record<Algorithm, Crypto.CryptoDigestAlgorithm> = {
  SHA1: Crypto.CryptoDigestAlgorithm.SHA1,
  SHA256: Crypto.CryptoDigestAlgorithm.SHA256,
  SHA512: Crypto.CryptoDigestAlgorithm.SHA512,
};

export const digest: Digest = async (algorithm, data) =>
  new Uint8Array(
    await Crypto.digest(DIGEST[algorithm], new Uint8Array(data) as Uint8Array<ArrayBuffer>)
  );

// A shared one-second tick, running only while something shows a code.
let now = Date.now();
let timer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

/** The time in ms, updated every second. */
export function useNow(): number {
  return useSyncExternalStore(subscribe, () => now);
}

/** Seconds before a change from which the next code is shown as well. */
export const NEXT_WINDOW = 7;

export interface CurrentCode {
  code: string;
  /** The following code, only in the last NEXT_WINDOW seconds. */
  next: string | null;
  /** The following code at any time (for copying it ahead). */
  following: string;
  remaining: number;
  period: number;
  /** Which time window the code belongs to; changes when the code does. */
  counter: number;
}

/** The account's current code (and the next one shortly before it changes); null until made. */
export function useCode(params: OtpParams): CurrentCode | null {
  const time = useNow();
  const counter = Math.floor(time / 1000 / params.period);
  const [made, setMade] = useState<{ key: string; code: string; next: string } | null>(null);
  const key = `${params.secret}:${params.algorithm}:${params.digits}:${params.period}:${counter}`;

  useEffect(() => {
    let live = true;
    const at = (n: number) => totp(params, n * params.period * 1000, digest);
    void Promise.all([at(counter), at(counter + 1)]).then(([current, following]) => {
      if (live && current && following) {
        setMade({ key, code: current.code, next: following.code });
      }
    });
    return () => {
      live = false;
    };
    // `key` covers every input of the code.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!made || made.key !== key) return null;
  const remaining = params.period - (Math.floor(time / 1000) % params.period);
  return {
    code: made.code,
    next: remaining <= NEXT_WINDOW ? made.next : null,
    following: made.next,
    remaining,
    period: params.period,
    counter,
  };
}

/** Copies the account's code of this moment; false when the secret does not make one. */
export async function copyCode(params: OtpParams): Promise<boolean> {
  const result = await totp(params, Date.now(), digest);
  if (!result) return false;
  await Clipboard.setStringAsync(result.code);
  return true;
}
