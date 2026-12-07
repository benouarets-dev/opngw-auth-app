import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';

import type { OtpParams } from './otp';

// The accounts whose codes the app shows. Each one (with its secret) is a Keychain / Keystore item
// of this device only, readable only while the device is unlocked: never synced to iCloud, never in
// a backup, so a lost or replaced phone needs the service's recovery codes. An index item keeps the
// order. The secrets stay in memory while the app runs, as the codes are made from them.

export interface Account extends OtpParams {
  id: string;
  /** The person's own name for it; the service's name and the account stay as they are. */
  alias?: string;
  /** Pinned to the top of the list. */
  pinned?: boolean;
  /** ISO time its code was last copied, for sorting by use. */
  used_at?: string;
  /** ISO time it was added. */
  added_at: string;
}

const INDEX = 'auth.accounts';
const item = (id: string) => `auth.account.${id}`;
const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

let accounts: Account[] = [];
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function readJson<T>(key: string): Promise<T | null> {
  const raw = await SecureStore.getItemAsync(key, options).catch(() => null);
  try {
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** Reads the accounts once at start-up. */
export async function loadAccounts(): Promise<void> {
  if (loaded) return;
  const ids = (await readJson<string[]>(INDEX)) ?? [];
  const found = await Promise.all(ids.map((id) => readJson<Account>(item(id))));
  accounts = found.filter((account): account is Account => account !== null);
  loaded = true;
  emit();
}

export function useAccounts(): Account[] {
  return useSyncExternalStore(subscribe, () => accounts);
}

export function useAccount(id: string): Account | undefined {
  return useAccounts().find((account) => account.id === id);
}

async function saveIndex(next: Account[]): Promise<void> {
  await SecureStore.setItemAsync(INDEX, JSON.stringify(next.map((a) => a.id)), options);
  accounts = next;
  emit();
}

/** The same secret for the same service and name is the same account. */
const same = (a: OtpParams, b: OtpParams) =>
  a.secret === b.secret && a.issuer === b.issuer && a.label === b.label;

/** Adds accounts (a scan may carry several); returns how many were new. */
export async function addAccounts(list: OtpParams[]): Promise<number> {
  const fresh = list.filter(
    (params, index) =>
      !accounts.some((existing) => same(existing, params)) &&
      list.findIndex((other) => same(other, params)) === index
  );
  const added: Account[] = fresh.map((params) => ({
    ...params,
    id: Crypto.randomUUID(),
    added_at: new Date().toISOString(),
  }));
  for (const account of added) {
    await SecureStore.setItemAsync(item(account.id), JSON.stringify(account), options);
  }
  if (added.length > 0) await saveIndex([...accounts, ...added]);
  return added.length;
}

export async function moveAccount(id: string, offset: -1 | 1): Promise<void> {
  const from = accounts.findIndex((a) => a.id === id);
  const to = from + offset;
  if (from < 0 || to < 0 || to >= accounts.length) return;
  const next = [...accounts];
  [next[from], next[to]] = [next[to], next[from]];
  await saveIndex(next);
}

/** Removes the account and its secret from the device. */
export async function deleteAccount(id: string): Promise<void> {
  await saveIndex(accounts.filter((a) => a.id !== id));
  await SecureStore.deleteItemAsync(item(id), options).catch(() => undefined);
}

/** The alias, else the service's name, else the account's when the link named no service. */
export function title(account: OtpParams & { alias?: string }): string {
  return account.alias || account.issuer || account.label || '—';
}

/** What is under the title: the service and account behind an alias, else the account. */
export function subtitle(account: Account): string | undefined {
  if (account.alias) {
    return [account.issuer, account.label].filter(Boolean).join(' · ') || undefined;
  }
  return account.issuer ? account.label || undefined : undefined;
}

async function update(id: string, change: (account: Account) => Account): Promise<void> {
  const account = accounts.find((a) => a.id === id);
  if (!account) return;
  const next = change(account);
  await SecureStore.setItemAsync(item(id), JSON.stringify(next), options);
  accounts = accounts.map((a) => (a.id === id ? next : a));
  emit();
}

/** Sets (or, empty, removes) the account's alias. */
export function setAlias(id: string, alias: string): Promise<void> {
  return update(id, (a) => ({ ...a, alias: alias.trim() || undefined }));
}

/** Pins the account to the top of the list, or unpins it. */
export function setPinned(id: string, pinned: boolean): Promise<void> {
  return update(id, (a) => ({ ...a, pinned: pinned || undefined }));
}

/** Notes that the account's code was just used (copied). */
export function markUsed(id: string): Promise<void> {
  return update(id, (a) => ({ ...a, used_at: new Date().toISOString() }));
}

export type SortOrder = 'manual' | 'name' | 'recent';
const SORT = 'auth.sort';
let sort: SortOrder = 'manual';
SecureStore.getItemAsync(SORT)
  .then((value) => {
    if (value === 'name' || value === 'recent') {
      sort = value;
      emit();
    }
  })
  .catch(() => undefined);

export function useSortOrder(): SortOrder {
  return useSyncExternalStore(subscribe, () => sort);
}

export async function setSortOrder(order: SortOrder): Promise<void> {
  sort = order;
  emit();
  await SecureStore.setItemAsync(SORT, order).catch(() => undefined);
}

/** The list in the chosen order: pinned ones first, then by hand, by name or by last use. */
export function sorted(list: Account[], order: SortOrder): Account[] {
  const rest = [...list];
  if (order === 'name') {
    rest.sort((a, b) => title(a).localeCompare(title(b), undefined, { sensitivity: 'base' }));
  } else if (order === 'recent') {
    rest.sort((a, b) => (b.used_at ?? '').localeCompare(a.used_at ?? ''));
  }
  return [...rest.filter((a) => a.pinned), ...rest.filter((a) => !a.pinned)];
}
