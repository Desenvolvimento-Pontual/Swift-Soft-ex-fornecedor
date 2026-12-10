import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import ClockCircleOutlined from '@ant-design/icons/ClockCircleOutlined';
import EnvironmentOutlined from '@ant-design/icons/EnvironmentOutlined';
import MoreOutlined from '@ant-design/icons/MoreOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import SyncOutlined from '@ant-design/icons/SyncOutlined';
import { useState } from 'react';

import type { LogisticsOrder } from 'types/logisticsOrders';

import LogisticsOrdersRequirementsCell from './LogisticsOrdersRequirementsCell';
import {
  logisticsOrderStatusChipSx,
  logisticsOrderStatusLabel,
  statusTabLabel,
  type LogisticsStatusTabKey
} from './logisticsOrderStatus';

const TAB_KEYS: LogisticsStatusTabKey[] = ['all', 'pending', 'processing', 'completed', 'planned', 'delayed'];

function tabIndexFromKey(key: LogisticsStatusTabKey) {
  return TAB_KEYS.indexOf(key);
}

function keyFromTabIndex(index: number): LogisticsStatusTabKey {
  return TAB_KEYS[index] ?? 'all';
}

function deliveryDateFromOrder(order: LogisticsOrder): string {
  const n = order.negotiation as Record<string, unknown> | undefined;
  const payload = (n?.payload as Record<string, unknown> | undefined) ?? {};
  const raw = (payload.deliveryDate ?? n?.deliveryDate) as string | undefined;
  return raw ? String(raw) : '—';
}

type Props = {
  loading: boolean;
  items: LogisticsOrder[];
  total: number;
  page: number;
  limit: number;
  search: string;
  onSearchChange: (v: string) => void;
  statusTab: LogisticsStatusTabKey;
  onStatusTabChange: (key: LogisticsStatusTabKey) => void;
  deliveryDate: string;
  onDeliveryDateChange: (v: string) => void;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;
  onRefresh: () => void;
  onView: (id: string) => void;
  onEdit: (order: LogisticsOrder) => void;
  canUpdate: boolean;
};

export default function LogisticsOrdersListSection({
  loading,
  items,
  total,
  page,
  limit,
  search,
  onSearchChange,
  statusTab,
  onStatusTabChange,
  deliveryDate,
  onDeliveryDateChange,
  onPageChange,
  onRowsPerPageChange,
  onRefresh,
  onView,
  onEdit,
  canUpdate
}: Props) {
  const theme = useTheme();
  const tabValue = tabIndexFromKey(statusTab);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [menuOrder, setMenuOrder] = useState<LogisticsOrder | null>(null);

  return (
    <Card sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={600}>
            Pedidos
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Pedidos de logística vinculados a negociações e clientes.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<SyncOutlined />} onClick={() => onRefresh()} disabled={loading}>
          Atualizar
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2, alignItems: 'center' }}>
        <TextField
          placeholder="Buscar em nome e descrição..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          size="small"
          sx={{ flex: 1, minWidth: 220, maxWidth: 420 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlined style={{ fontSize: 18, color: theme.palette.text.secondary }} />
              </InputAdornment>
            )
          }}
        />
        <TextField
          label="Data de entrega (payload)"
          type="date"
          size="small"
          value={deliveryDate}
          onChange={(e) => onDeliveryDateChange(e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ width: 220 }}
        />
      </Box>

      <Tabs
        value={tabValue}
        onChange={(_, v) => onStatusTabChange(keyFromTabIndex(v))}
        sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
      >
        {TAB_KEYS.map((k) => (
          <Tab key={k} label={statusTabLabel[k]} sx={{ textTransform: 'none', fontWeight: 500 }} />
        ))}
      </Tabs>

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Pedido</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Cliente</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Produto</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Volume</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Entrega</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Requisitos</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600, width: 56 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">Carregando…</Typography>
                </TableCell>
              </TableRow>
            ) : null}
            {!loading && items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">Nenhum pedido encontrado.</Typography>
                </TableCell>
              </TableRow>
            ) : null}
            {items.map((order) => {
              const neg = order.negotiation;
              const companyName =
                neg?.company?.nomeFantasia ?? neg?.company?.razaoSocial ?? neg?.company?.name ?? (order as any).companyName ?? '—';
              const addr = neg?.deliveryAddress?.address ?? neg?.deliveryAddress?.street;
              const product = neg?.service?.name ?? '—';
              const qty = neg?.quantity ?? '—';
              const title = (order.name as string) || neg?.mainInterest || order.id;
              const st = order.status as string | undefined;
              return (
                <TableRow key={order.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600} color="primary">
                      {title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {order.id}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {companyName}
                    </Typography>
                    {addr ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                        <EnvironmentOutlined style={{ fontSize: 12, color: theme.palette.text.secondary }} />
                        <Typography variant="caption" color="text.secondary">
                          {addr}
                        </Typography>
                      </Box>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{product}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{qty}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{deliveryDateFromOrder(order)}</Typography>
                  </TableCell>
                  <TableCell>
                    <LogisticsOrdersRequirementsCell negotiation={neg} />
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      icon={
                        String(st).toLowerCase().includes('complet') || String(st).toLowerCase() === 'delivered' ? (
                          <CheckCircleOutlined style={{ fontSize: 14 }} />
                        ) : String(st).toLowerCase().includes('pend') ? (
                          <ClockCircleOutlined style={{ fontSize: 14 }} />
                        ) : undefined
                      }
                      label={logisticsOrderStatusLabel(st)}
                      sx={{ fontWeight: 500, ...logisticsOrderStatusChipSx(st, theme) }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        setMenuAnchor(e.currentTarget);
                        setMenuOrder(order);
                      }}
                    >
                      <MoreOutlined />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        rowsPerPageOptions={[10, 25, 50, 100]}
        count={total}
        rowsPerPage={limit}
        page={page}
        onPageChange={(_, p) => onPageChange(p)}
        onRowsPerPageChange={(e) => onRowsPerPageChange(Number(e.target.value))}
        labelRowsPerPage="Linhas"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count !== -1 ? count : `mais de ${to}`}`}
      />

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <MenuItem
          onClick={() => {
            if (menuOrder) onView(menuOrder.id);
            setMenuAnchor(null);
          }}
        >
          Ver detalhes
        </MenuItem>
        {canUpdate ? (
          <MenuItem
            onClick={() => {
              if (menuOrder) onEdit(menuOrder);
              setMenuAnchor(null);
            }}
          >
            Editar
          </MenuItem>
        ) : null}
      </Menu>
    </Card>
  );
}
