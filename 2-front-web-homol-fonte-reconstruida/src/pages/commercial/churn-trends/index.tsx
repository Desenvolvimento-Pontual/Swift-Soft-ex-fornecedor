import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import useSWR from 'swr';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { getChurnTransitions, getRetentionCohorts } from 'api/churnTrends';
import { formatRelativeTime } from 'utils/relativeTime';

export default function ChurnTrendsPage() {
  const [tab, setTab] = useState<'transitions' | 'cohorts'>('transitions');
  const [days, setDays] = useState(30);
  const [windowMonths, setWindowMonths] = useState(6);

  const since = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
  }, [days]);

  const { data: transitions, isLoading: loadingT } = useSWR(
    tab === 'transitions' ? ['churn-transitions', since] : null,
    () => getChurnTransitions({ since })
  );
  const { data: cohorts, isLoading: loadingC } = useSWR(
    tab === 'cohorts' ? ['churn-cohorts', windowMonths] : null,
    () => getRetentionCohorts(windowMonths)
  );

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={600}>
          Tendências de churn
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Como os clientes estão se movendo entre estabilidade, atenção e risco — e curva de retenção por cohort.
        </Typography>
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab value="transitions" label="Matriz de transições" />
        <Tab value="cohorts" label="Curva de retenção" />
      </Tabs>

      {tab === 'transitions' && (
        <>
          <Stack direction="row" sx={{ mb: 2 }}>
            <TextField size="small" select value={days} onChange={(e) => setDays(Number(e.target.value))} sx={{ minWidth: 200 }}>
              <MenuItem value={7}>Últimos 7 dias</MenuItem>
              <MenuItem value={30}>Últimos 30 dias</MenuItem>
              <MenuItem value={90}>Últimos 90 dias</MenuItem>
            </TextField>
          </Stack>
          {loadingT && <LinearProgress sx={{ mb: 2 }} />}
          {transitions && (
            <>
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="caption" color="text.secondary">
                        Deteriorações
                      </Typography>
                      <Typography variant="h5" color="error.main" fontWeight={700}>
                        {transitions.summary.deteriorations}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="caption" color="text.secondary">
                        Melhorias
                      </Typography>
                      <Typography variant="h5" color="success.main" fontWeight={700}>
                        {transitions.summary.improvements}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="caption" color="text.secondary">
                        Total de mudanças
                      </Typography>
                      <Typography variant="h5" fontWeight={700}>
                        {transitions.totalTransitions}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              <Card variant="outlined" sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Matriz
                  </Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>De</TableCell>
                        <TableCell>Para</TableCell>
                        <TableCell align="right">Clientes</TableCell>
                        <TableCell>Direção</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {transitions.matrix.map((cell, i) => (
                        <TableRow key={`${cell.from}-${cell.to}-${i}`}>
                          <TableCell>{cell.from}</TableCell>
                          <TableCell>{cell.to}</TableCell>
                          <TableCell align="right">{cell.count}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={cell.direction}
                              color={
                                cell.direction === 'deterioration'
                                  ? 'error'
                                  : cell.direction === 'improvement'
                                    ? 'success'
                                    : 'default'
                              }
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                        Top piores (10)
                      </Typography>
                      {transitions.topMovers.worsened.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          Nenhum cliente piorou no período.
                        </Typography>
                      ) : (
                        transitions.topMovers.worsened.map((m) => (
                          <Box
                            key={`${m.customerId}-${m.changedAt}`}
                            sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}
                          >
                            <RouterLink to={`/crm/clientes/${m.customerId}/360`}>
                              <Typography variant="body2" fontWeight={600}>
                                {m.customerName}
                              </Typography>
                            </RouterLink>
                            <Typography variant="caption" color="text.secondary">
                              {m.from} → {m.to} · {formatRelativeTime(m.changedAt)}
                            </Typography>
                          </Box>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                        Top melhores (10)
                      </Typography>
                      {transitions.topMovers.improved.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          Nenhum cliente melhorou no período.
                        </Typography>
                      ) : (
                        transitions.topMovers.improved.map((m) => (
                          <Box
                            key={`${m.customerId}-${m.changedAt}`}
                            sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}
                          >
                            <RouterLink to={`/crm/clientes/${m.customerId}/360`}>
                              <Typography variant="body2" fontWeight={600}>
                                {m.customerName}
                              </Typography>
                            </RouterLink>
                            <Typography variant="caption" color="text.secondary">
                              {m.from} → {m.to} · {formatRelativeTime(m.changedAt)}
                            </Typography>
                          </Box>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </>
          )}
        </>
      )}

      {tab === 'cohorts' && (
        <>
          <Stack direction="row" sx={{ mb: 2 }}>
            <TextField
              size="small"
              select
              value={windowMonths}
              onChange={(e) => setWindowMonths(Number(e.target.value))}
              sx={{ minWidth: 200 }}
            >
              <MenuItem value={3}>Últimos 3 cohorts</MenuItem>
              <MenuItem value={6}>Últimos 6 cohorts</MenuItem>
              <MenuItem value={12}>Últimos 12 cohorts</MenuItem>
            </TextField>
          </Stack>
          {loadingC && <LinearProgress sx={{ mb: 2 }} />}
          {cohorts && (
            <Card variant="outlined">
              <CardContent>
                {cohorts.cohorts.length === 0 ? (
                  <Alert severity="info">Sem dados de cohort no período.</Alert>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Cohort</TableCell>
                        <TableCell align="right">Tamanho</TableCell>
                        {Array.from({ length: Math.max(...cohorts.cohorts.map((c) => c.buckets.length)) }).map((_, i) => (
                          <TableCell key={i} align="right">
                            M+{i}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cohorts.cohorts.map((c) => (
                        <TableRow key={c.cohortMonth}>
                          <TableCell>{c.cohortMonth}</TableCell>
                          <TableCell align="right">{c.totalCustomers}</TableCell>
                          {c.buckets.map((b) => (
                            <TableCell key={b.monthOffset} align="right">
                              {b.stablePct != null ? `${b.stablePct.toFixed(0)}%` : '—'}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </Box>
  );
}
