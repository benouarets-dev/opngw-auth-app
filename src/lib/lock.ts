import * as SecureStore from 'expo-secure-store';
import { AppState } from 'react-native';
import { useSyncExternalStore } from 'react';

// Face ID (or Touch ID, or the Android biometric prompt) without another native module: a Keychain
// item only biometrics release. Reading it is the confirmation; its value means nothing. It confirms
// sign-in approvals and, when the person turns it on, unlocks the app (the app lock).

const PRESENCE = 'auth.presence';
const LOCK = 'auth.lock';

const presenceOptions = (prompt?: string): SecureStore.SecureStoreOptions => ({
  requireAuthentication: true,
  authenticationPrompt: prompt,
  keychainAccessible: SecureStore.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
});

/** Whether the device can confirm with biometrics (enrolled, with a passcode set). */
export function canConfirmWithBiometrics(): boolean {
  try {
    return SecureStore.canUseBiometricAuthentication();
  } catch {
    return false;
  }
}

/**
 * Asks for Face ID with `prompt`; true once the person confirmed, false when it was cancelled or
 * failed. A presence item that new biometrics invalidated is made again once.
 */
export async function confirmWithBiometrics(prompt: string): Promise<boolean> {
  if (!canConfirmWithBiometrics()) return false;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const value = await SecureStore.getItemAsync(PRESENCE, presenceOptions(prompt));
      if (value !== null) return true;
      await SecureStore.setItemAsync(PRESENCE, '1', presenceOptions(prompt));
    } catch (error) {
      if (attempt > 0 || !/invalid|not found|-25300/i.test(String(error))) return false;
      await SecureStore.deleteItemAsync(PRESENCE, presenceOptions()).catch(() => undefined);
    }
  }
  return false;
}

// The app lock: on, the app starts locked and locks again whenever it goes to the background.
let enabled = false;
let locked = false;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function loadLock(): Promise<void> {
  if (loaded) return;
  enabled = (await SecureStore.getItemAsync(LOCK).catch(() => null)) === '1';
  locked = enabled;
  loaded = true;
  emit();
}

AppState.addEventListener('change', (state) => {
  if (state === 'background' && enabled && !locked) {
    locked = true;
    emit();
  }
});

export function useLocked(): boolean {
  return useSyncExternalStore(subscribe, () => locked);
}

export function useLockEnabled(): boolean {
  return useSyncExternalStore(subscribe, () => enabled);
}

/** Unlocks with biometrics; false when the person cancelled. */
export async function unlock(prompt: string): Promise<boolean> {
  if (!(await confirmWithBiometrics(prompt))) return false;
  locked = false;
  emit();
  return true;
}

/** Turns the lock on or off; both need a biometric confirmation. */
export async function setLockEnabled(on: boolean, prompt: string): Promise<boolean> {
  if (!(await confirmWithBiometrics(prompt))) return false;
  if (on) await SecureStore.setItemAsync(LOCK, '1');
  else await SecureStore.deleteItemAsync(LOCK);
  enabled = on;
  emit();
  return true;
}
