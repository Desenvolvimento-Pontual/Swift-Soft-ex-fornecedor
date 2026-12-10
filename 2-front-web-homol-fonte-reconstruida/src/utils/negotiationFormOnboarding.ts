const STORAGE_VERSION = 'v1';
const STORAGE_KEY_PREFIX = 'negotiation-form-onboarding';

function storageKey(userId: string) {
  return `${STORAGE_KEY_PREFIX}:${STORAGE_VERSION}:${userId}`;
}

export function isNegotiationFormTourDone(userId: string | undefined): boolean {
  if (!userId || typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(storageKey(userId)) === '1';
  } catch {
    return true;
  }
}

export function markNegotiationFormTourDone(userId: string | undefined) {
  if (!userId || typeof window === 'undefined') return;
  localStorage.setItem(storageKey(userId), '1');
}

export function resetNegotiationFormTour(userId: string | undefined) {
  if (!userId || typeof window === 'undefined') return;
  localStorage.removeItem(storageKey(userId));
}
