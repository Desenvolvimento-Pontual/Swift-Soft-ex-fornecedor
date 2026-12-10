import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';

import type { CrmGoal } from 'api/crmGoals';
import type { Profile360Customer } from 'api/customerProfile360';
import EmptyState from 'components/crm/customer360/EmptyState';
import { formatDateOnlyBR } from 'utils/date';

type Profile360GoalsTabProps = {
  goals: CrmGoal[];
  customer: Profile360Customer;
};

function GoalCard({ goal }: { goal: CrmGoal }) {
  const target = goal.targetValue ?? 0;
  const progress = 0;

  return (
    <Box sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { border: 0 } }}>
      <Typography variant="body2" fontWeight={600}>
        {goal.name || goal.metricKey}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Meta: {target.toLocaleString('pt-BR')} · {formatDateOnlyBR(goal.periodStart)} – {formatDateOnlyBR(goal.periodEnd)}
      </Typography>
      <LinearProgress variant="determinate" value={progress} sx={{ mt: 1, height: 6, borderRadius: 1 }} />
      <Typography variant="caption" color="text.secondary">
        Progresso real — em breve
      </Typography>
    </Box>
  );
}

export default function Profile360GoalsTab({ goals, customer }: Profile360GoalsTabProps) {
  const segment = customer.segment?.trim();

  const segmentGoals = goals.filter(
    (g) => g.scopeType === 'SEGMENT' && segment && (g.scopeRef || '').toLowerCase() === segment.toLowerCase()
  );
  const contextGoals = goals.filter((g) => g.scopeType !== 'SEGMENT' || !segmentGoals.includes(g));

  if (!goals.length) {
    return <EmptyState title="Nenhuma meta vigente aplicável" description="Metas retornadas pelo perfil 360 para contexto comercial." />;
  }

  return (
    <Grid container spacing={2}>
      {contextGoals.length > 0 && (
        <Grid size={{ xs: 12, md: 6 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Metas do contexto comercial
              </Typography>
              <Stack>{contextGoals.map((g) => <GoalCard key={g.id} goal={g} />)}</Stack>
            </CardContent>
          </Card>
        </Grid>
      )}
      {segmentGoals.length > 0 && (
        <Grid size={{ xs: 12, md: 6 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Metas do segmento {segment ? `(${segment})` : ''}
              </Typography>
              <Stack>{segmentGoals.map((g) => <GoalCard key={g.id} goal={g} />)}</Stack>
            </CardContent>
          </Card>
        </Grid>
      )}
    </Grid>
  );
}
