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

/** The account's current code and the seconds it stays valid; null until it is made. */
export function useCode(
  params: OtpParams
): { code: string; remaining: number; period: number } | null {
  const time = useNow();
  const counter = Math.floor(time / 1000 / params.period);
  const [made, setMade] = useState<{ key: string; code: string } | null>(null);
  const key = `${params.secret}:${params.algorithm}:${params.digits}:${params.period}:${counter}`;

  useEffect(() => {
    let live = true;
    void totp(params, counter * params.period * 1000, digest).then((result) => {
      if (live && result) setMade({ key, code: result.code });
    });
    return () => {
      live = false;
    };
    // `key` covers every input of the code.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!made || made.key !== key) return null;
  const elapsed = Math.floor(time / 1000) % params.period;
  return { code: made.code, remaining: params.period - elapsed, period: params.period };
}
