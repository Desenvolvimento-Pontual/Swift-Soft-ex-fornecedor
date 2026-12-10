import { useEffect, useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';

import { createCompartment, deleteCompartment, listCompartments } from 'api/compartments';
import { createTank, getTank, updateTank } from 'api/tanks';
import { openSnackbar } from 'api/snackbar';

import type { FleetLinkedTank } from './types';

type Props = {
  open: boolean;
  onClose: () => void;
  /** Caminhão fixo (ex.: modal de frota com caminhão já selecionado). */
  truckId?: string;
  editingTankId?: string | null;
  /** Se `false`, cria tanque avulso (sem vínculo com caminhão). */
  requireTruckLink?: boolean;
  /** Quando `truckId` não vem, o usuário escolhe (ex.: aba Tanque na listagem). */
  truckOptions?: Array<{ id: string; label: string }>;
  onCreated: (tank: FleetLinkedTank) => void;
};

const emptyCompartment = (): { capacityLiters: string; compartmentDescription: string } => ({
  capacityLiters: '',
  compartmentDescription: ''
});

const formatLitersInput = (value: string) => {
  const digitsOnly = value.replace(/\D/g, '');
  if (!digitsOnly) return '';
  return Number(digitsOnly).toLocaleString('pt-BR');
};

const parseLiters = (value: string): number | undefined => {
  const raw = String(value ?? '').trim().replace(/\./g, '').replace(',', '.');
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
};

export default function FleetTankQuickCreateDialog({
  open,
  onClose,
  truckId: truckIdProp,
  editingTankId,
  requireTruckLink = true,
  truckOptions,
  onCreated
}: Props) {
  const [selectedTruckId, setSelectedTruckId] = useState('');
  const [name, setName] = useState('Tanque');
  const [identifier, setIdentifier] = useState('');
  const [capacityLiters, setCapacityLiters] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<FleetLinkedTank['status']>('');
  const [statusReason, setStatusReason] = useState('');
  const [compartments, setCompartments] = useState<Array<{ capacityLiters: string; compartmentDescription: string }>>([emptyCompartment()]);
  const [saving, setSaving] = useState(false);

  const fixedTruckId = truckIdProp?.trim() ?? '';
  const needsTruckPick = requireTruckLink && !fixedTruckId;
  const resolvedTruckId = fixedTruckId || selectedTruckId.trim();
  const isEditing = Boolean(editingTankId);

  useEffect(() => {
    if (!open) return;
    setSelectedTruckId('');
    setName('Tanque');
    setIdentifier('');
    setCapacityLiters('');
    setDescription('');
    setStatus('');
    setStatusReason('');
    setCompartments([emptyCompartment()]);
  }, [open]);

  useEffect(() => {
    if (!open || !editingTankId) return;
    let cancelled = false;
    setSaving(true);
    void (async () => {
      try {
        const tank = await getTank(editingTankId);
        const compsRes = await listCompartments({ page: 1, limit: 200, tankId: editingTankId });
        if (cancelled) return;
        setSelectedTruckId(String((tank as any).truckId ?? (tank as any).truck_id ?? ''));
        setName(String(tank.name ?? 'Tanque'));
        setIdentifier(String(tank.identifier ?? ''));
        setCapacityLiters(String(Number(tank.capacityLiters ?? 0).toLocaleString('pt-BR')));
        setDescription(String(tank.description ?? ''));
        setStatus((String(tank.status ?? '') as FleetLinkedTank['status']) || '');
        setStatusReason(String(tank.statusReason ?? ''));
        const rows = (compsRes?.data ?? []).map((c: any) => ({
          capacityLiters: String(c.capacityLiters ?? c.capacity ?? ''),
          compartmentDescription: String(c.description ?? c.fuelType ?? '')
        }));
        setCompartments(rows.length > 0 ? rows : [emptyCompartment()]);
      } catch {
        if (!cancelled) {
          openSnackbar({ open: true, message: 'Falha ao carregar tanque para edição.', variant: 'alert', alert: { color: 'error' } } as any);
        }
      } finally {
        if (!cancelled) setSaving(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, editingTankId]);

  const handleSave = async () => {
    if (requireTruckLink && !resolvedTruckId) {
      openSnackbar({
        open: true,
        message: needsTruckPick ? 'Selecione o caminhão ao qual o tanque será vinculado.' : 'Caminhão não informado.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
      return;
    }
    const idf = identifier.trim() || `TK-${Date.now()}`;
    const cap = parseLiters(capacityLiters);
    const comps = compartments.filter((c) => String(c.capacityLiters ?? '').trim());
    const totalFromComps = comps.reduce((acc, c) => acc + (parseLiters(String(c.capacityLiters).replace(/\./g, '')) ?? 0), 0);
    const capacityFinal = cap ?? (totalFromComps > 0 ? totalFromComps : undefined);
    if (!capacityFinal) {
      openSnackbar({
        open: true,
        message: 'Informe a capacidade do tanque ou preencha ao menos um compartimento com capacidade.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
      return;
    }
    try {
      setSaving(true);
      const tankPayload = {
        name: name.trim() || 'Tanque',
        identifier: idf,
        capacityLiters: capacityFinal,
        description: description.trim() || undefined,
        status: status || undefined,
        statusReason: status && status !== 'active' ? statusReason.trim() || undefined : undefined
      } as Parameters<typeof createTank>[0];
      if (requireTruckLink && resolvedTruckId) {
        tankPayload.truckId = resolvedTruckId;
      }
      if (!requireTruckLink && selectedTruckId.trim()) {
        tankPayload.truckId = selectedTruckId.trim();
      }
      const tank = isEditing && editingTankId ? await updateTank(editingTankId, tankPayload) : await createTank(tankPayload);
      const tankId = tank.id;
      const rows = comps.length > 0 ? comps : [];
      if (isEditing) {
        const existingComps = await listCompartments({ page: 1, limit: 200, tankId });
        await Promise.all(
          (existingComps?.data ?? [])
            .filter((c: any) => c?.id)
            .map((c: any) => deleteCompartment(c.id))
        );
      }
      for (let idx = 0; idx < rows.length; idx += 1) {
        const c = rows[idx];
        const capL = parseLiters(String(c.capacityLiters).replace(/\./g, '').replace(/\s/g, '')) ?? 0;
        await createCompartment({
          tankId,
          sequence: idx + 1,
          name: `Compartimento ${idx + 1}`,
          capacityLiters: capL,
          description: c.compartmentDescription.trim() || undefined
        });
      }
      const linked: FleetLinkedTank = {
        serverId: tankId,
        name: tank.name,
        identifier: tank.identifier,
        capacityLiters: Number(tank.capacityLiters).toLocaleString('pt-BR'),
        description: String(tank.description ?? ''),
        status: (tank.status as FleetLinkedTank['status']) || status || '',
        statusReason: String(tank.statusReason ?? statusReason ?? ''),
        compartments:
          rows.length > 0
            ? rows.map((r) => ({ capacityLiters: r.capacityLiters, fuelType: r.compartmentDescription }))
            : [{ capacityLiters: '', fuelType: '' }]
      };
      openSnackbar({
        open: true,
        message: isEditing ? 'Tanque atualizado.' : 'Tanque cadastrado.',
        variant: 'alert',
        alert: { color: 'success' }
      } as any);
      onCreated(linked);
      onClose();
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || err?.message || 'Falha ao cadastrar tanque.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} fullWidth maxWidth="sm">
      <DialogTitle>{isEditing ? 'Editar tanque' : 'Cadastrar tanque'}</DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Os compartimentos são criados neste tanque.
          {requireTruckLink ? ' É necessário um caminhão já cadastrado ou selecionado.' : ''}
        </Typography>
        {needsTruckPick && truckOptions && truckOptions.length > 0 ? (
          <TextField
            select
            fullWidth
            label="Caminhão"
            value={selectedTruckId}
            onChange={(e) => setSelectedTruckId(e.target.value)}
            SelectProps={{ native: true }}
            InputLabelProps={{ shrink: true }}
            required
          >
            <option value="">Selecione...</option>
            {truckOptions.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </TextField>
        ) : null}
        {needsTruckPick && (!truckOptions || truckOptions.length === 0) ? (
          <Typography variant="body2" color="warning.main">
            Não há caminhões cadastrados. Cadastre um caminhão antes de criar um tanque.
          </Typography>
        ) : null}
        <TextField label="Nome" value={name} onChange={(e) => setName(e.target.value)} fullWidth />
        <TextField label="Identificador" value={identifier} onChange={(e) => setIdentifier(e.target.value)} fullWidth placeholder="Ex.: TK-001" />
        <TextField
          label="Capacidade total (L)"
          value={capacityLiters}
          onChange={(e) => setCapacityLiters(formatLitersInput(e.target.value))}
          fullWidth
          helperText="Opcional se a soma dos compartimentos for usada."
        />
        <TextField
          select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as FleetLinkedTank['status'])}
          fullWidth
          SelectProps={{ native: true }}
        >
          <option value="">—</option>
          <option value="active">Ativo</option>
          <option value="inactive">Inativo</option>
          <option value="maintenance">Em manutenção</option>
          <option value="blocked">Bloqueado</option>
        </TextField>
        {status && status !== 'active' && (
          <TextField label="Motivo do status" value={statusReason} onChange={(e) => setStatusReason(e.target.value)} fullWidth />
        )}
        <TextField label="Descrição" value={description} onChange={(e) => setDescription(e.target.value)} fullWidth multiline minRows={2} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="subtitle2">Compartimentos</Typography>
          <Button
            size="small"
            startIcon={<PlusOutlined />}
            onClick={() => setCompartments((prev) => [...prev, emptyCompartment()])}
          >
            Adicionar
          </Button>
        </Box>
        {compartments.map((comp, idx) => (
          <Box key={idx} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr auto' }, gap: 1, alignItems: 'center' }}>
            <TextField
              size="small"
              label="Capacidade (L)"
              value={comp.capacityLiters}
              onChange={(e) => {
                const v = formatLitersInput(e.target.value);
                setCompartments((prev) => {
                  const next = [...prev];
                  next[idx] = { ...next[idx], capacityLiters: v };
                  return next;
                });
              }}
            />
            <TextField
              size="small"
              label="Descrição"
              value={comp.compartmentDescription}
              onChange={(e) => {
                const v = e.target.value;
                setCompartments((prev) => {
                  const next = [...prev];
                  next[idx] = { ...next[idx], compartmentDescription: v };
                  return next;
                });
              }}
              placeholder="Ex.: observações sobre o compartimento"
              fullWidth
            />
            <IconButton
              size="small"
              color="error"
              disabled={compartments.length <= 1}
              onClick={() => setCompartments((prev) => prev.filter((_, i) => i !== idx))}
            >
              <DeleteOutlined />
            </IconButton>
          </Box>
        ))}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={
            saving ||
            (needsTruckPick && (!truckOptions?.length || !selectedTruckId.trim()))
          }
        >
          {saving ? 'Salvando...' : 'Cadastrar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
