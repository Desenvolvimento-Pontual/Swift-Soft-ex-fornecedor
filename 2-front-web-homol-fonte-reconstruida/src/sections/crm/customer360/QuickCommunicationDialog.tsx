import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';

import type { TaskType } from 'api/tasks';
import { logCustomerCommunication } from 'api/customerProfile360';
import { openSnackbar } from 'api/snackbar';

const TYPES: Array<{ value: TaskType; label: string }> = [
  { value: 'EMAIL', label: 'E-mail' },
  { value: 'CALL', label: 'Ligação' },
  { value: 'MEETING', label: 'Reunião' },
  { value: 'WHATSAPP', label: 'WhatsApp' },
  { value: 'IN_PERSON_VISIT', label: 'Visita presencial' }
];

type QuickCommunicationDialogProps = {
  open: boolean;
  customerId: string;
  onClose: () => void;
  onSuccess: () => void;
};

export default function QuickCommunicationDialog({
  open,
  customerId,
  onClose,
  onSuccess
}: QuickCommunicationDialogProps) {
  const [type, setType] = useState<TaskType>('CALL');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    if (submitting) return;
    onClose();
  };

  const handleSubmit = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      openSnackbar({ open: true, message: 'Informe um título.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }
    setSubmitting(true);
    try {
      await logCustomerCommunication(customerId, {
        type,
        title: trimmed,
        description: description.trim() || undefined
      });
      openSnackbar({ open: true, message: 'Comunicação registrada.', variant: 'alert', alert: { color: 'success' } } as any);
      setTitle('');
      setDescription('');
      onSuccess();
      onClose();
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Falha ao registrar comunicação.';
      openSnackbar({ open: true, message: msg, variant: 'alert', alert: { color: 'error' } } as any);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Nova comunicação</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ pt: 0.5 }}>
          <TextField select label="Tipo" value={type} onChange={(e) => setType(e.target.value as TaskType)} fullWidth>
            {TYPES.map((t) => (
              <MenuItem key={t.value} value={t.value}>
                {t.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField label="Título" value={title} onChange={(e) => setTitle(e.target.value)} required fullWidth />
          <TextField
            label="Descrição"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            multiline
            minRows={3}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={submitting}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Salvando...' : 'Registrar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
