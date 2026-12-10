import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { STATUS, useJoyride, type ButtonType, type EventData, type Step } from 'react-joyride';
import { useTheme } from '@mui/material/styles';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';

import {
  CRM_TOUR_LOCALE,
  clientesTourSteps,
  getFunisTourSteps,
  metasTourSteps,
  negociacoesTourSteps
} from 'constants/crmOnboardingSteps';
import useCrmOnboarding from 'hooks/useCrmOnboarding';
import type { CrmOnboardingPageId } from 'utils/crmOnboarding';

type Props = {
  page: CrmOnboardingPageId;
};

export default function CrmPageTour({ page }: Props) {
  const theme = useTheme();
  const location = useLocation();
  const redirectFrom = (location.state as { crmOnboardingRedirectFrom?: string } | null)?.crmOnboardingRedirectFrom;

  const { hasFunnel, funnelsLoading, markTourDone, shouldRunTour, goToNegociacoes } = useCrmOnboarding();

  const [run, setRun] = useState(false);
  const [redirectSnackbar, setRedirectSnackbar] = useState(false);
  const [postFunnelSnackbar, setPostFunnelSnackbar] = useState(false);
  const hadFunnelRef = useRef(hasFunnel);

  const steps: Step[] = useMemo(() => {
    switch (page) {
      case 'funis':
        return getFunisTourSteps(hasFunnel);
      case 'negociacoes':
        return negociacoesTourSteps;
      case 'metas':
        return metasTourSteps;
      case 'clientes':
        return clientesTourSteps;
      default:
        return [];
    }
  }, [page, hasFunnel]);

  const handleEvent = useCallback(
    (data: EventData) => {
      if (data.type !== 'tour:end') return;
      if (data.status !== STATUS.FINISHED && data.status !== STATUS.SKIPPED) return;

      setRun(false);
      markTourDone(page);
      if (page === 'funis' && hasFunnel) {
        setPostFunnelSnackbar(true);
      }
    },
    [hasFunnel, markTourDone, page]
  );

  const joyrideOptions = useMemo(
    () => ({
      primaryColor: theme.palette.primary.main,
      textColor: theme.palette.text.primary,
      overlayColor: theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.72)' : 'rgba(0,0,0,0.5)',
      overlayClickAction: false as const,
      showProgress: true,
      buttons: ['back', 'skip', 'primary'] as ButtonType[]
    }),
    [theme]
  );

  const { Tour } = useJoyride({
    steps,
    run,
    continuous: true,
    scrollToFirstStep: true,
    locale: CRM_TOUR_LOCALE,
    options: joyrideOptions,
    styles: {
      tooltip: {
        borderRadius: 8,
        fontFamily: theme.typography.fontFamily
      },
      buttonPrimary: {
        backgroundColor: theme.palette.primary.main,
        borderRadius: 6
      },
      buttonBack: {
        color: theme.palette.text.secondary
      }
    },
    onEvent: handleEvent
  });

  useEffect(() => {
    if (funnelsLoading || steps.length === 0) return;
    if (!shouldRunTour(page)) return;

    const timer = window.setTimeout(() => {
      const firstTarget = steps[0]?.target;
      if (typeof firstTarget === 'string' && !document.querySelector(firstTarget)) {
        return;
      }
      setRun(true);
    }, 600);

    return () => window.clearTimeout(timer);
  }, [funnelsLoading, page, shouldRunTour, steps]);

  useEffect(() => {
    if (page === 'funis' && redirectFrom) {
      setRedirectSnackbar(true);
    }
  }, [page, redirectFrom]);

  useEffect(() => {
    if (page === 'funis' && !hadFunnelRef.current && hasFunnel) {
      setPostFunnelSnackbar(true);
    }
    hadFunnelRef.current = hasFunnel;
  }, [hasFunnel, page]);

  if (steps.length === 0) return null;

  return (
    <>
      {Tour}

      <Snackbar
        open={postFunnelSnackbar}
        autoHideDuration={12000}
        onClose={() => setPostFunnelSnackbar(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="success"
          onClose={() => setPostFunnelSnackbar(false)}
          action={
            <Button color="inherit" size="small" onClick={goToNegociacoes}>
              Ir para Negociações
            </Button>
          }
          sx={{ width: '100%' }}
        >
          Funil criado! Agora você pode cadastrar negociações.
        </Alert>
      </Snackbar>

      <Snackbar
        open={redirectSnackbar}
        autoHideDuration={8000}
        onClose={() => setRedirectSnackbar(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="info" onClose={() => setRedirectSnackbar(false)} sx={{ width: '100%' }}>
          Crie um funil de vendas antes de usar as outras áreas do CRM. Você foi direcionado para Funis.
        </Alert>
      </Snackbar>
    </>
  );
}
