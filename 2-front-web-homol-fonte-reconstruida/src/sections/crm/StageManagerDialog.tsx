import { useEffect, useState } from 'react';

import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';

import PlusOutlined from '@ant-design/icons/PlusOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';

import { listStages, createStage, updateStage, deleteStage, patchStage, type Stage } from 'api/stages';
import { openSnackbar } from 'api/snackbar';
import Permission from 'components/Permission';
import {
  CRM_STAGES_CREATE_RULES,
  CRM_STAGES_DELETE_RULES,
  CRM_STAGES_UPDATE_RULES
} from 'constants/crmPermissions';
import { usePermission } from 'hooks/usePermission';

type Props = {
  open: boolean;
  /** Id do funil cujas etapas serão gerenciadas. */
  funnelId: string;
  funnelName?: string | null;
  onClose: () => void;
  onChanged?: () => void;
};

export default function StageManagerDialog({ open, funnelId, funnelName, onClose, onChanged }: Props) {
  const canCreateStage = usePermission([...CRM_STAGES_CREATE_RULES]);
  const canUpdateStage = usePermission([...CRM_STAGES_UPDATE_RULES]);
  const canDeleteStage = usePermission([...CRM_STAGES_DELETE_RULES]);
  const canReorderStages = canUpdateStage;

  const [stages, setStages] = useState<Stage[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<Stage | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const resetForm = () => {
    setName('');
    setEditing(null);
  };

  const load = async () => {
    if (!funnelId) return;
    setLoading(true);
    try {
      const res = await listStages({ funnelId, limit: 200, page: 1 });
      const list = res.data ?? [];
      list.sort((a, b) => {
        const ao = typeof a.order === 'number' ? a.order : 9999;
        const bo = typeof b.order === 'number' ? b.order : 9999;
        return ao - bo;
      });
      setStages(list);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao carregar etapas',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && funnelId) {
      load();
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, funnelId]);

  const handleSave = async () => {
    if (!funnelId) return;
    if (editing ? !canUpdateStage : !canCreateStage) return;
    if (!name.trim()) {
      openSnackbar({
        open: true,
        message: 'Informe o nome da etapa.',
        variant: 'alert',
        alert: { color: 'warning' }
      } as any);
      return;
    }
    const payload: any = {
      name: name.trim(),
      funnelId
    };

    // Calcula próxima ordem disponível (para novas etapas)
    const maxOrder = stages.reduce((max, s) => {
      const val = typeof s.order === 'number' ? s.order : 0;
      return val > max ? val : max;
    }, 0);

    try {
      setSaving(true);
      if (editing) {
        // Mantém a ordem atual ao editar
        if (typeof editing.order === 'number' && !Number.isNaN(editing.order)) {
          payload.order = editing.order;
        }
        await updateStage(editing.id, payload);
        openSnackbar({
          open: true,
          message: 'Etapa atualizada com sucesso!',
          variant: 'alert',
          alert: { color: 'success' }
        } as any);
      } else {
        payload.order = maxOrder + 1;
        await createStage(payload);
        openSnackbar({
          open: true,
          message: 'Etapa criada com sucesso!',
          variant: 'alert',
          alert: { color: 'success' }
        } as any);
      }
      resetForm();
      await load();
      onChanged?.();
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao salvar etapa',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (stage: Stage) => {
    setEditing(stage);
    setName(stage.name);
  };

  const [deleteTarget, setDeleteTarget] = useState<Stage | null>(null);

  const handleDelete = (stage: Stage) => {
    setDeleteTarget(stage);
  };

  const handleDropReorder = async (fromIndex: number, toIndex: number) => {
    if (!canReorderStages) return;
    if (fromIndex === toIndex) return;
    const reordered = [...stages];
    const [removed] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, removed);

    try {
      setSaving(true);
      await Promise.all(
        reordered.map((s, idx) =>
          patchStage(s.id, {
            order: idx + 1
          })
        )
      );
      setStages(
        reordered.map((s, idx) => ({
          ...s,
          order: idx + 1
        }))
      );
      onChanged?.();
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao reordenar etapas',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="md">
      <DialogTitle>
        Gerenciar etapas
        {funnelName && (
          <Typography variant="subtitle2" color="text.secondary">
            {funnelName}
          </Typography>
        )}
      </DialogTitle>
      <DialogContent dividers>
        <Box sx={{ mb: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <TextField
            fullWidth
            label="Nome da etapa"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Permission rule={editing ? [...CRM_STAGES_UPDATE_RULES] : [...CRM_STAGES_CREATE_RULES]}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<PlusOutlined />}
              onClick={handleSave}
              disabled={saving}
            >
              {editing ? 'Salvar' : 'Adicionar'}
            </Button>
          </Permission>
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell width={80}>Ordem</TableCell>
                <TableCell>Nome</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!loading && stages.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3}>
                    <Typography variant="body2" color="text.secondary">
                      Nenhuma etapa cadastrada para este funil.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {stages.map((s, index) => (
                <TableRow
                  key={s.id}
                  hover
                  onDragOver={(e) => {
                    e.preventDefault();
                  }}
                  onDrop={() => {
                    if (dragIndex !== null) {
                      handleDropReorder(dragIndex, index);
                      setDragIndex(null);
                    }
                  }}
                >
                  <TableCell>
                    <IconButton
                      size="small"
                      sx={{ cursor: canReorderStages ? 'grab' : 'default', mr: 1 }}
                      draggable={canReorderStages}
                      onDragStart={() => canReorderStages && setDragIndex(index)}
                    >
                      <span style={{ fontSize: 14 }}>⋮⋮</span>
                    </IconButton>
                    {s.order ?? index + 1}
                  </TableCell>
                  <TableCell>{s.name}</TableCell>
                  <TableCell align="right">
                    <Permission rule={[...CRM_STAGES_UPDATE_RULES]}>
                      <Tooltip title="Editar etapa">
                        <IconButton size="small" onClick={() => handleEdit(s)}>
                          <EditOutlined style={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </Permission>
                    <Permission rule={[...CRM_STAGES_DELETE_RULES]}>
                      <Tooltip title="Excluir etapa">
                        <IconButton size="small" onClick={() => handleDelete(s)}>
                          <DeleteOutlined style={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </Permission>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          Fechar
        </Button>
      </DialogActions>
      {deleteTarget && (
        <Dialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle>Confirmar exclusão</DialogTitle>
          <DialogContent dividers>
            <Typography variant="body2" color="text.secondary">
              Deseja realmente excluir a etapa{' '}
              <strong>{deleteTarget.name}</strong>?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Permission rule={[...CRM_STAGES_DELETE_RULES]}>
            <Button
              color="error"
              variant="contained"
              onClick={async () => {
                const target = deleteTarget;
                setDeleteTarget(null);
                if (!target) return;
                try {
                  await deleteStage(target.id);
                  openSnackbar({
                    open: true,
                    message: 'Etapa excluída com sucesso!',
                    variant: 'alert',
                    alert: { color: 'success' }
                  } as any);
                  await load();
                  onChanged?.();
                } catch (err: any) {
                  openSnackbar({
                    open: true,
                    message: err?.response?.data?.message || 'Falha ao excluir etapa',
                    variant: 'alert',
                    alert: { color: 'error' }
                  } as any);
                }
              }}
            >
              Excluir
            </Button>
            </Permission>
          </DialogActions>
        </Dialog>
      )}
    </Dialog>
  );
}

