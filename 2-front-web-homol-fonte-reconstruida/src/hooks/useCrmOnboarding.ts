import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useSWR from 'swr';

import { listFunnels } from 'api/funnels';
import useAuth from 'hooks/useAuth';
import {
  CRM_FUNIS_PATH,
  CRM_FUNNEL_CREATED_EVENT,
  CRM_NEGOCIACOES_PATH,
  isCrmOnboardingPageDone,
  markCrmOnboardingPageDone,
  pathnameToCrmPage,
  readCrmOnboardingProgress,
  requiresFunnelBeforeAccess,
  type CrmOnboardingPageId
} from 'utils/crmOnboarding';

async function fetchHasFunnel() {
  const res = await listFunnels();
  return (res.data ?? []).length > 0;
}

export default function useCrmOnboarding() {
  const { user } = useAuth();
  const userId = user?.id ?? user?.email;
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const page = pathnameToCrmPage(pathname);

  const { data: hasFunnel, isLoading: funnelsLoading, mutate: refreshFunnels } = useSWR(
    userId ? ['crm-onboarding-funnels', userId] : null,
    fetchHasFunnel,
    { revalidateOnFocus: true }
  );

  const [progress, setProgress] = useState(() => readCrmOnboardingProgress(userId));

  useEffect(() => {
    setProgress(readCrmOnboardingProgress(userId));
  }, [userId]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key?.startsWith('crm-onboarding:')) {
        setProgress(readCrmOnboardingProgress(userId));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [userId]);

  useEffect(() => {
    const onCreated = () => {
      void refreshFunnels();
    };
    window.addEventListener(CRM_FUNNEL_CREATED_EVENT, onCreated);
    return () => window.removeEventListener(CRM_FUNNEL_CREATED_EVENT, onCreated);
  }, [refreshFunnels]);

  useEffect(() => {
    if (funnelsLoading || hasFunnel !== false || !requiresFunnelBeforeAccess(pathname)) return;
    navigate(CRM_FUNIS_PATH, { replace: true, state: { crmOnboardingRedirectFrom: pathname } });
  }, [funnelsLoading, hasFunnel, pathname, navigate]);

  const markTourDone = useCallback(
    (tourPage: CrmOnboardingPageId) => {
      markCrmOnboardingPageDone(userId, tourPage);
      setProgress(readCrmOnboardingProgress(userId));
    },
    [userId]
  );

  const shouldRunTour = useCallback(
    (tourPage: CrmOnboardingPageId) => {
      if (!userId || funnelsLoading) return false;
      if (isCrmOnboardingPageDone(userId, tourPage)) return false;
      if (tourPage === 'negociacoes' && !hasFunnel) return false;
      if (tourPage !== 'funis' && !hasFunnel) return false;
      return true;
    },
    [userId, funnelsLoading, hasFunnel]
  );

  const onFunnelCreated = useCallback(() => {
    void refreshFunnels();
  }, [refreshFunnels]);

  const goToNegociacoes = useCallback(() => {
    navigate(CRM_NEGOCIACOES_PATH);
  }, [navigate]);

  return {
    page,
    hasFunnel: hasFunnel ?? false,
    funnelsLoading,
    progress,
    markTourDone,
    shouldRunTour,
    onFunnelCreated,
    goToNegociacoes,
    refreshFunnels
  };
}
