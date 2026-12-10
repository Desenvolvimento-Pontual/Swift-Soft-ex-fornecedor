import { useEffect, useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';

import { classifyCustomerChurn, churnClassifiedToProfileRisk } from 'api/churn';
import type { Profile360ChurnRisk } from 'api/customerProfile360';
import { openSnackbar } from 'api/snackbar';
import Alert from '@mui/material/Alert';
import ChurnBadge from 'components/crm/customer360/ChurnBadge';
import { churnCardAccent, churnLevelLabel, resolveChurnVisualLevel } from 'components/crm/customer360/churnStyles';
import { isInsufficientChurnStatus } from 'utils/churnIndicators';
import { useRealtime } from 'hooks/useRealtime';
import { formatRelativeTime } from 'utils/relativeTime';
import type { ChurnClassifiedEvent, ChurnClassifyFailedEvent } from 'types/realtimeEvents';

type ChurnRiskCardProps = {
  customerId: string;
  initialRisk: Profile360ChurnRisk | null;
  onRiskChange?: (risk: Profile360ChurnRisk | null) => void;
  onViewDetails?: () => void;
};

export default function ChurnRiskCard({ customerId, initialRisk, onRiskChange, onViewDetails }: ChurnRiskCardProps) {
  const [risk, setRisk] = useState<Profile360ChurnRisk | null>(initialRisk);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setRisk(initialRisk);
  }, [initialRisk]);

  const displayRisk = risk ?? initialRisk;
  const churnLevel = resolveChurnVisualLevel(displayRisk?.status);

  useRealtime('churn:classified', (raw) => {
    const data = raw as ChurnClassifiedEvent;
    if (data.customerId !== customerId) return;
    setLoading(false);
    const next = churnClassifiedToProfileRisk(data);
    setRisk(next);
    onRiskChange?.(next);
    openSnackbar({
      open: true,
      message: 'Classificação de churn concluída.',
      variant: 'alert',
      alert: { color: 'success' }
    } as any);
  });

  useRealtime('churn:classify-failed', (raw) => {
    const data = raw as ChurnClassifyFailedEvent;
    if (data.customerId !== customerId) return;
    setLoading(false);
    openSnackbar({
      open: true,
      message: `Falha na classificação: ${data.error}`,
      variant: 'alert',
      alert: { color: 'error' }
    } as any);
  });

  async function classify() {
    setLoading(true);
    try {
      await classifyCustomerChurn(customerId);
    } catch (err: any) {
      setLoading(false);
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Não foi possível iniciar a classificação.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    }
  }

  const insufficientData = displayRisk ? isInsufficientChurnStatus(displayRisk.status) : false;

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        borderLeft: 4,
        borderLeftColor: churnCardAccent(churnLevel)
      }}
    >
      <CardContent id="profile360-tour-churn-card">
        <Typography variant="overline" color="text.secondary">
          Churn risk
        </Typography>

        {loading ? (
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mt: 2 }}>
            <CircularProgress size={22} />
            <Typography variant="body2" color="text.secondary">
              Classificando...
            </Typography>
          </Stack>
        ) : displayRisk ? (
          <>
            <ChurnBadge
              status={displayRisk.status}
              statusLabel={displayRisk.statusLabel}
              score={displayRisk.score}
              size="medium"
            />
            {displayRisk.calculatedAt && (
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                Atualizado {formatRelativeTime(displayRisk.calculatedAt)}
              </Typography>
            )}
            <Stack id="profile360-tour-churn-actions" direction="row" flexWrap="wrap" gap={0.5} sx={{ mt: 1 }}>
              {onViewDetails && (
                <Button size="small" onClick={onViewDetails}>
                  Ver detalhes
                </Button>
              )}
              <Button size="small" onClick={classify}>
                Reclassificar
              </Button>
            </Stack>
          </>
        ) : (
          <>
            <Typography variant="body1" sx={{ mt: 1 }}>
              {churnLevelLabel('unknown')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Cliente ainda não classificado
            </Typography>
            <Stack id="profile360-tour-churn-actions" direction="row" flexWrap="wrap" gap={0.5} sx={{ mt: 1 }}>
              <Button size="small" onClick={classify}>
                Classificar agora
              </Button>
            </Stack>
          </>
        )}

        {insufficientData && !loading && (
          <Alert severity="info" sx={{ mt: 1.5 }}>
            Cliente com pouco histórico — crie pelo menos 2 negociações concluídas em datas diferentes (de preferência
            com produtos distintos) e clique em Reclassificar para liberar a análise completa.
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
