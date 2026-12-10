const STORAGE_VERSION = 'v1';
const STORAGE_KEY_PREFIX = 'customer-profile-360-onboarding';

function storageKey(userId: string) {
  return `${STORAGE_KEY_PREFIX}:${STORAGE_VERSION}:${userId}`;
}

export function isCustomer360TourDone(userId: string | undefined): boolean {
  if (!userId || typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(storageKey(userId)) === '1';
  } catch {
    return true;
  }
}

export function markCustomer360TourDone(userId: string | undefined) {
  if (!userId || typeof window === 'undefined') return;
  localStorage.setItem(storageKey(userId), '1');
}

export function resetCustomer360Tour(userId: string | undefined) {
  if (!userId || typeof window === 'undefined') return;
  localStorage.removeItem(storageKey(userId));
}
