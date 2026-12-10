import { useMemo, useState } from 'react';

import CalendarOutlined from '@ant-design/icons/CalendarOutlined';
import DownOutlined from '@ant-design/icons/DownOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import Permission from 'components/Permission';

type OrderHistoryItem = {
  id: string;
  clientName: string;
  companyName: string;
  product: string;
  quantity: string;
  status: 'Concluida' | 'Concluida com ressalva';
  deliveryDate: string;
  address: string;
  completedAt: string;
  routeId: string;
  plate: string;
  driver: string;
};

type RouteHistory = {
  id: string;
  plate: string;
  driver: string;
  startedAt: string;
  finishedAt: string;
  status: 'Concluida' | 'Concluida com ressalva';
  checklist: string;
  orders: OrderHistoryItem[];
};

const rules = ['orders.read', 'fleet.logistics.read'];

const mockedRoutes: RouteHistory[] = [
  {
    id: 'RP-2026-0318-01',
    plate: 'RXL3E42',
    driver: 'Joao Carlos Mendes',
    startedAt: '18/03/2026, 06:45',
    finishedAt: '18/03/2026, 11:20',
    status: 'Concluida',
    checklist: 'Checklist de seguranca concluido, sem inconformidades.',
    orders: [
      {
        id: 'PED-45821',
        clientName: 'Auto Posto Serra Azul',
        companyName: 'Serra Azul Comercio de Combustiveis LTDA',
        product: 'Diesel B S500',
        quantity: '15000 L',
        status: 'Concluida',
        deliveryDate: '18/03/2026, 10:30',
        address: 'Rod. BR-282, Km 503, Xanxere/SC',
        completedAt: '18/03/2026, 10:28',
        routeId: 'RP-2026-0318-01',
        plate: 'RXL3E42',
        driver: 'Joao Carlos Mendes'
      },
      {
        id: 'PED-45834',
        clientName: 'Cooperativa Vale Norte',
        companyName: 'Cooperativa Agroindustrial Vale Norte',
        product: 'Arla 32',
        quantity: '1000 L',
        status: 'Concluida',
        deliveryDate: '18/03/2026, 11:10',
        address: 'Rua Projetada B, 220, Faxinal dos Guedes/SC',
        completedAt: '18/03/2026, 11:05',
        routeId: 'RP-2026-0318-01',
        plate: 'RXL3E42',
        driver: 'Joao Carlos Mendes'
      }
    ]
  },
  {
    id: 'RP-2026-0320-03',
    plate: 'QJT9B17',
    driver: 'Marcio Fernandes Lima',
    startedAt: '20/03/2026, 07:05',
    finishedAt: '20/03/2026, 12:42',
    status: 'Concluida com ressalva',
    checklist: 'Checklist concluido. Ressalva: atraso de 18 min na segunda parada por fila de descarga.',
    orders: [
      {
        id: 'PED-45901',
        clientName: 'Translog Sul',
        companyName: 'Translog Sul Transportes LTDA',
        product: 'Diesel S10',
        quantity: '12000 L',
        status: 'Concluida com ressalva',
        deliveryDate: '20/03/2026, 09:20',
        address: 'Av. Industrial, 1450, Chapeco/SC',
        completedAt: '20/03/2026, 09:38',
        routeId: 'RP-2026-0320-03',
        plate: 'QJT9B17',
        driver: 'Marcio Fernandes Lima'
      },
      {
        id: 'PED-45915',
        clientName: 'Posto Bela Vista',
        companyName: 'Bela Vista Comercio de Derivados de Petroleo',
        product: 'Gasolina Comum',
        quantity: '8000 L',
        status: 'Concluida',
        deliveryDate: '20/03/2026, 12:30',
        address: 'Rua das Palmeiras, 88, Sao Carlos/SC',
        completedAt: '20/03/2026, 12:35',
        routeId: 'RP-2026-0320-03',
        plate: 'QJT9B17',
        driver: 'Marcio Fernandes Lima'
      }
    ]
  },
  {
    id: 'RP-2026-0322-02',
    plate: 'MNO4C55',
    driver: 'Renato de Souza',
    startedAt: '22/03/2026, 05:55',
    finishedAt: '22/03/2026, 10:12',
    status: 'Concluida',
    checklist: 'Checklist concluido com comprovantes anexados.',
    orders: [
      {
        id: 'PED-46002',
        clientName: 'Posto Vale Verde',
        companyName: 'Vale Verde Rede de Postos SA',
        product: 'Diesel S10',
        quantity: '10000 L',
        status: 'Concluida',
        deliveryDate: '22/03/2026, 09:50',
        address: 'Av. Central, 455, Concordia/SC',
        completedAt: '22/03/2026, 09:47',
        routeId: 'RP-2026-0322-02',
        plate: 'MNO4C55',
        driver: 'Renato de Souza'
      }
    ]
  },
  {
    id: 'RP-2026-0325-01',
    plate: 'MNO4C55',
    driver: 'Renato de Souza',
    startedAt: '25/03/2026, 07:10',
    finishedAt: '25/03/2026, 09:34',
    status: 'Concluida',
    checklist: 'Checklist concluido e encerramento aprovado pela torre logistica.',
    orders: [
      {
        id: 'PED-46088',
        clientName: 'Transportes Alpina',
        companyName: 'Transportadora Alpina LTDA',
        product: 'Diesel A S500',
        quantity: '9000 L',
        status: 'Concluida',
        deliveryDate: '25/03/2026, 09:20',
        address: 'Rua do Porto, 901, Lages/SC',
        completedAt: '25/03/2026, 09:21',
        routeId: 'RP-2026-0325-01',
        plate: 'MNO4C55',
        driver: 'Renato de Souza'
      }
    ]
  }
];

type GroupBy = 'driver' | 'route';

export default function LogisticsOrderHistoryPage() {
  const [groupBy, setGroupBy] = useState<GroupBy>('driver');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [selectedRoute, setSelectedRoute] = useState<RouteHistory | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderHistoryItem | null>(null);

  const filteredRoutes = useMemo(() => {
    const term = search.trim().toLowerCase();
    return mockedRoutes.filter((route) => {
      const routeHasDate = dateFilter ? route.finishedAt.includes(dateFilter.split('-').reverse().join('/')) : true;
      if (!routeHasDate) return false;
      if (!term) return true;
      const blob = `${route.id} ${route.driver} ${route.plate} ${route.orders.map((o) => `${o.clientName} ${o.companyName}`).join(' ')}`.toLowerCase();
      return blob.includes(term);
    });
  }, [search, dateFilter]);

  const groups = useMemo(() => {
    if (groupBy === 'route') {
      return filteredRoutes.map((route) => ({
        key: route.id,
        title: `Rota ${route.id}`,
        routes: [route]
      }));
    }
    const map = new Map<string, RouteHistory[]>();
    filteredRoutes.forEach((route) => {
      const arr = map.get(route.driver) ?? [];
      arr.push(route);
      map.set(route.driver, arr);
    });
    return Array.from(map.entries()).map(([driver, routes]) => ({ key: driver, title: driver, routes }));
  }, [filteredRoutes, groupBy]);

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <Permission
      rule={rules}
      fallback={
        <Box sx={{ p: 2 }}>
          <Typography>Você não tem permissão para visualizar o histórico de pedidos.</Typography>
        </Box>
      }
    >
      <Stack spacing={2}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Histórico de Pedidos
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Consulte viagens concluidas, pedidos entregues e filtre por cliente, fornecedor, motorista, placa ou data.
          </Typography>
        </Box>

        <Card sx={{ p: 2 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Agrupar por</InputLabel>
              <Select label="Agrupar por" value={groupBy} onChange={(e) => setGroupBy(e.target.value as GroupBy)}>
                <MenuItem value="driver">Motorista</MenuItem>
                <MenuItem value="route">Rota</MenuItem>
              </Select>
            </FormControl>
            <TextField
              size="small"
              fullWidth
              placeholder="Buscar"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <TextField
              size="small"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              sx={{ minWidth: 230 }}
              InputProps={{ endAdornment: <CalendarOutlined /> }}
            />
          </Stack>
        </Card>

        <Stack spacing={1.5}>
          {groups.map((group) => {
            const expanded = Boolean(expandedGroups[group.key]);
            const routeCount = group.routes.length;
            return (
              <Paper key={group.key} variant="outlined" sx={{ p: 1.5 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography fontWeight={600}>{group.title}</Typography>
                  <Button size="small" color="inherit" onClick={() => toggleGroup(group.key)} endIcon={expanded ? <DownOutlined /> : <RightOutlined />}>
                    <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>
                      {routeCount} rotas concluidas
                    </Typography>
                  </Button>
                </Stack>

                {expanded ? (
                  <Stack spacing={1} sx={{ mt: 1.5 }}>
                    {group.routes.map((route) => (
                      <Paper key={route.id} variant="outlined" sx={{ p: 1.5 }}>
                        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={1}>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              Rota {route.id} - Placa: {route.plate}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Pedidos: {route.orders.length} - Inicio: {route.startedAt} - Conclusao: {route.finishedAt}
                            </Typography>
                          </Box>
                          <Stack direction="row" spacing={1}>
                            <Chip size="small" variant="outlined" label={route.status} />
                            <Button size="small" variant="outlined" onClick={() => setSelectedRoute(route)}>
                              Ver Detalhes
                            </Button>
                          </Stack>
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                ) : null}
              </Paper>
            );
          })}
        </Stack>
      </Stack>

      <Dialog open={Boolean(selectedRoute)} onClose={() => setSelectedRoute(null)} maxWidth="md" fullWidth>
        <DialogTitle>Rota {selectedRoute?.id}</DialogTitle>
        <DialogContent dividers>
          {selectedRoute ? (
            <Stack spacing={2}>
              {selectedRoute.orders.map((order) => (
                <Paper key={order.id} variant="outlined" sx={{ p: 1.5 }}>
                  <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={1}>
                    <Box>
                      <Typography variant="subtitle2">{order.clientName}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {order.companyName}
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        Placa: {order.plate}    Motorista: {order.driver}    Concluido em: {order.completedAt}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip size="small" variant="outlined" label={order.status} />
                      <Button size="small" variant="contained" onClick={() => setSelectedOrder(order)}>
                        Ver resumo do pedido
                      </Button>
                    </Stack>
                  </Stack>
                </Paper>
              ))}
              <Divider />
              <Box sx={{ textAlign: 'center' }}>
                <Button size="small" variant="outlined">
                  Ver checklist
                </Button>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {selectedRoute.checklist}
                </Typography>
              </Box>
            </Stack>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(selectedOrder)} onClose={() => setSelectedOrder(null)} maxWidth="lg" fullWidth>
        <DialogTitle>Resumo do Pedido</DialogTitle>
        <DialogContent dividers>
          {selectedOrder ? (
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5 }}>
                  Empresa / Fornecedor
                </Typography>
                <Typography variant="body2">{selectedOrder.companyName}</Typography>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 2, mb: 1.5 }}>
                  Produto / Servico
                </Typography>
                <Typography variant="body2">{selectedOrder.product}</Typography>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 2, mb: 1.5 }}>
                  Quantidade
                </Typography>
                <Typography variant="body2">{selectedOrder.quantity}</Typography>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 2, mb: 1.5 }}>
                  Status
                </Typography>
                <Typography variant="body2">{selectedOrder.status}</Typography>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 2, mb: 1.5 }}>
                  Data de entrega
                </Typography>
                <Typography variant="body2">{selectedOrder.deliveryDate}</Typography>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 2, mb: 1.5 }}>
                  Endereco
                </Typography>
                <Typography variant="body2">{selectedOrder.address}</Typography>
              </Paper>

              <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
                <Typography variant="subtitle1" fontWeight={600}>
                  Histórico de Alterações
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                  Atualizacoes registradas para este pedido.
                </Typography>
                <Divider sx={{ mb: 1 }} />
                <List dense>
                  {[
                    { author: 'Torre Logistica', message: 'Rota atribuida ao motorista e veiculo.', date: '18/03/2026, 05:58' },
                    { author: selectedOrder.driver, message: 'Saida para entrega registrada no aplicativo.', date: selectedOrder.deliveryDate },
                    { author: selectedOrder.driver, message: 'Comprovante de entrega anexado.', date: selectedOrder.completedAt },
                    { author: 'Operacao', message: 'Pedido encerrado e conciliado no fechamento da rota.', date: selectedOrder.completedAt }
                  ].map((item, idx) => (
                    <ListItem key={`${item.author}-${idx}`} disablePadding sx={{ py: 0.75 }}>
                      <ListItemText
                        primary={item.author}
                        secondary={
                          <>
                            <Typography variant="caption" display="block" color="text.secondary">
                              {item.message}
                            </Typography>
                            <Typography variant="caption" display="block" color="text.secondary">
                              {item.date}
                            </Typography>
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Stack>
          ) : null}
        </DialogContent>
      </Dialog>
    </Permission>
  );
}

