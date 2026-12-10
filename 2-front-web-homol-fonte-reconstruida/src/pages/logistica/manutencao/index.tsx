import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import ToolOutlined from '@ant-design/icons/ToolOutlined';
import AlertOutlined from '@ant-design/icons/AlertOutlined';

const TRUCKS = [
  { id: 'TRK-014', tipo: 'Corretiva', motivo: 'Sistema de freio', previsao: '20/03/2026', status: 'Parado' },
  { id: 'TRK-022', tipo: 'Preventiva', motivo: 'Troca de óleo e filtros', previsao: '21/03/2026', status: 'Agendado' },
  { id: 'TRK-031', tipo: 'Corretiva', motivo: 'Pneu estourado', previsao: '19/03/2026', status: 'Em manutenção' },
  { id: 'TRK-040', tipo: 'Preventiva', motivo: 'Revisão de 10.000 km', previsao: '24/03/2026', status: 'Agendado' }
];

export default function LogisticsMaintenancePage() {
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
          Logística - Manutenção de Caminhões
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Controle de caminhões com defeito e manutenção preventiva.
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <Paper elevation={0} sx={paperSx}>
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5 }}>
              Painel de manutenção
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {TRUCKS.map((truck) => (
                <Box
                  key={truck.id}
                  sx={{
                    p: 1.25,
                    borderRadius: 1.5,
                    border: `1px solid ${theme.palette.divider}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {truck.id} - {truck.motivo}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Tipo: {truck.tipo} • Previsão: {truck.previsao}
                    </Typography>
                  </Box>
                  <Chip
                    size="small"
                    icon={truck.tipo === 'Preventiva' ? <ToolOutlined /> : <AlertOutlined />}
                    label={truck.status}
                    color={truck.status === 'Parado' ? 'error' : truck.status === 'Em manutenção' ? 'warning' : 'primary'}
                    variant="outlined"
                  />
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

