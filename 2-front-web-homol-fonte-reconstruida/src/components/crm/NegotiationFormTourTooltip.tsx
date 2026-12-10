import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { TooltipRenderProps } from 'react-joyride';

import { useNegotiationFormTourGate } from 'components/crm/negotiationFormTourGate';

type Props = TooltipRenderProps;

function resolveBlockMessage(
  index: number,
  gate: ReturnType<typeof useNegotiationFormTourGate>
): string | null {
  const {
    customerStepIndex,
    funnelStepIndex,
    ownerStepIndex,
    hasCustomer,
    hasFunnelAndStage,
    hasOwner,
    createClientOpen
  } = gate;

  if (index === customerStepIndex && !hasCustomer) {
    return createClientOpen
      ? 'Salve o novo cliente no formulário para habilitar "Próximo".'
      : 'Selecione um cliente na lista (ou abra "Cadastrar novo") para continuar.';
  }

  if (index === funnelStepIndex && !hasFunnelAndStage) {
    return 'Selecione o funil e a etapa para continuar.';
  }

  if (index === ownerStepIndex && !hasOwner) {
    return 'Selecione o vendedor ou responsável para continuar.';
  }

  return null;
}

export default function NegotiationFormTourTooltip({
  backProps,
  continuous,
  index,
  primaryProps,
  skipProps,
  step,
  tooltipProps
}: Props) {
  const gate = useNegotiationFormTourGate();
  const blockMessage = resolveBlockMessage(index, gate);
  const disablePrimary = blockMessage != null;

  const { onClick: onPrimaryClick, title: primaryTitle, ...primaryRest } = primaryProps;

  return (
    <Box
      {...tooltipProps}
      sx={{
        p: 2,
        maxWidth: 420,
        bgcolor: 'background.paper',
        borderRadius: 1,
        boxShadow: 6
      }}
    >
      {step.title != null && step.title !== '' && (
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
          {step.title}
        </Typography>
      )}

      {step.content != null && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, whiteSpace: 'pre-line' }}>
          {step.content}
        </Typography>
      )}

      {blockMessage && (
        <Typography variant="caption" color="warning.main" display="block" sx={{ mb: 1.5 }}>
          {blockMessage}
        </Typography>
      )}

      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
        <Button size="small" color="inherit" sx={{ textTransform: 'none', minWidth: 0 }} {...skipProps}>
          {skipProps.title}
        </Button>

        <Stack direction="row" spacing={1}>
          {index > 0 && (
            <Button size="small" color="inherit" sx={{ textTransform: 'none' }} {...backProps}>
              {backProps.title}
            </Button>
          )}
          {continuous && (
            <Button
              size="small"
              variant="contained"
              sx={{ textTransform: 'none' }}
              {...primaryRest}
              disabled={disablePrimary}
              onClick={disablePrimary ? undefined : onPrimaryClick}
            >
              {primaryTitle}
            </Button>
          )}
        </Stack>
      </Stack>
    </Box>
  );
}
