import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import WarningOutlined from '@ant-design/icons/WarningOutlined';
import CarOutlined from '@ant-design/icons/CarOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';

const KPIS = [
  { label: 'Entregas em rota', value: '42', detail: '8 com previsão de atraso', color: '#1890ff' },
  { label: 'Caminhões disponíveis', value: '17', detail: '5 em manutenção', color: '#52c41a' },
  { label: 'Pré-fechamentos pendentes', value: '9', detail: 'Necessitam aprovação hoje', color: '#faad14' }
];

const ALERTS = [
  { id: 'a1', level: 'warning', text: 'Pedido #10328 com janela de entrega para hoje às 18:00 sem veículo confirmado.' },
  { id: 'a2', level: 'error', text: 'Caminhão TRK-014 parado por falha no sistema de freio.' },
  { id: 'a3', level: 'info', text: '3 pré-fechamentos aguardando confirmação de disponibilidade de frota.' }
];

export default function LogisticsDashboardPage() {
  const theme = useTheme();
  const paperSx = {
    p: 2,
    borderRadius: 2,
    background: theme.palette.mode === 'dark' ? 'rgba(50, 50, 55, 0.85)' : 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(12px)',
    border: `1px solid ${theme.palette.divider}`,
    boxShadow: theme.palette.mode === 'dark' ? '0 2px 12px rgba(0,0,0,0.4)' : '0 2px 12px rgba(0,0,0,0.08)'
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={600} color="text.primary">
          Logística - Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Monitoramento de entregas, disponibilidade de caminhões e alertas de pré-fechamento.
        </Typography>
      </Box>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        {KPIS.map((kpi) => (
          <Grid key={kpi.label} size={{ xs: 12, md: 4 }}>
            <Paper elevation={0} sx={{ ...paperSx, minHeight: 120 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                {kpi.label.toUpperCase()}
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 1, color: kpi.color }}>
                {kpi.value}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {kpi.detail}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper elevation={0} sx={{ ...paperSx, minHeight: 280 }}>
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5 }}>
              Entregas em andamento
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {[
                { id: 'E-1001', cliente: 'Posto Horizonte', status: 'Em rota', eta: '14:30' },
                { id: 'E-1002', cliente: 'Auto Posto União', status: 'Carregando', eta: '15:10' },
                { id: 'E-1003', cliente: 'Rede Diesel Norte', status: 'Aguardando doca', eta: '16:00' }
              ].map((row) => (
                <Box
                  key={row.id}
                  sx={{
                    p: 1.25,
                    borderRadius: 1.5,
                    border: `1px solid ${theme.palette.divider}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 1
                  }}
                >
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {row.id} - {row.cliente}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      ETA: {row.eta}
                    </Typography>
                  </Box>
                  <Chip size="small" icon={<CarOutlined />} label={row.status} />
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper elevation={0} sx={{ ...paperSx, minHeight: 280 }}>
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5 }}>
              Alertas de pré-fechamento
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {ALERTS.map((a) => (
                <Box key={a.id} sx={{ p: 1.25, borderRadius: 1.5, border: `1px dashed ${theme.palette.divider}` }}>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    {a.level !== 'info' ? <WarningOutlined /> : <CheckCircleOutlined />}
                    {a.text}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

