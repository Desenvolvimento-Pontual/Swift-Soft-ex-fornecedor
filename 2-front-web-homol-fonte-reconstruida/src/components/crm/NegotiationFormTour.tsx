import { useCallback, useEffect, useMemo, useState } from 'react';
import { ACTIONS, STATUS, useJoyride, type ButtonType, type EventData, type TooltipRenderProps } from 'react-joyride';
import { useTheme } from '@mui/material/styles';

import NegotiationFormTourTooltip from 'components/crm/NegotiationFormTourTooltip';
import { useNegotiationFormTourGate } from 'components/crm/negotiationFormTourGate';
import {
  NEGOTIATION_FORM_TOUR_LOCALE,
  NEGOTIATION_TOUR_CREATE_CLIENT_TARGET,
  NEGOTIATION_TOUR_CUSTOMER_STEP_INDEX,
  NEGOTIATION_TOUR_OWNER_STEP_INDEX,
  negotiationFormTourSteps,
  type NegotiationFormTourStepData
} from 'constants/negotiationFormOnboardingSteps';
import useAuth from 'hooks/useAuth';
import { isNegotiationFormTourDone, markNegotiationFormTourDone } from 'utils/negotiationFormOnboarding';

export type NegotiationFormStepKey = 0 | 1 | 2 | 3;

type Props = {
  dialogOpen: boolean;
  mode: 'create' | 'edit';
  onFormStepChange: (step: NegotiationFormStepKey) => void;
};

function resolveFormStep(data: NegotiationFormTourStepData | undefined): NegotiationFormStepKey | undefined {
  const n = data?.formStep;
  if (n === 0 || n === 1 || n === 2 || n === 3) return n;
  return undefined;
}

export default function NegotiationFormTour({ dialogOpen, mode, onFormStepChange }: Props) {
  const theme = useTheme();
  const { user } = useAuth();
  const gate = useNegotiationFormTourGate();
  const [run, setRun] = useState(false);
  const [layoutTick, setLayoutTick] = useState(0);
  const [tooltipEpoch, setTooltipEpoch] = useState(0);

  const shouldOfferTour = mode === 'create' && !isNegotiationFormTourDone(user?.id);

  useEffect(() => {
    setTooltipEpoch((n) => n + 1);
  }, [gate.hasCustomer, gate.hasFunnelAndStage, gate.hasOwner, gate.createClientOpen]);

  const steps = useMemo(() => {
    return negotiationFormTourSteps.map((step, index) => {
      if (index !== NEGOTIATION_TOUR_CUSTOMER_STEP_INDEX) return step;

      if (gate.createClientOpen) {
        const base = typeof step.content === 'string' ? step.content : '';
        return {
          ...step,
          target: NEGOTIATION_TOUR_CREATE_CLIENT_TARGET,
          placement: 'left' as const,
          title: 'Cadastrar novo cliente',
          content: `${base}\n\nPreencha todos os dados e clique em salvar no formulário. O cliente será vinculado à negociação automaticamente.`,
          spotlightPadding: 16,
          disableOverlay: false
        };
      }

      return step;
    });
  }, [gate.createClientOpen, layoutTick]);

  const renderTooltip = useCallback(
    (props: TooltipRenderProps) => <NegotiationFormTourTooltip key={tooltipEpoch} {...props} />,
    [tooltipEpoch]
  );

  const joyrideOptions = useMemo(
    () => ({
      primaryColor: theme.palette.primary.main,
      textColor: theme.palette.text.primary,
      overlayColor: theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.78)' : 'rgba(0,0,0,0.55)',
      overlayClickAction: false as const,
      showProgress: true,
      zIndex: theme.zIndex.modal + 20,
      buttons: ['back', 'skip', 'primary'] as ButtonType[]
    }),
    [theme]
  );

  const handleEvent = useCallback(
    (data: EventData) => {
      const { index, type, status } = data;
      const stepData = data.step?.data as NegotiationFormTourStepData | undefined;
      const nextFormStep = resolveFormStep(stepData);

      if (type === 'step:before' && nextFormStep != null) {
        onFormStepChange(nextFormStep);
      }

      if (type === 'step:after' && data.action === ACTIONS.NEXT) {
        const completedStep = index ?? 0;
        if (completedStep === NEGOTIATION_TOUR_OWNER_STEP_INDEX) {
          onFormStepChange(3);
        }
      }

      if (type !== 'tour:end') return;
      if (status !== STATUS.FINISHED && status !== STATUS.SKIPPED) return;

      setRun(false);
      markNegotiationFormTourDone(user?.id);
    },
    [onFormStepChange, user?.id]
  );

  const { Tour } = useJoyride({
    steps,
    run,
    continuous: true,
    scrollToFirstStep: true,
    locale: NEGOTIATION_FORM_TOUR_LOCALE,
    tooltipComponent: renderTooltip,
    options: joyrideOptions,
    styles: {
      tooltip: {
        padding: 0,
        borderRadius: 8,
        fontFamily: theme.typography.fontFamily
      },
      tooltipContainer: {
        textAlign: 'left'
      },
      spotlight: {
        borderRadius: 8
      }
    },
    onEvent: handleEvent
  });

  useEffect(() => {
    if (!gate.createClientOpen && !gate.hasCustomer && !gate.hasOwner) return;

    const t1 = window.setTimeout(() => setLayoutTick((n) => n + 1), 80);
    const t2 = window.setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 200);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [gate.createClientOpen, gate.hasCustomer, gate.hasOwner]);

  useEffect(() => {
    if (!dialogOpen || !shouldOfferTour) {
      setRun(false);
      return;
    }

    const timer = window.setTimeout(() => {
      const firstTarget = negotiationFormTourSteps[0]?.target;
      if (typeof firstTarget === 'string' && !document.querySelector(firstTarget)) {
        return;
      }
      setRun(true);
    }, 700);

    return () => window.clearTimeout(timer);
  }, [dialogOpen, shouldOfferTour]);

  if (!shouldOfferTour) return null;

  return Tour;
}
