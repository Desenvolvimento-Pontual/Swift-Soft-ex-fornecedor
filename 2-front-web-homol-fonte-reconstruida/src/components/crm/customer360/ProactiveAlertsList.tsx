import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import WarningOutlined from '@ant-design/icons/WarningOutlined';

import { type ProactiveAlert, severityToColor } from 'api/salesProactive';
import { formatRelativeTime } from 'utils/relativeTime';

type Props = {
  alerts: ProactiveAlert[];
  onAlertClick?: (alert: ProactiveAlert) => void;
};

function alertKeyLabel(key: string): string {
  switch (key) {
    case 'commercial.no_repurchase':
      return 'Sem recompra';
    case 'commercial.stale_negotiation':
      return 'Negociação parada';
    case 'commercial.follow_up_needed':
      return 'Follow-up';
    case 'commercial.volume_drop':
      return 'Queda de volume';
    case 'churn.risk':
      return 'Churn risco';
    case 'churn.attention':
      return 'Churn atenção';
    default:
      return key;
  }
}

export default function ProactiveAlertsList({ alerts, onAlertClick }: Props) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
          <WarningOutlined style={{ color: '#fa8c16' }} />
          <Typography variant="subtitle1" fontWeight={600}>
            Alertas ({alerts.length})
          </Typography>
        </Stack>
        {alerts.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Nenhum alerta no período.
          </Typography>
        ) : (
          <Stack spacing={1}>
            {alerts.map((a, i) => (
              <Alert
                key={`${a.key}-${i}`}
                severity={severityToColor(a.severity)}
                onClick={onAlertClick ? () => onAlertClick(a) : undefined}
                sx={{ cursor: onAlertClick ? 'pointer' : 'default' }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2">{a.message}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatRelativeTime(a.detectedAt)}
                    </Typography>
                  </Box>
                  <Chip size="small" variant="outlined" label={alertKeyLabel(a.key)} />
                </Box>
              </Alert>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}
