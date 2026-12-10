export type CrmOnboardingPageId = 'funis' | 'negociacoes' | 'metas' | 'clientes';

export const CRM_ONBOARDING_PAGES: CrmOnboardingPageId[] = ['funis', 'negociacoes', 'metas', 'clientes'];

export const CRM_FUNIS_PATH = '/crm/funis';
export const CRM_NEGOCIACOES_PATH = '/crm/negociacoes';

export type CrmOnboardingProgress = Partial<Record<CrmOnboardingPageId, boolean>>;

const STORAGE_VERSION = 'v1';

function storageKey(userId: string) {
  return `crm-onboarding:${STORAGE_VERSION}:${userId}`;
}

export function readCrmOnboardingProgress(userId: string | undefined): CrmOnboardingProgress {
  if (!userId || typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CrmOnboardingProgress;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function markCrmOnboardingPageDone(userId: string | undefined, page: CrmOnboardingPageId) {
  if (!userId || typeof window === 'undefined') return;
  const current = readCrmOnboardingProgress(userId);
  if (current[page]) return;
  localStorage.setItem(storageKey(userId), JSON.stringify({ ...current, [page]: true }));
  window.dispatchEvent(new StorageEvent('storage', { key: storageKey(userId), newValue: JSON.stringify({ ...current, [page]: true }) }));
}

export function isCrmOnboardingPageDone(userId: string | undefined, page: CrmOnboardingPageId): boolean {
  return Boolean(readCrmOnboardingProgress(userId)[page]);
}

export function pathnameToCrmPage(pathname: string): CrmOnboardingPageId | null {
  if (pathname.startsWith('/crm/funis')) return 'funis';
  if (pathname.startsWith('/crm/negociacoes')) return 'negociacoes';
  if (pathname.startsWith('/crm/metas')) return 'metas';
  if (pathname.startsWith('/crm/clientes')) return 'clientes';
  return null;
}

export function requiresFunnelBeforeAccess(pathname: string): boolean {
  const page = pathnameToCrmPage(pathname);
  return page !== null && page !== 'funis';
}

export const CRM_FUNNEL_CREATED_EVENT = 'crm-funnel-created';

export function dispatchCrmFunnelCreated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CRM_FUNNEL_CREATED_EVENT));
  }
}
