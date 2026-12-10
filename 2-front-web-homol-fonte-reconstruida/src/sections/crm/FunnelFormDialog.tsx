import { useState, useEffect } from 'react';

import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

import { createFunnel, updateFunnel, type Funnel } from 'api/funnels';
import { listStages } from 'api/stages';
import { openSnackbar } from 'api/snackbar';
import FunnelColorPicker, { FUNNEL_COLOR_PRESETS, parseFunnelColor } from 'sections/crm/FunnelColorPicker';

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
  /** Chamado após edição; usado para refetch no backend. */
  onUpdated?: () => void;
  mode?: 'create' | 'edit';
  funnel?: Funnel | null;
};

export default function FunnelFormDialog({ open, onClose, onCreated, onUpdated, mode = 'create', funnel }: Props) {
  const theme = useTheme();

  const [name, setName] = useState(funnel?.name || '');
  const [description, setDescription] = useState(funnel?.description || '');
  const [team, setTeam] = useState(
    (funnel as any)?.teamName || (funnel as any)?.team?.name || (funnel as any)?.team || 'Interno'
  );
  const [color, setColor] = useState<string>(FUNNEL_COLOR_PRESETS[1]);
  const [saving, setSaving] = useState(false);
  const [stageCount, setStageCount] = useState(0);
  const [stageCountLoading, setStageCountLoading] = useState(false);

  const readFunnelColor = (f?: Funnel | null) =>
    parseFunnelColor((f as any)?.color ?? (f as any)?.headerColor ?? (f as any)?.barColor);

  useEffect(() => {
    if (open) {
      setName(funnel?.name || '');
      setDescription(funnel?.description || '');
      setTeam(
        (funnel as any)?.teamName || (funnel as any)?.team?.name || (funnel as any)?.team || 'Interno'
      );
      setColor(readFunnelColor(funnel));
      if (mode === 'edit' && funnel?.id) {
        setStageCountLoading(true);
        listStages({ funnelId: funnel.id })
          .then((res) => setStageCount((res.data ?? []).length))
          .catch(() => setStageCount(0))
          .finally(() => setStageCountLoading(false));
      } else {
        setStageCount(0);
      }
    }
  }, [open, funnel, mode]);

  const handleExited = () => {
    setName(funnel?.name || '');
    setDescription(funnel?.description || '');
    setTeam(
      (funnel as any)?.teamName || (funnel as any)?.team?.name || (funnel as any)?.team || 'Interno'
    );
    setColor(readFunnelColor(funnel));
    setSaving(false);
    setStageCount(0);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      openSnackbar({
        open: true,
        message: 'Informe o nome do funil.',
        variant: 'alert',
        alert: { color: 'warning' }
      } as any);
      return;
    }

    const payload: Record<string, any> = {
      name: name.trim(),
      description: description.trim() || '',
      team: team || 'Interno',
      color: parseFunnelColor(color)
    };
    if (mode === 'edit' && funnel && (funnel as any).teamId) {
      payload.teamId = (funnel as any).teamId;
    }

    try {
      setSaving(true);
      if (mode === 'edit' && funnel) {
        await updateFunnel(funnel.id, payload);
        openSnackbar({
          open: true,
          message: 'Funil atualizado com sucesso!',
          variant: 'alert',
          alert: { color: 'success' }
        } as any);
        onUpdated?.();
      } else {
        await createFunnel(payload);
        openSnackbar({
          open: true,
          message: 'Funil criado com sucesso!',
          variant: 'alert',
          alert: { color: 'success' }
        } as any);
        onCreated?.();
      }
      onClose();
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao criar funil',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      TransitionProps={{ onExited: handleExited }}
    >
      <DialogTitle>{mode === 'edit' ? 'Editar Funil' : 'Novo Funil'}</DialogTitle>
      <DialogContent dividers sx={{ pt: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            fullWidth
            label="Nome do Funil"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            fullWidth
            label="Descrição"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            multiline
            minRows={3}
          />
          <TextField
            select
            fullWidth
            label="Equipe"
            value={team}
            onChange={(e) => setTeam(e.target.value)}
          >
            <MenuItem value="Interno">Interno</MenuItem>
            <MenuItem value="Comercial">Comercial</MenuItem>
            <MenuItem value="Outros">Outros</MenuItem>
          </TextField>

          <Box sx={{ py: 1, px: 1.5, borderRadius: 1, bgcolor: theme.palette.action.hover }}>
            <Typography variant="body2" color="text.secondary">
              Etapas existentes
            </Typography>
            <Typography variant="subtitle1" fontWeight={600}>
              {stageCountLoading ? 'Carregando…' : `${stageCount} etapa${stageCount === 1 ? '' : 's'}`}
            </Typography>
          </Box>

          <FunnelColorPicker value={color} onChange={setColor} />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={saving} sx={{ color: theme.palette.text.secondary }}>
          Cancelar
        </Button>
        <Button onClick={handleSave} variant="contained" color="primary" disabled={saving}>
          {mode === 'edit' ? 'Salvar' : 'Criar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
