import { useCallback, useEffect, useMemo, useState } from 'react';
import { STATUS, useJoyride, type ButtonType, type EventData } from 'react-joyride';
import { useTheme } from '@mui/material/styles';

import {
  CUSTOMER_360_TOUR_LOCALE,
  customer360TourSteps,
  type Customer360TourStepData
} from 'constants/customer360OnboardingSteps';
import useAuth from 'hooks/useAuth';
import { isCustomer360TourDone, markCustomer360TourDone } from 'utils/customer360Onboarding';

type Props = {
  /** Só inicia o tour quando o perfil carregou e os alvos existem no DOM. */
  pageReady: boolean;
  onTabChange: (tab: number) => void;
};

function resolveTab(data: Customer360TourStepData | undefined): number | undefined {
  const n = data?.tab;
  if (typeof n === 'number' && n >= 0 && n <= 4) return n;
  return undefined;
}

export default function CustomerProfile360Tour({ pageReady, onTabChange }: Props) {
  const theme = useTheme();
  const { user } = useAuth();
  const userId = user?.id ?? user?.email;
  const [run, setRun] = useState(false);

  const shouldOfferTour = pageReady && !isCustomer360TourDone(userId);

  const handleEvent = useCallback(
    (data: EventData) => {
      const { type, status } = data;
      const stepData = data.step?.data as Customer360TourStepData | undefined;
      const nextTab = resolveTab(stepData);

      if (type === 'step:before' && nextTab != null) {
        onTabChange(nextTab);
        window.setTimeout(() => window.dispatchEvent(new Event('resize')), 220);
      }

      if (type !== 'tour:end') return;
      if (status !== STATUS.FINISHED && status !== STATUS.SKIPPED) return;

      setRun(false);
      markCustomer360TourDone(userId);
    },
    [onTabChange, userId]
  );

  const joyrideOptions = useMemo(
    () => ({
      primaryColor: theme.palette.primary.main,
      textColor: theme.palette.text.primary,
      overlayColor: theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.78)' : 'rgba(0,0,0,0.55)',
      overlayClickAction: false as const,
      showProgress: true,
      zIndex: theme.zIndex.modal + 10,
      buttons: ['back', 'skip', 'primary'] as ButtonType[]
    }),
    [theme]
  );

  const { Tour } = useJoyride({
    steps: customer360TourSteps,
    run,
    continuous: true,
    scrollToFirstStep: true,
    locale: CUSTOMER_360_TOUR_LOCALE,
    options: joyrideOptions,
    styles: {
      tooltip: {
        borderRadius: 8,
        fontFamily: theme.typography.fontFamily,
        maxWidth: 420
      },
      buttonPrimary: {
        backgroundColor: theme.palette.primary.main,
        borderRadius: 6
      },
      buttonBack: {
        color: theme.palette.text.secondary
      },
      spotlight: {
        borderRadius: 8
      }
    },
    onEvent: handleEvent
  });

  useEffect(() => {
    if (!shouldOfferTour) {
      setRun(false);
      return;
    }

    const timer = window.setTimeout(() => {
      const firstTarget = customer360TourSteps[0]?.target;
      if (typeof firstTarget === 'string' && !document.querySelector(firstTarget)) {
        return;
      }
      setRun(true);
    }, 700);

    return () => window.clearTimeout(timer);
  }, [shouldOfferTour]);

  if (!shouldOfferTour) return null;

  return Tour;
}
