import { reportAppError } from './errorReporting';

export class StorageError extends Error {
  constructor(
    operation: 'write' | 'remove',
    key: string,
    cause: unknown
  ) {
    super(`Unable to ${operation} local storage key "${key}".`, { cause });
    this.name = 'StorageError';
  }
}

export function readStorageItem(key: string): string | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(key);
  } catch (error) {
    reportAppError(error, `Reading local storage key "${key}"`, 'Some saved information could not be loaded.');
    return null;
  }
}

export function readJson<T>(key: string, fallback: T): T {
  const value = readStorageItem(key);
  if (value === null) return fallback;

  try {
    return JSON.parse(value) as T;
  } catch (error) {
    reportAppError(error, `Parsing local storage key "${key}"`, 'Some saved information could not be loaded.');
    return fallback;
  }
}

export function writeStorageItem(key: string, value: string): void {
  try {
    if (typeof window === 'undefined') {
      throw new Error('Browser storage is only available in a browser.');
    }
    window.localStorage.setItem(key, value);
  } catch (error) {
    throw new StorageError('write', key, error);
  }
}

export function writeJson<T>(key: string, value: T): void {
  let serialized: string;
  try {
    serialized = JSON.stringify(value);
  } catch (error) {
    throw new StorageError('write', key, error);
  }

  if (serialized === undefined) {
    throw new StorageError('write', key, new TypeError('Value cannot be serialized as JSON.'));
  }
  writeStorageItem(key, serialized);
}

export function removeStorageItem(key: string): void {
  try {
    if (typeof window === 'undefined') {
      throw new Error('Browser storage is only available in a browser.');
    }
    window.localStorage.removeItem(key);
  } catch (error) {
    throw new StorageError('remove', key, error);
  }
}
