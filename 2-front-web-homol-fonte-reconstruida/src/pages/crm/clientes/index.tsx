import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useSWR from 'swr';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import TablePagination from '@mui/material/TablePagination';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import LinearProgress from '@mui/material/LinearProgress';

import SearchOutlined from '@ant-design/icons/SearchOutlined';

import { Customer360Status, getCustomers360 } from 'api/customers';

type StatusFilter = 'all' | Customer360Status;

const STATUS_OPTIONS: Array<{ label: string; value: StatusFilter }> = [
  { label: 'Todos', value: 'all' },
  { label: 'Em dia', value: 'current' },
  { label: 'Em atraso', value: 'overdue' }
];

function formatCurrency(value?: number | null) {
  return (value ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function ClientesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const query = useMemo(
    () => ({
      search: search.trim() || undefined,
      page: page + 1,
      limit: rowsPerPage,
      status: status === 'all' ? undefined : status
    }),
    [page, rowsPerPage, search, status]
  );

  const { data, isLoading, error } = useSWR(['customers-360', query], () => getCustomers360(query));

  const customers = data?.data ?? [];
  const summary = data?.summary;
  const pagination = data?.pagination;

  return (
    <Box>
      <Box id="crm-tour-clientes-header" sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={600} color="text.primary">
          Clientes
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Visão consolidada de crédito, compras e situação financeira dos clientes.
        </Typography>
      </Box>

      <Grid id="crm-tour-clientes-resumo" container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Limite de crédito total
              </Typography>
              <Typography variant="h6">{formatCurrency(summary?.totalCreditLimit)}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Valor em atraso
              </Typography>
              <Typography variant="h6" color={(summary?.totalOverdueAmount ?? 0) > 0 ? 'error.main' : 'success.main'}>
                {formatCurrency(summary?.totalOverdueAmount)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Clientes em atraso
              </Typography>
              <Typography variant="h6">{summary?.overdueCustomersCount?.toLocaleString('pt-BR') ?? 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box id="crm-tour-clientes-busca" sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField
          fullWidth
          size="small"
          label="Buscar cliente"
          placeholder="Nome do cliente..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
          sx={{ maxWidth: 360 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlined />
              </InputAdornment>
            )
          }}
        />

        <ToggleButtonGroup
          value={status}
          exclusive
          size="small"
          onChange={(_, value) => {
            if (!value) return;
            setStatus(value);
            setPage(0);
          }}
        >
          {STATUS_OPTIONS.map((option) => (
            <ToggleButton key={option.value} value={option.value}>
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      {isLoading && <LinearProgress sx={{ mb: 2 }} />}

      {error && (
        <Typography variant="body2" color="error" sx={{ mb: 2 }}>
          Erro ao carregar clientes.
        </Typography>
      )}

      {customers.map((customer, index) => {
        const cid = customer.customerId;
        return (
        <Box key={cid ?? `${customer.customerName}-${index}`} sx={{ mb: 2 }}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={1}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                {customer.customerName}
              </Typography>
              {cid && (
                <Button size="small" variant="outlined" onClick={() => navigate(`/crm/clientes/${cid}/360`)}>
                  Visão 360º
                </Button>
              )}
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Limite de crédito: <strong>{formatCurrency(customer.creditLimit)}</strong>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Saldo disponível: <strong>{formatCurrency(customer.availableBalance)}</strong>
              </Typography>
              <Box sx={{ mt: 1 }}>
                <Chip
                  size="small"
                  label={customer.financialStatusLabel}
                  color={customer.financialStatus === 'overdue' ? 'error' : 'success'}
                  variant="outlined"
                />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Dias em atraso: <strong>{customer.overdueDays || '-'}</strong>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Valor em atraso: <strong>{customer.overdueAmount ? formatCurrency(customer.overdueAmount) : '-'}</strong>
              </Typography>
              {customer.creditHistorySummary && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }} noWrap title={customer.creditHistorySummary}>
                  <strong>Histórico de crédito:</strong> {customer.creditHistorySummary}
                </Typography>
              )}
              {customer.purchaseHistorySummary && (
                <Typography variant="body2" color="text.secondary" noWrap title={customer.purchaseHistorySummary}>
                  <strong>Histórico de compras:</strong> {customer.purchaseHistorySummary}
                </Typography>
              )}
            </CardContent>
          </Card>
        </Box>
        );
      })}

      {!isLoading && customers.length === 0 && (
        <Card>
          <CardContent>
            <Typography variant="body2" color="text.secondary" align="center">
              Nenhum cliente encontrado para o filtro atual.
            </Typography>
          </CardContent>
        </Card>
      )}

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          mt: 2,
          p: { xs: 1, sm: 2 },
          '& .MuiTablePagination-toolbar': {
            flexWrap: 'wrap',
            justifyContent: 'center',
            rowGap: 1
          }
        }}
      >
        <TablePagination
          component="div"
          count={pagination?.total ?? 0}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={pagination?.limit ?? rowsPerPage}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="Cards por página:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count !== -1 ? count : `mais de ${to}`}`}
        />
      </Box>
    </Box>
  );
}
