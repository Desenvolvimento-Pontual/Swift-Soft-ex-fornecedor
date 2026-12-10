import { useCallback, useEffect, useMemo, useState } from 'react';

import CalendarOutlined from '@ant-design/icons/CalendarOutlined';
import CarOutlined from '@ant-design/icons/CarOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import ReloadOutlined from '@ant-design/icons/ReloadOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import TeamOutlined from '@ant-design/icons/TeamOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useNavigate } from 'react-router-dom';

import Permission from 'components/Permission';
import { getMockRouteDeliveries } from 'mocks/logisticsLinkedMock';
import type { RoutePlannerDelivery, RoutePlannerStatus } from 'types/logisticsRoutePlanner';

const listRules = ['orders.read', 'fleet.logistics.read'];
type StatusTab = 'ALL' | RoutePlannerStatus;

function statusLabel(status: string | null | undefined): string {
  if (status === 'PENDING') return 'Planejada';
  if (status === 'IN_PROGRESS') return 'Em rota';
  if (status === 'COMPLETED') return 'Concluída';
  return status || '--';
}

export default function LogisticsPlannedRoutesPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<RoutePlannerDelivery[]>([]);
  const [page, setPage] = useState(0);
  const [limit] = useState(10);
  const [statusTab, setStatusTab] = useState<StatusTab>('ALL');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [viewMode, setViewMode] = useState<'drivers' | 'routes'>('drivers');
  const [selectedId, setSelectedId] = useState('');
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<RoutePlannerDelivery | null>(null);

  const statusQuery = useMemo(() => (statusTab === 'ALL' ? 'PENDING,IN_PROGRESS' : statusTab), [statusTab]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const source = getMockRouteDeliveries();
      const filteredByStatus = statusQuery ? source.filter((route) => statusQuery.split(',').includes(String(route.status))) : source;
      const term = search.trim().toLowerCase();
      const filtered = filteredByStatus.filter((route) => {
        const dateOk = dateFilter ? String(route.scheduledAt || '').includes(dateFilter) : true;
        if (!dateOk) return false;
        if (!term) return true;
        const blob = `${route.id} ${(route.driver as any)?.name || ''} ${(route.truck as any)?.plate || ''}`.toLowerCase();
        return blob.includes(term);
      });
      const start = page * limit;
      setItems(filtered.slice(start, start + limit));
    } finally {
      setLoading(false);
    }
  }, [statusQuery, search, dateFilter, page, limit]);

  const grouped = useMemo(() => {
    if (viewMode === 'routes') {
      return items.map((route) => ({
        key: route.id,
        title: route.id,
        subtitle: `${(route.orders ?? []).length} parada(s)`,
        routes: [route]
      }));
    }
    const map = new Map<string, RoutePlannerDelivery[]>();
    items.forEach((route) => {
      const key = String((route.driver as any)?.name || route.driverId || 'Sem motorista');
      const arr = map.get(key) ?? [];
      arr.push(route);
      map.set(key, arr);
    });
    return Array.from(map.entries()).map(([name, routes]) => ({
      key: name,
      title: name,
      subtitle: `${routes.length} rota${routes.length > 1 ? 's' : ''}`,
      routes
    }));
  }, [items, viewMode]);

  const loadDetail = useCallback(async (id: string) => {
    setSelectedId(id);
    setDetailLoading(true);
    try {
      setDetail(getMockRouteDeliveries().find((route) => route.id === id) ?? null);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!items.length) {
      setSelectedId('');
      setDetail(null);
      return;
    }
    if (!selectedId) void loadDetail(items[0].id);
  }, [items, selectedId, loadDetail]);

  return (
    <Permission
      rule={listRules}
      fallback={
        <Box sx={{ p: 2 }}>
          <Typography>Você não tem permissão para visualizar as rotas planejadas.</Typography>
        </Box>
      }
    >
      <Stack spacing={2}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Rotas Planejadas
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Visualize e gerencie as rotas planejadas por motorista ou por rota.
          </Typography>
        </Box>

        <Card sx={{ p: 2 }}>
          <Stack spacing={1.5}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Buscar por pedido, fornecedor/empresa, motorista ou placa..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlined />
                    </InputAdornment>
                  )
                }}
              />
              <TextField
                size="small"
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                sx={{ minWidth: 220 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarOutlined />
                    </InputAdornment>
                  )
                }}
              />
              <ToggleButtonGroup exclusive size="small" value={viewMode} onChange={(_, value) => value && setViewMode(value)}>
                <ToggleButton value="drivers">
                  <TeamOutlined style={{ marginRight: 6 }} />
                  Motoristas
                </ToggleButton>
                <ToggleButton value="routes">
                  <CarOutlined style={{ marginRight: 6 }} />
                  Rotas
                </ToggleButton>
              </ToggleButtonGroup>
              <Button variant="outlined" onClick={() => void refresh()} disabled={loading} sx={{ minWidth: 44, px: 1.5 }}>
                <ReloadOutlined />
              </Button>
            </Stack>

            <Stack direction="row" spacing={1}>
              <Chip label="Todas" color={statusTab === 'ALL' ? 'primary' : 'default'} variant={statusTab === 'ALL' ? 'filled' : 'outlined'} onClick={() => setStatusTab('ALL')} />
              <Chip label="Planejada" color={statusTab === 'PENDING' ? 'primary' : 'default'} variant={statusTab === 'PENDING' ? 'filled' : 'outlined'} onClick={() => setStatusTab('PENDING')} />
              <Chip label="Em rota" color={statusTab === 'IN_PROGRESS' ? 'primary' : 'default'} variant={statusTab === 'IN_PROGRESS' ? 'filled' : 'outlined'} onClick={() => setStatusTab('IN_PROGRESS')} />
            </Stack>
          </Stack>
        </Card>

        <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2}>
          <Paper variant="outlined" sx={{ flex: 1, p: 1.5 }}>
            {loading ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <CircularProgress size={22} />
              </Box>
            ) : grouped.length === 0 ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <Typography color="text.secondary">Nenhuma rota encontrada.</Typography>
              </Box>
            ) : (
              <Stack spacing={1.5}>
                {grouped.map((group) => (
                  <Paper key={group.key} variant="outlined" sx={{ p: 1.25 }}>
                    <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: 0.75 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <UserOutlined />
                        <Typography variant="body2" fontWeight={700}>
                          {group.title}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {group.subtitle}
                      </Typography>
                    </Stack>
                    <Stack spacing={1}>
                      {group.routes.map((route) => {
                        const selected = selectedId === route.id;
                        return (
                          <Paper
                            key={route.id}
                            variant="outlined"
                            onClick={() => void loadDetail(route.id)}
                            sx={{
                              p: 1.25,
                              cursor: 'pointer',
                              borderColor: selected ? 'primary.main' : 'divider',
                              bgcolor: selected ? 'action.selected' : 'background.paper'
                            }}
                          >
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                              <Box>
                                <Typography variant="body2" fontWeight={700}>
                                  Rota {route.id}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {(route.orders ?? []).length} parada(s) - {route.scheduledAt || '--'}
                                </Typography>
                              </Box>
                              <Chip size="small" variant="outlined" label={statusLabel(route.status)} />
                            </Stack>
                          </Paper>
                        );
                      })}
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
          </Paper>

          <Paper variant="outlined" sx={{ flex: 1, p: 2 }}>
            {!selectedId ? (
              <Typography color="text.secondary">Selecione uma rota na lista para ver os detalhes.</Typography>
            ) : detailLoading ? (
              <Box sx={{ py: 3, textAlign: 'center' }}>
                <CircularProgress size={20} />
              </Box>
            ) : detail ? (
              <Stack spacing={1.25}>
                <Typography variant="subtitle1" fontWeight={700}>
                  Detalhes da rota
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip size="small" variant="outlined" label={(detail.truck as any)?.plate || '--'} />
                  <Chip size="small" variant="outlined" label={(detail.driver as any)?.name || '--'} />
                </Stack>

                <Paper variant="outlined" sx={{ p: 1.25 }}>
                  {(detail.orders ?? []).map((order, idx) => (
                    <Stack
                      key={order.id}
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      sx={{ py: 0.75, borderBottom: idx < (detail.orders?.length ?? 0) - 1 ? '1px solid' : undefined, borderColor: 'divider' }}
                    >
                      <Box>
                        <Typography variant="body2" fontWeight={700}>
                          {order.name || order.id}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {(order.negotiation as any)?.deliveryAddress?.address || 'Endereço não informado'}
                        </Typography>
                      </Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="caption" color="text.secondary">
                          {Number((order.negotiation as any)?.quantity ?? 0).toLocaleString('pt-BR')} L
                        </Typography>
                        <Chip size="small" variant="outlined" label={statusLabel(order.status as string)} />
                        <DeleteOutlined style={{ color: 'currentColor', opacity: 0.6 }} />
                      </Stack>
                    </Stack>
                  ))}
                </Paper>

                <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ pt: 1 }}>
                  <Button size="small" variant="outlined" onClick={() => navigate(`/logistica/planejador?routeId=${encodeURIComponent(detail.id)}`)}>
                    Alterar Rota
                  </Button>
                  <Button size="small" variant="contained" color="error">
                    Remover Rota
                  </Button>
                </Stack>
              </Stack>
            ) : (
              <Typography color="text.secondary">Detalhes indisponíveis.</Typography>
            )}
          </Paper>
        </Stack>
      </Stack>
    </Permission>
  );
}

