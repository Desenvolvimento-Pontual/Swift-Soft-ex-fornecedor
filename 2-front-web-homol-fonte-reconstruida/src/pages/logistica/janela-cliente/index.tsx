import { useMemo, useState } from 'react';

import CarOutlined from '@ant-design/icons/CarOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import ClockCircleOutlined from '@ant-design/icons/ClockCircleOutlined';
import EnvironmentOutlined from '@ant-design/icons/EnvironmentOutlined';
import InboxOutlined from '@ant-design/icons/InboxOutlined';
import ReloadOutlined from '@ant-design/icons/ReloadOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import Permission from 'components/Permission';
import { getMockRouteDeliveries } from 'mocks/logisticsLinkedMock';

const rules = ['orders.read', 'fleet.logistics.read'];

type DeliveryStep = {
  key: string;
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
};

function etaFromStatus(status: string | null | undefined): string {
  if (status === 'COMPLETED') return 'Concluída';
  if (status === 'IN_PROGRESS') return '15 min';
  return '45 min';
}

function activeStepIndex(status: string | null | undefined): number {
  if (status === 'PENDING') return 0;
  if (status === 'IN_PROGRESS') return 2;
  if (status === 'COMPLETED') return 3;
  return 0;
}

export default function LogisticsClientWindowPage() {
  const route = useMemo(() => {
    const routes = getMockRouteDeliveries();
    return routes.find((r) => r.status === 'IN_PROGRESS') ?? routes[0] ?? null;
  }, []);

  const [selectedOrderId, setSelectedOrderId] = useState(route?.orders?.[0]?.id || '');
  const [trackingModalOpen, setTrackingModalOpen] = useState(false);
  const selectedOrder = useMemo(() => (route?.orders ?? []).find((o) => o.id === selectedOrderId) ?? route?.orders?.[0] ?? null, [route, selectedOrderId]);
  const clientName =
    (selectedOrder?.negotiation as any)?.company?.nomeFantasia ||
    (selectedOrder?.negotiation as any)?.company?.name ||
    selectedOrder?.name ||
    'Cliente da entrega';
  const trackingStatus = (selectedOrder?.status as string | undefined) || route?.status;
  const currentStep = activeStepIndex(trackingStatus);

  const steps: DeliveryStep[] = [
    { key: 'confirmed', label: 'Pedido Confirmado', icon: <InboxOutlined /> },
    { key: 'transit', label: 'Em Trânsito', icon: <CarOutlined /> },
    { key: 'next-stop', label: 'Próxima Parada', subtitle: clientName, icon: <EnvironmentOutlined /> },
    { key: 'delivered', label: 'Entregue', icon: <CheckCircleOutlined /> }
  ];

  return (
    <Permission
      rule={rules}
      fallback={
        <Box sx={{ p: 2 }}>
          <Typography>Você não tem permissão para visualizar a janela do cliente.</Typography>
        </Box>
      }
    >
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Rastreamento de Entrega
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {clientName} • Acompanhe sua entrega em tempo real
          </Typography>
        </Box>

        <Card variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
            Clientes/Pedidos desta rota
          </Typography>
          <Stack spacing={1}>
            {(route?.orders ?? []).map((order) => {
              const selected = selectedOrder?.id === order.id;
              return (
                <Paper
                  key={order.id}
                  variant="outlined"
                  onClick={() => {
                    setSelectedOrderId(order.id);
                    setTrackingModalOpen(true);
                  }}
                  sx={{
                    p: 1.25,
                    cursor: 'pointer',
                    borderColor: selected ? 'primary.main' : 'divider',
                    bgcolor: selected ? 'action.selected' : 'background.paper'
                  }}
                >
                  <Typography variant="body2" fontWeight={700}>
                    {order.name || order.id}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {(order.negotiation as any)?.company?.nomeFantasia || (order.negotiation as any)?.company?.name || 'Cliente sem identificação'}
                  </Typography>
                </Paper>
              );
            })}
          </Stack>
        </Card>
      </Stack>

      <Dialog open={trackingModalOpen} onClose={() => setTrackingModalOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Rastreamento de Entrega</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ p: 2.5, bgcolor: 'action.hover', borderRadius: 2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'primary.lighter',
                      color: 'primary.main'
                    }}
                  >
                    <CarOutlined />
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Previsão de Chegada
                    </Typography>
                    <Typography variant="h2" color="primary.main" sx={{ lineHeight: 1.1 }}>
                      {etaFromStatus(trackingStatus)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <ClockCircleOutlined />
                      {trackingStatus === 'COMPLETED' ? 'Entrega finalizada.' : 'Motorista a 3.2 km de distância'}
                    </Typography>
                  </Box>
                </Stack>

                <IconButton size="small" color="inherit" sx={{ border: '1px solid', borderColor: 'divider' }}>
                  <ReloadOutlined />
                </IconButton>
              </Stack>
            </Card>

            <Card variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
              <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
                Status da Entrega
              </Typography>

              <Stack spacing={1.25}>
                {steps.map((step, index) => {
                  const done = index <= currentStep;
                  const active = index === currentStep;
                  const last = index === steps.length - 1;

                  return (
                    <Box key={step.key} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 0.1 }}>
                        <Box
                          sx={{
                            width: 30,
                            height: 30,
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: done ? 'primary.main' : 'action.disabledBackground',
                            color: done ? 'primary.contrastText' : 'text.disabled',
                            boxShadow: active ? 2 : 'none'
                          }}
                        >
                          {step.icon}
                        </Box>
                        {!last ? <Box sx={{ width: 2, height: 28, bgcolor: done ? 'primary.main' : 'divider', mt: 0.5 }} /> : null}
                      </Box>

                      <Box sx={{ pt: 0.3 }}>
                        <Typography variant="body1" fontWeight={active ? 700 : 500} color={active ? 'text.primary' : 'text.secondary'}>
                          {step.label}
                        </Typography>
                        {step.subtitle ? (
                          <Typography variant="caption" color="text.secondary">
                            {step.subtitle}
                          </Typography>
                        ) : null}
                      </Box>
                    </Box>
                  );
                })}
              </Stack>
            </Card>
          </Stack>
        </DialogContent>
      </Dialog>
    </Permission>
  );
}

