import { createContext, useContext } from 'react';

import {
  NEGOTIATION_TOUR_CUSTOMER_STEP_INDEX,
  NEGOTIATION_TOUR_FUNNEL_STEP_INDEX,
  NEGOTIATION_TOUR_OWNER_STEP_INDEX
} from 'constants/negotiationFormOnboardingSteps';

export type NegotiationFormTourGate = {
  hasCustomer: boolean;
  hasFunnelAndStage: boolean;
  hasOwner: boolean;
  createClientOpen: boolean;
  customerStepIndex: number;
  funnelStepIndex: number;
  ownerStepIndex: number;
};

const defaultGate: NegotiationFormTourGate = {
  hasCustomer: false,
  hasFunnelAndStage: false,
  hasOwner: false,
  createClientOpen: false,
  customerStepIndex: NEGOTIATION_TOUR_CUSTOMER_STEP_INDEX,
  funnelStepIndex: NEGOTIATION_TOUR_FUNNEL_STEP_INDEX,
  ownerStepIndex: NEGOTIATION_TOUR_OWNER_STEP_INDEX
};

export const NegotiationFormTourGateContext = createContext<NegotiationFormTourGate>(defaultGate);

export function useNegotiationFormTourGate() {
  return useContext(NegotiationFormTourGateContext);
}
