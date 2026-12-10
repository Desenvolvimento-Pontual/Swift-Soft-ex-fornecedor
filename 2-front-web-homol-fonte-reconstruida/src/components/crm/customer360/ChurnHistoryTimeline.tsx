import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { getCustomerChurnHistory, type ChurnHistoryResponse } from 'api/churnTrends';
import { formatRelativeTime } from 'utils/relativeTime';
import ChurnBadge from 'components/crm/customer360/ChurnBadge';

type Props = {
  customerId: string;
};

export default function ChurnHistoryTimeline({ customerId }: Props) {
  const [data, setData] = useState<ChurnHistoryResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getCustomerChurnHistory(customerId, { limit: 30 })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {
        if (!cancelled) setData(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [customerId]);

  const items = data?.data ?? [];

  if (loading) return <LinearProgress />;
  if (!data || items.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        Nenhuma classificação registrada ainda.
      </Typography>
    );
  }

  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
        {data.summary.total} classificação(ões) · {data.summary.transitionsCount} transição(ões)
        {data.summary.firstClassifiedAt && data.summary.lastStatus
          ? ` · De ${data.summary.firstStatus} → Hoje: ${data.summary.lastStatus}`
          : ''}
      </Typography>
      <Stack spacing={1}>
        {items.map((item) => (
          <Box
            key={item.id}
            sx={{
              p: 1.25,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <ChurnBadge status={item.status} statusLabel={item.statusLabel} score={item.score} />
                {item.changedFrom && (
                  <Chip size="small" color="warning" label={`mudou de ${item.changedFrom}`} variant="outlined" />
                )}
              </Stack>
              <Typography variant="caption" color="text.secondary">
                {formatRelativeTime(item.executedAt ?? item.executionFinishedAt)}
              </Typography>
            </Stack>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}
