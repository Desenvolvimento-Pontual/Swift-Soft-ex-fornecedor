import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import type { LogisticsOrder } from 'types/logisticsOrders';

import { STATUS_TAB_API, statusTabLabel } from './logisticsOrderStatus';

const EDITABLE_STATUSES: { value: string; label: string }[] = (
  ['pending', 'processing', 'completed', 'planned', 'delayed'] as const
).map((k) => ({
  value: STATUS_TAB_API[k],
  label: statusTabLabel[k]
}));

type Props = {
  open: boolean;
  saving: boolean;
  order: LogisticsOrder | null;
  name: string;
  description: string;
  status: string;
  onNameChange: (v: string) => void;
  onDescriptionChange: (v: string) => void;
  onStatusChange: (v: string) => void;
  onClose: () => void;
  onSubmit: () => void;
};

export default function LogisticsOrderEditDialogSection({
  open,
  saving,
  order,
  name,
  description,
  status,
  onNameChange,
  onDescriptionChange,
  onStatusChange,
  onClose,
  onSubmit
}: Props) {
  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Editar pedido</DialogTitle>
      <DialogContent dividers>
        {order ? (
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
            ID: {order.id}
          </Typography>
        ) : null}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 0.5 }}>
          <TextField label="Nome" fullWidth value={name} onChange={(e) => onNameChange(e.target.value)} disabled={saving} />
          <TextField
            label="Descrição"
            fullWidth
            multiline
            minRows={2}
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            disabled={saving}
          />
          <TextField label="Status" select fullWidth value={status} onChange={(e) => onStatusChange(e.target.value)} disabled={saving}>
            {EDITABLE_STATUSES.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={onSubmit} disabled={saving || !order}>
          {saving ? 'Salvando…' : 'Salvar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
