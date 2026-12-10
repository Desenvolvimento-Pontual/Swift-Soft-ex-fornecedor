import { useState } from 'react';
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
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import { getFollowUpSuggestions, severityToColor } from 'api/salesProactive';

export default function FollowUpsPage() {
  const [showAll, setShowAll] = useState(false);

  const { data, isLoading } = useSWR(['follow-ups', showAll], () => getFollowUpSuggestions({ all: showAll, limit: 100 }));

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }} flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" fontWeight={600}>
            Follow-ups
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Tarefas geradas pelo motor de alertas comerciais, priorizadas por urgência.
          </Typography>
        </Box>
        <FormControlLabel
          control={<Switch checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />}
          label="Ver do time inteiro"
        />
      </Stack>

      {isLoading && <LinearProgress sx={{ mb: 2 }} />}

      {data && data.length === 0 && (
        <Alert severity="success">
          Sem follow-ups pendentes. {showAll ? 'Bom trabalho, time!' : 'Bom trabalho — sem pendências.'}
        </Alert>
      )}

      {data && data.length > 0 && (
        <Card variant="outlined">
          <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Prioridade</TableCell>
                  <TableCell>Cliente</TableCell>
                  <TableCell>Ação</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell align="right">Atraso</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((row) => (
                  <TableRow key={row.taskId} hover>
                    <TableCell>
                      <Chip size="small" color={severityToColor(row.priority)} label={row.priority} variant="filled" />
                    </TableCell>
                    <TableCell>
                      {row.customerId ? (
                        <Button size="small" component={RouterLink} to={`/crm/clientes/${row.customerId}/360`}>
                          {row.customerName ?? '—'}
                        </Button>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell>{row.title}</TableCell>
                    <TableCell>{row.alertKey ?? '—'}</TableCell>
                    <TableCell align="right">
                      {row.daysOverdue > 0 ? <Chip size="small" color="error" label={`${row.daysOverdue}d`} /> : '—'}
                    </TableCell>
                    <TableCell align="right">
                      {row.negotiationId && (
                        <Button size="small" variant="text" component={RouterLink} to="/crm/negociacoes">
                          Abrir
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
