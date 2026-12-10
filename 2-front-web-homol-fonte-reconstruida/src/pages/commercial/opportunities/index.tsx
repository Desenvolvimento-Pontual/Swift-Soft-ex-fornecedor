import { Link as RouterLink } from 'react-router-dom';
import useSWR from 'swr';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { getOpportunityRanking } from 'api/salesProactive';

export default function OpportunitiesPage() {
  const { data, isLoading } = useSWR('opportunities', () => getOpportunityRanking(50));

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={600}>
          Top oportunidades
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Ranking de clientes com maior potencial de expansão/retenção, calculado por regras determinísticas.
        </Typography>
      </Box>

      {isLoading && <LinearProgress sx={{ mb: 2 }} />}

      {data && data.length === 0 && <Alert severity="info">Nenhuma oportunidade prioritária no momento.</Alert>}

      <Stack spacing={1}>
        {(data ?? []).map((row, i) => (
          <Card key={row.customerId} variant="outlined">
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={2}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {i + 1}. <RouterLink to={`/crm/clientes/${row.customerId}/360`}>{row.customerName}</RouterLink>
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 0.5 }}>
                    {row.churnStatus && <Chip size="small" variant="outlined" label={`Churn: ${row.churnStatus}`} />}
                    <Chip
                      size="small"
                      variant="outlined"
                      label={`Receita 90d: ${row.recentRevenueBrl.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`}
                    />
                    {row.daysSinceLastPurchase != null && (
                      <Chip size="small" variant="outlined" label={`Última compra: ${row.daysSinceLastPurchase}d atrás`} />
                    )}
                  </Stack>
                  <Box component="ul" sx={{ mt: 1, mb: 0, pl: 2 }}>
                    {row.reasons.map((r, j) => (
                      <Typography component="li" variant="caption" color="text.secondary" key={j}>
                        {r}
                      </Typography>
                    ))}
                  </Box>
                </Box>
                <Chip color="primary" label={`Score ${row.score}`} />
                <Button size="small" variant="outlined" component={RouterLink} to={`/crm/clientes/${row.customerId}/360`}>
                  Abrir 360
                </Button>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
