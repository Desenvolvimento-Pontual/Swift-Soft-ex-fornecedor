import { useCallback, useEffect, useMemo, useState } from 'react';

import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import CloseOutlined from '@ant-design/icons/CloseOutlined';
import EnvironmentOutlined from '@ant-design/icons/EnvironmentOutlined';
import FilterOutlined from '@ant-design/icons/FilterOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import { DirectionsRenderer, GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
import { useSearchParams } from 'react-router-dom';

import { openSnackbar } from 'api/snackbar';
import Permission from 'components/Permission';
import { getMockRouteDeliveries, mockDrivers, mockOrders, mockRouteDeliveries, mockTrucks, upsertMockRouteDelivery } from 'mocks/logisticsLinkedMock';
import type { Driver, Truck } from 'types/fleet';
import type { LogisticsOrder } from 'types/logisticsOrders';
import type { RoutePlannerDelivery } from 'types/logisticsRoutePlanner';

type LatLng = { lat: number; lng: number };
type RouteMetrics = { distanceMeters: number; durationSeconds: number };

const plannerRules = ['orders.read', 'fleet.logistics.read'];
const mapContainerStyle = { width: '100%', height: '420px' };
const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

function normalizeBusinessError(err: any): string {
  const raw = String(err?.response?.data?.message || err?.message || 'Falha na operação.');
  const txt = raw.toLowerCase();
  if (txt.includes('associated') || txt.includes('associad') || txt.includes('outra rota')) {
    return 'Um ou mais pedidos já estão associados a outra rota.';
  }
  if (txt.includes('driver') || txt.includes('motorista') || txt.includes('truck') || txt.includes('caminh')) {
    return 'Motorista ou caminhão informado não existe.';
  }
  if (txt.includes('not allowed') || txt.includes('forbidden') || txt.includes('não é o motorista') || txt.includes('nao e o motorista')) {
    return 'Usuário logado não é o motorista desta entrega.';
  }
  return raw;
}

function toNumber(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v.replace(',', '.').trim());
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function readOrderLocation(order: LogisticsOrder): LatLng | null {
  const payload = (order?.negotiation as any)?.payload ?? {};
  const address = (order?.negotiation as any)?.deliveryAddress ?? {};
  const candidates = [
    [payload.lat, payload.lng],
    [payload.latitude, payload.longitude],
    [payload.deliveryLat, payload.deliveryLng],
    [payload.deliveryLatitude, payload.deliveryLongitude],
    [address.lat, address.lng],
    [address.latitude, address.longitude]
  ];
  for (const [latRaw, lngRaw] of candidates) {
    const lat = toNumber(latRaw);
    const lng = toNumber(lngRaw);
    if (lat != null && lng != null) return { lat, lng };
  }
  return null;
}

export default function LogisticsRoutePlannerPage() {
  const [searchParams] = useSearchParams();
  const editingRouteId = searchParams.get('routeId') || '';
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [optimizing, setOptimizing] = useState(false);

  const [pendingOrders, setPendingOrders] = useState<LogisticsOrder[]>([]);
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [pendingSearch, setPendingSearch] = useState('');
  const [directions, setDirections] = useState<any>(null);
  const [routeData, setRouteData] = useState<RouteMetrics | null>(null);
  const [mockRoutes, setMockRoutes] = useState<RoutePlannerDelivery[]>(getMockRouteDeliveries());

  const selectedTruck = useMemo(() => trucks.find((truck) => truck.plate === selectedVehicle) ?? null, [trucks, selectedVehicle]);
  const routeHeader = useMemo(() => {
    const driverName = drivers.find((d) => d.id === selectedDriverId)?.name || 'Sem motorista';
    const plate = selectedVehicle || 'Sem caminhão';
    return `${driverName} - ${plate}`;
  }, [drivers, selectedDriverId, selectedVehicle]);
  const selectedOrders = useMemo(
    () =>
      pendingOrders
        .filter((order) => selectedOrderIds.includes(order.id))
        .map((order) => ({ order, location: readOrderLocation(order) }))
        .filter((row) => row.location),
    [pendingOrders, selectedOrderIds]
  );
  const mapCenter = selectedOrders[0]?.location ?? { lat: -25.4295, lng: -49.2712 };
  const filteredPendingOrders = useMemo(() => {
    const term = pendingSearch.trim().toLowerCase();
    if (!term) return pendingOrders;
    return pendingOrders.filter((order) => {
      const company = String((order.negotiation as any)?.company?.nomeFantasia ?? '');
      const name = String(order.name ?? '');
      const id = String(order.id ?? '');
      return `${name} ${id} ${company}`.toLowerCase().includes(term);
    });
  }, [pendingOrders, pendingSearch]);
  const truckCapacityLiters = useMemo(() => {
    if (!Array.isArray(selectedTruck?.compartments)) return 0;
    return selectedTruck.compartments.reduce((sum: number, comp: any) => sum + Number(comp?.capacityLiters ?? comp?.capacity ?? 0), 0);
  }, [selectedTruck]);
  const selectedVolumeLiters = useMemo(
    () =>
      pendingOrders
        .filter((order) => selectedOrderIds.includes(order.id))
        .reduce((sum, order) => sum + Number((order.negotiation as any)?.quantity ?? 0), 0),
    [pendingOrders, selectedOrderIds]
  );

  const refreshRoutes = useCallback(async () => {
    setLoading(true);
    try {
      setPendingOrders(mockOrders.filter((o) => String(o.status).toUpperCase().includes('PENDING')));
      setTrucks(mockTrucks);
      setDrivers(mockDrivers);
      if (editingRouteId) {
        const editingRoute = getMockRouteDeliveries().find((route) => route.id === editingRouteId);
        if (editingRoute) {
          setSelectedOrderIds((editingRoute.orders ?? []).map((order) => order.id));
          setSelectedVehicle(String((editingRoute.truck as any)?.plate || ''));
          setSelectedDriverId(String((editingRoute.driver as any)?.id || editingRoute.driverId || ''));
          setScheduledAt(String(editingRoute.scheduledAt || ''));
          setMockRoutes(getMockRouteDeliveries());
          return;
        }
      }
      setSelectedOrderIds((prev) => (prev.length ? prev : mockOrders[0]?.id ? [mockOrders[0].id] : []));
      setSelectedVehicle((prev) => (prev && mockTrucks.some((truck) => truck.plate === prev) ? prev : mockTrucks[0]?.plate ?? ''));
    } catch (err: any) {
      openSnackbar({
        open: true,
        variant: 'alert',
        alert: { color: 'error' },
        message: err?.response?.data?.message || err?.message || 'Falha ao carregar planejador de rotas.'
      } as any);
    } finally {
      setLoading(false);
    }
  }, [editingRouteId]);

  useEffect(() => {
    void refreshRoutes();
  }, [refreshRoutes]);

  const optimizeRoute = async () => {
    if (!selectedOrderIds.length || !selectedVehicle) return;
    setOptimizing(true);
    try {
      // Resumo segue mockado nesta tela.
      setDirections(null);
      setRouteData({
        distanceMeters: 31800 + selectedOrderIds.length * 5400,
        durationSeconds: 4020 + selectedOrderIds.length * 750
      });
    } catch (err: any) {
      openSnackbar({
        open: true,
        variant: 'alert',
        alert: { color: 'error' },
        message: err?.message || 'Não foi possível otimizar a rota.'
      } as any);
    } finally {
      setOptimizing(false);
    }
  };

  const createRoute = async () => {
    if (!scheduledAt || !selectedOrderIds.length) return;
    const orders = selectedOrderIds.map((orderId, idx) => ({ orderId, orderPosition: idx + 1 }));
    const payload = { driverId: selectedDriverId, truckId: selectedTruck?.id, scheduledAt, orders };

    if (!selectedDriverId || !selectedTruck?.id) {
      openSnackbar({
        open: true,
        variant: 'alert',
        alert: { color: 'warning' },
        message: 'Selecione motorista e caminhão para criar uma nova entrega.'
      } as any);
      return;
    }

    setCreating(true);
    try {
      const selectedDriver = drivers.find((d) => d.id === selectedDriverId);
      const selectedTruckModel = trucks.find((t) => t.plate === selectedVehicle);
      const relatedOrders = pendingOrders.filter((order) => selectedOrderIds.includes(order.id));
      const nextRoute: RoutePlannerDelivery = {
        id: editingRouteId || `RP-MOCK-${Date.now()}`,
        status: 'PENDING',
        scheduledAt,
        driverId: selectedDriverId,
        truckId: selectedTruckModel?.id,
        driver: selectedDriver ? { id: selectedDriver.id, name: selectedDriver.name } : null,
        truck: selectedTruckModel ? { id: selectedTruckModel.id, plate: selectedTruckModel.plate } : null,
        orders: relatedOrders,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      upsertMockRouteDelivery(nextRoute);
      setMockRoutes(getMockRouteDeliveries());
      openSnackbar({
        open: true,
        variant: 'alert',
        alert: { color: 'success' },
        message: editingRouteId ? 'Rota atualizada com sucesso.' : 'Rota criada com sucesso.'
      } as any);
      setSelectedOrderIds([]);
      setDirections(null);
      setRouteData(null);
      await refreshRoutes();
    } catch (err: any) {
      openSnackbar({
        open: true,
        variant: 'alert',
        alert: { color: 'error' },
        message: normalizeBusinessError(err)
      } as any);
    } finally {
      setCreating(false);
    }
  };

  return (
    <Permission
      rule={plannerRules}
      fallback={
        <Box sx={{ p: 2 }}>
          <Typography>Você não tem permissão para visualizar o planejador de rotas.</Typography>
        </Box>
      }
    >
      <Stack spacing={2}>
        <Box>
          <Typography variant="h4" fontWeight={600}>
            Logística - Planejador de Rotas
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Planeje entregas, otimize a rota e acompanhe o status de viagem.
          </Typography>
          {editingRouteId ? (
            <Typography variant="caption" color="text.secondary">
              Editando rota: {editingRouteId}
            </Typography>
          ) : null}
        </Box>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, lg: 4 }}>
            <Stack spacing={2}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderColor: selectedOrderIds.length ? 'primary.main' : 'divider',
                  bgcolor: selectedOrderIds.length ? 'action.selected' : 'background.paper'
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {routeHeader}
                  </Typography>
                  <IconButton size="small" onClick={() => setSelectedOrderIds([])}>
                    <CloseOutlined />
                  </IconButton>
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  Arraste os pedidos para alterar a ordem da rota
                </Typography>
                <Stack spacing={1} sx={{ mt: 1.5 }}>
                  {selectedOrderIds.length ? (
                    pendingOrders
                      .filter((order) => selectedOrderIds.includes(order.id))
                      .map((order) => (
                        <Paper key={order.id} variant="outlined" sx={{ p: 1, bgcolor: 'background.default' }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                              <Typography variant="body2" fontWeight={600}>
                                {(order.negotiation as any)?.company?.nomeFantasia || order.name || order.id}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {(order.negotiation as any)?.deliveryAddress?.address || 'Endereco nao informado'}
                              </Typography>
                            </Box>
                            <IconButton
                              size="small"
                              onClick={() => setSelectedOrderIds((prev) => prev.filter((id) => id !== order.id))}
                            >
                              <CloseOutlined />
                            </IconButton>
                          </Stack>
                        </Paper>
                      ))
                  ) : (
                    <Paper variant="outlined" sx={{ p: 1.25 }}>
                      <Typography variant="body2" color="text.secondary">
                        Ponto de origem
                      </Typography>
                    </Paper>
                  )}
                </Stack>
              </Paper>

              <Paper variant="outlined" sx={{ p: 2 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    Pedidos Pendentes
                  </Typography>
                  <Chip size="small" color="primary" label={`${selectedOrderIds.length} selecionado(s)`} />
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  Arraste para atribuir ao caminhão. Clique para selecionar/desselecionar.
                </Typography>

                <Stack direction="row" spacing={1} sx={{ mt: 1.5, mb: 1.5 }}>
                  <TextField
                    size="small"
                    fullWidth
                    placeholder="Pesquisar pedidos..."
                    value={pendingSearch}
                    onChange={(e) => setPendingSearch(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchOutlined />
                        </InputAdornment>
                      )
                    }}
                  />
                  <IconButton size="small" color="inherit" sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                    <FilterOutlined />
                  </IconButton>
                </Stack>

                <List dense sx={{ maxHeight: 360, overflow: 'auto', py: 0 }}>
                  {filteredPendingOrders.map((order) => {
                    const hasLocation = Boolean(readOrderLocation(order));
                    const checked = selectedOrderIds.includes(order.id);
                    return (
                      <ListItem key={order.id} disablePadding sx={{ mb: 0.75 }}>
                        <Paper
                          variant="outlined"
                          onClick={() => {
                            if (!hasLocation) return;
                            if (!selectedTruck) {
                              openSnackbar({
                                open: true,
                                variant: 'alert',
                                alert: { color: 'warning' },
                                message: 'Selecione um caminhão para validar capacidade da carga.'
                              } as any);
                              return;
                            }
                            const orderQty = Number((order.negotiation as any)?.quantity ?? 0);
                            if (checked) {
                              setSelectedOrderIds((prev) => prev.filter((id) => id !== order.id));
                              return;
                            }
                            const nextVolume = selectedVolumeLiters + orderQty;
                            if (truckCapacityLiters > 0 && nextVolume > truckCapacityLiters) {
                              openSnackbar({
                                open: true,
                                variant: 'alert',
                                alert: { color: 'warning' },
                                message: `Capacidade excedida: carga ${nextVolume} L > capacidade ${truckCapacityLiters} L.`
                              } as any);
                              return;
                            }
                            setSelectedOrderIds((prev) => [...prev, order.id]);
                          }}
                          sx={(theme) => ({
                            p: 1.2,
                            width: '100%',
                            cursor: hasLocation ? 'pointer' : 'not-allowed',
                            borderColor: checked ? theme.palette.primary.main : undefined,
                            bgcolor: checked ? theme.palette.action.selected : theme.palette.background.paper,
                            opacity: hasLocation ? 1 : 0.65
                          })}
                        >
                          <Typography variant="body2" fontWeight={700}>
                            {order.name || order.id}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {(order.negotiation as any)?.company?.nomeFantasia || 'Cliente nao informado'}
                          </Typography>
                          <Stack direction="row" justifyContent="space-between" sx={{ mt: 0.75 }}>
                            <Typography variant="caption" color="text.secondary">
                              {(order.negotiation as any)?.service?.name || '--'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {Number((order.negotiation as any)?.quantity ?? 0).toLocaleString('pt-BR')} L
                            </Typography>
                          </Stack>
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <EnvironmentOutlined />
                            {(order.negotiation as any)?.deliveryAddress?.city || 'Cidade nao informada'}
                          </Typography>
                        </Paper>
                      </ListItem>
                    );
                  })}
                </List>
              </Paper>

              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle1" fontWeight={600}>
                  Frota e agendamento
                </Typography>
                <Stack spacing={1.5} sx={{ mt: 1 }}>
                  <TextField
                    label="Data agendada da rota"
                    type="date"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                  <FormControl fullWidth>
                    <InputLabel>Motorista</InputLabel>
                    <Select label="Motorista" value={selectedDriverId} onChange={(e) => setSelectedDriverId(e.target.value)}>
                      {drivers.map((driver) => (
                        <MenuItem key={driver.id} value={driver.id}>
                          {driver.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Typography variant="subtitle2">Frota Disponível</Typography>
                  <List dense sx={{ py: 0 }}>
                    {trucks.map((truck) => {
                      const checked = selectedVehicle === truck.plate;
                      return (
                        <ListItem key={truck.id} disablePadding sx={{ mb: 0.75 }}>
                          <Paper
                            variant="outlined"
                            onClick={() => setSelectedVehicle(truck.plate || '')}
                            sx={(theme) => ({
                              p: 1,
                              width: '100%',
                              cursor: 'pointer',
                              borderColor: checked ? theme.palette.primary.main : undefined,
                            bgcolor: checked ? theme.palette.action.selected : theme.palette.background.paper,
                              opacity: 1
                            })}
                          >
                            <ListItemText
                              primary={truck.plate || truck.name || truck.id}
                              secondary={truck.name || 'Veiculo da frota'}
                            />
                          </Paper>
                        </ListItem>
                      );
                    })}
                  </List>
                </Stack>
              </Paper>

              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle1" fontWeight={600}>
                  Compartimentos do caminhão
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  {selectedTruck ? `Caminhão: ${selectedTruck.plate || selectedTruck.name || selectedTruck.id}` : 'Selecione um caminhão'}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                  Carga selecionada: {selectedVolumeLiters} L / Capacidade: {truckCapacityLiters || '--'} L
                </Typography>
                <List dense>
                  {Array.isArray(selectedTruck?.compartments) && selectedTruck.compartments.length > 0 ? (
                    selectedTruck.compartments.map((comp: any, idx: number) => (
                      <ListItem key={String(comp?.id ?? idx)} disablePadding>
                        <ListItemText primary={comp?.name || `Compartimento ${idx + 1}`} secondary={`Capacidade: ${comp?.capacityLiters ?? comp?.capacity ?? '--'}`} />
                      </ListItem>
                    ))
                  ) : (
                    <ListItem disablePadding>
                      <ListItemText primary="Sem compartimentos mapeados para este caminhão." />
                    </ListItem>
                  )}
                </List>
              </Paper>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, lg: 8 }}>
            <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="subtitle1" fontWeight={600}>
                  Mapa Interativo
                </Typography>
              {!apiKey ? (
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  Configure `VITE_GOOGLE_MAPS_API_KEY` para habilitar o mapa.
                </Typography>
              ) : (
                <LoadScript googleMapsApiKey={apiKey}>
                  <GoogleMap mapContainerStyle={mapContainerStyle} center={mapCenter} zoom={10}>
                    {selectedOrders.map((item) => (
                      <Marker key={item.order.id} position={item.location!} title={item.order.name || item.order.id} />
                    ))}
                    {directions && <DirectionsRenderer directions={directions} />}
                  </GoogleMap>
                </LoadScript>
              )}
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle1" fontWeight={600}>
                Resumo da rota
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Distância: {routeData ? `${(routeData.distanceMeters / 1000).toFixed(1)} km` : '--'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Duração: {routeData ? `${Math.round(routeData.durationSeconds / 60)} min` : '--'}
              </Typography>
              <Stack direction="row" spacing={1.5} sx={{ mt: 1.5 }}>
                <Button variant="outlined" disabled={!selectedOrderIds.length || !selectedVehicle || optimizing} onClick={() => void optimizeRoute()}>
                  {optimizing ? 'Otimizando...' : 'Otimizar rota'}
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  disabled={creating || !scheduledAt || !selectedOrderIds.length}
                  onClick={() => void createRoute()}
                >
                  {creating ? 'Criando...' : 'Criar rota'}
                </Button>
              </Stack>
            </Paper>
          </Grid>
        </Grid>

      </Stack>
    </Permission>
  );
}
