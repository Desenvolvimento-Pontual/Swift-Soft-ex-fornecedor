import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';

import CrmPageTour from 'components/crm/CrmPageTour';
import useCrmOnboarding from 'hooks/useCrmOnboarding';
import { requiresFunnelBeforeAccess } from 'utils/crmOnboarding';
import type { CrmOnboardingPageId } from 'utils/crmOnboarding';

type Props = {
  page: CrmOnboardingPageId;
  children: ReactNode;
};

export default function CrmOnboardingBoundary({ page, children }: Props) {
  const { pathname } = useLocation();
  const { funnelsLoading, hasFunnel } = useCrmOnboarding();

  const mustRedirect = !funnelsLoading && !hasFunnel && requiresFunnelBeforeAccess(pathname);

  if (funnelsLoading || (mustRedirect && page !== 'funis')) {
    return (
      <Box sx={{ width: '100%', py: 4 }}>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <>
      {children}
      <CrmPageTour page={page} />
    </>
  );
}
