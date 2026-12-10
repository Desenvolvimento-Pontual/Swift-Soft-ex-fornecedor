import { useMemo, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import type { Profile360ChurnRisk } from 'api/customerProfile360';
import ChurnBadge from 'components/crm/customer360/ChurnBadge';
import ChurnHistoryTimeline from 'components/crm/customer360/ChurnHistoryTimeline';
import { formatRelativeTime } from 'utils/relativeTime';
import {
  CHURN_INDICATOR_ORDER,
  getChurnInsightMessage,
  getIndicatorDisplay,
  parseChurnIndicators
} from 'utils/churnIndicators';

type ChurnDetailsDialogProps = {
  open: boolean;
  onClose: () => void;
  churn: Profile360ChurnRisk | null;
  /** Quando informado, habilita a aba "Histórico" que consulta /churn/customer/:id/history. */
  customerId?: string;
};

function IndicatorRow({ churn, indicatorKey }: { churn: Profile360ChurnRisk; indicatorKey: (typeof CHURN_INDICATOR_ORDER)[number] }) {
  const indicators = parseChurnIndicators(churn);
  const row = indicators[indicatorKey];
  const { meta, stateMeta, metricLabel } = getIndicatorDisplay(indicatorKey, row);

  return (
    <Box
      sx={{
        py: 1.5,
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-child': { borderBottom: 0 }
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600}>
            {meta.icon} {meta.label}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            {meta.subtitle}
          </Typography>
          {metricLabel && (
            <Typography variant="body2" fontWeight={600} sx={{ mt: 0.75 }}>
              {metricLabel}
            </Typography>
          )}
        </Box>
        <Chip
          size="small"
          label={`${stateMeta.dot} ${stateMeta.label}`}
          color={stateMeta.chipColor}
          variant={stateMeta.chipColor === 'default' ? 'outlined' : 'filled'}
          sx={{ flexShrink: 0, maxWidth: '48%' }}
        />
      </Stack>
    </Box>
  );
}

export default function ChurnDetailsDialog({ open, onClose, churn, customerId }: ChurnDetailsDialogProps) {
  const [tab, setTab] = useState<'current' | 'history'>('current');
  const indicators = useMemo(() => parseChurnIndicators(churn), [churn]);
  const insightMessage = useMemo(() => getChurnInsightMessage(churn?.status, indicators), [churn?.status, indicators]);
  const technicalJson = useMemo(() => {
    const payload = churn?.indicators ?? churn?.reasons;
    if (!payload || Array.isArray(payload)) return null;
    try {
      return JSON.stringify(payload, null, 2);
    } catch {
      return null;
    }
  }, [churn]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Risco de churn</DialogTitle>
      <DialogContent dividers>
        {customerId && (
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
            <Tab value="current" label="Atual" />
            <Tab value="history" label="Histórico" />
          </Tabs>
        )}

        {tab === 'history' && customerId ? (
          <ChurnHistoryTimeline customerId={customerId} />
        ) : churn ? (
          <Box>
            <ChurnBadge status={churn.status} statusLabel={churn.statusLabel} score={churn.score} size="medium" />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {churn.calculatedAt ? `Atualizado ${formatRelativeTime(churn.calculatedAt)}` : 'Sem data de atualização'}
              {churn.ruleVersion != null ? ` · Regra v${churn.ruleVersion}` : ''}
            </Typography>

            {insightMessage && (
              <Alert severity="info" sx={{ mt: 2 }}>
                {insightMessage}
              </Alert>
            )}

            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" fontWeight={600} gutterBottom>
              Indicadores
            </Typography>

            <Box>
              {CHURN_INDICATOR_ORDER.map((key) => (
                <IndicatorRow key={key} churn={churn} indicatorKey={key} />
              ))}
            </Box>

            {technicalJson && (
              <Box component="details" sx={{ mt: 2 }}>
                <Typography
                  component="summary"
                  variant="caption"
                  color="text.secondary"
                  sx={{ cursor: 'pointer', userSelect: 'none', '&:hover': { color: 'text.primary' } }}
                >
                  Ver dados técnicos
                </Typography>
                <Box
                  component="pre"
                  sx={{
                    mt: 1,
                    p: 1.5,
                    borderRadius: 1,
                    bgcolor: 'action.hover',
                    fontSize: 11,
                    overflow: 'auto',
                    maxHeight: 240,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    fontFamily: 'monospace'
                  }}
                >
                  {technicalJson}
                </Box>
              </Box>
            )}
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Cliente ainda não classificado pelo módulo de churn.
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fechar</Button>
      </DialogActions>
    </Dialog>
  );
}
