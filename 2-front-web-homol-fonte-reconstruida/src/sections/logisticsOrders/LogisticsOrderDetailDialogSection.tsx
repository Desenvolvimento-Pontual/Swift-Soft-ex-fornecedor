import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

import type { LogisticsOrder } from 'types/logisticsOrders';

import LogisticsOrdersRequirementsCell from './LogisticsOrdersRequirementsCell';
import { logisticsOrderStatusChipSx, logisticsOrderStatusLabel } from './logisticsOrderStatus';

type Props = {
  open: boolean;
  loading: boolean;
  order: LogisticsOrder | null;
  onClose: () => void;
};

export default function LogisticsOrderDetailDialogSection({ open, loading, order, onClose }: Props) {
  const theme = useTheme();
  const neg = order?.negotiation;
  const payload = (neg?.payload as Record<string, unknown> | undefined) ?? {};

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Pedido</DialogTitle>
      <DialogContent dividers>
        {loading ? (
          <Typography color="text.secondary">Carregando…</Typography>
        ) : !order ? (
          <Typography color="text.secondary">Nenhum dado.</Typography>
        ) : (
          <Stack spacing={1.5}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Identificador
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {order.id}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Nome
              </Typography>
              <Typography variant="body1">{order.name ?? '—'}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Descrição
              </Typography>
              <Typography variant="body2">{order.description ?? '—'}</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="caption" color="text.secondary">
                Status
              </Typography>
              <Chip
                size="small"
                label={logisticsOrderStatusLabel(order.status as string)}
                sx={{ ...logisticsOrderStatusChipSx(order.status as string, theme) }}
              />
            </Box>
            <Divider />
            <Typography variant="subtitle2">Negociação</Typography>
            {neg ? (
              <>
                <Typography variant="body2">
                  <strong>Cliente:</strong>{' '}
                  {neg.company?.nomeFantasia ?? neg.company?.razaoSocial ?? neg.company?.name ?? '—'}
                </Typography>
                <Typography variant="body2">
                  <strong>Produto:</strong> {neg.service?.name ?? '—'}
                </Typography>
                <Typography variant="body2">
                  <strong>Volume:</strong> {neg.quantity ?? '—'}
                </Typography>
                <Typography variant="body2">
                  <strong>Data de entrega (payload):</strong> {String(payload.deliveryDate ?? '—')}
                </Typography>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Requisitos
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <LogisticsOrdersRequirementsCell negotiation={neg} />
                  </Box>
                </Box>
              </>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Sem negociação vinculada na resposta.
              </Typography>
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fechar</Button>
      </DialogActions>
    </Dialog>
  );
}
