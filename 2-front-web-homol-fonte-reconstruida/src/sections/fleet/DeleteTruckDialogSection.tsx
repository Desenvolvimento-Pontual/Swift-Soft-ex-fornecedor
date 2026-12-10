import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';

import type { Truck } from 'api/trucks';

type Props = {
  open: boolean;
  deleting: boolean;
  target: Truck | null;
  onClose: () => void;
  onConfirm: () => void;
};

export default function DeleteTruckDialogSection({ open, deleting, target, onClose, onConfirm }: Props) {
  return (
    <Dialog open={open} onClose={() => !deleting && onClose()} maxWidth="xs" fullWidth>
      <DialogTitle>Excluir caminhão</DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary">
          Deseja excluir o caminhão <strong>{target?.plate ?? target?.id}</strong>?
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={deleting}>
          Cancelar
        </Button>
        <Button color="error" variant="contained" onClick={onConfirm} disabled={deleting}>
          {deleting ? 'Excluindo...' : 'Excluir'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

