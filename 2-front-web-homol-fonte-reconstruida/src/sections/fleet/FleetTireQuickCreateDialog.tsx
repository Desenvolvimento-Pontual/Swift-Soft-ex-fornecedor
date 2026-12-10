import { useEffect, useState } from 'react';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { createFleetTire, getFleetTire, updateFleetTire } from 'api/fleetTires';
import { openSnackbar } from 'api/snackbar';

import type { FleetFormState } from './types';

type Props = {
  open: boolean;
  onClose: () => void;
  truckId?: string;
  requireTruckLink?: boolean;
  editingTireId?: string | null;
  truckOptions?: Array<{ id: string; label: string }>;
  onCreated: (tire: FleetFormState['tires'][number]) => void;
};

export default function FleetTireQuickCreateDialog({
  open,
  onClose,
  truckId: truckIdProp,
  requireTruckLink = true,
  editingTireId,
  truckOptions,
  onCreated
}: Props) {
  const [selectedTruckId, setSelectedTruckId] = useState('');
  const [axleNumber, setAxleNumber] = useState('');
  const [side, setSide] = useState<'left' | 'right' | ''>('');
  const [assemblyType, setAssemblyType] = useState<'single' | 'dual' | ''>('');
  const [dualPosition, setDualPosition] = useState<'' | 'inner' | 'outer'>('');
  const [status, setStatus] = useState<FleetFormState['tires'][number]['status']>('');
  const [statusReason, setStatusReason] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [size, setSize] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const fixedTruckId = truckIdProp?.trim() ?? '';
  const needsTruckPick = requireTruckLink && !fixedTruckId;
  const resolvedTruckId = fixedTruckId || selectedTruckId.trim();
  const isEditing = Boolean(editingTireId);

  useEffect(() => {
    if (!open) return;
    setSelectedTruckId('');
    setAxleNumber('');
    setSide('');
    setAssemblyType('');
    setDualPosition('');
    setStatus('');
    setStatusReason('');
    setBrand('');
    setModel('');
    setSize('');
    setSerialNumber('');
    setCode('');
    setDescription('');
  }, [open]);

  useEffect(() => {
    if (!open || !editingTireId) return;
    let cancelled = false;
    setSaving(true);
    void (async () => {
      try {
        const tire = await getFleetTire(editingTireId);
        if (cancelled) return;
        setSelectedTruckId(String((tire as any).truckId ?? (tire as any).truck_id ?? ''));
        setAxleNumber(String(tire.axleNumber ?? ''));
        setSide((tire.side ?? '') as 'left' | 'right' | '');
        setAssemblyType((tire.assemblyType ?? '') as 'single' | 'dual' | '');
        setDualPosition((tire.dualPosition ?? '') as '' | 'inner' | 'outer');
        setStatus((tire.status ?? '') as FleetFormState['tires'][number]['status']);
        setStatusReason(String(tire.statusReason ?? ''));
        setBrand(String(tire.brand ?? ''));
        setModel(String(tire.model ?? ''));
        setSize(String(tire.size ?? ''));
        setSerialNumber(String(tire.serialNumber ?? ''));
        setCode(String(tire.code ?? ''));
        setDescription(String(tire.description ?? ''));
      } catch {
        if (!cancelled) {
          openSnackbar({ open: true, message: 'Falha ao carregar pneu para edição.', variant: 'alert', alert: { color: 'error' } } as any);
        }
      } finally {
        if (!cancelled) setSaving(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, editingTireId]);

  const handleSave = async () => {
    if (requireTruckLink && !resolvedTruckId) {
      openSnackbar({
        open: true,
        message: needsTruckPick ? 'Selecione o caminhão ao qual o pneu será vinculado.' : 'Caminhão não informado.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
      return;
    }
    if (!status || !side || !assemblyType) {
      openSnackbar({ open: true, message: 'Preencha eixo, lado, montagem e status do pneu.', variant: 'alert', alert: { color: 'error' } } as any);
      return;
    }
    const critical: FleetFormState['tires'][number]['status'][] = ['maintenance', 'damaged', 'inactive', 'discarded'];
    if (critical.includes(status) && !statusReason.trim()) {
      openSnackbar({ open: true, message: 'Informe o motivo para este status de pneu.', variant: 'alert', alert: { color: 'error' } } as any);
      return;
    }
    try {
      setSaving(true);
      const payload = {
        axleNumber: Number(axleNumber || 0),
        side: side as 'left' | 'right',
        assemblyType: assemblyType as 'single' | 'dual',
        dualPosition: assemblyType === 'dual' ? (dualPosition as 'inner' | 'outer') || undefined : undefined,
        status: status as 'installed' | 'stock' | 'maintenance' | 'inactive' | 'damaged' | 'discarded',
        brand: brand.trim() || undefined,
        model: model.trim() || undefined,
        size: size.trim() || undefined,
        serialNumber: serialNumber.trim() || undefined,
        code: code.trim() || undefined,
        statusReason: critical.includes(status) ? statusReason.trim() || undefined : undefined,
        description: description.trim() || undefined
      } as any;
      if (requireTruckLink && resolvedTruckId) {
        payload.truckId = resolvedTruckId;
      } else if (!requireTruckLink && selectedTruckId.trim()) {
        payload.truckId = selectedTruckId.trim();
      }
      const created = isEditing && editingTireId ? await updateFleetTire(editingTireId, payload) : await createFleetTire(payload);
      openSnackbar({
        open: true,
        message: isEditing ? 'Pneu atualizado.' : 'Pneu cadastrado.',
        variant: 'alert',
        alert: { color: 'success' }
      } as any);
      onCreated({
        serverId: String(created?.id ?? ''),
        axleNumber,
        side,
        assemblyType,
        dualPosition,
        status,
        statusReason,
        brand,
        model,
        size,
        serialNumber,
        code,
        description
      });
      onClose();
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || err?.message || 'Falha ao cadastrar pneu.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} fullWidth maxWidth="sm">
      <DialogTitle>{isEditing ? 'Editar pneu' : 'Cadastrar pneu'}</DialogTitle>
      <DialogContent
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 2,
          pt: 2.5,
          overflow: 'visible'
        }}
      >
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
            sx={{ gridColumn: { xs: '1 / -1', sm: '1 / -1' } }}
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
          <Typography variant="body2" color="warning.main" sx={{ gridColumn: { xs: '1 / -1', sm: '1 / -1' } }}>
            Não há caminhões cadastrados. Cadastre um caminhão antes de criar um pneu.
          </Typography>
        ) : null}
        <TextField
          label="Eixo"
          value={axleNumber}
          onChange={(e) => setAxleNumber(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          select
          label="Lado"
          value={side}
          onChange={(e) => setSide(e.target.value as 'left' | 'right')}
          SelectProps={{ native: true }}
          InputLabelProps={{ shrink: true }}
        >
          <option value="">Selecione...</option>
          <option value="left">Esquerdo</option>
          <option value="right">Direito</option>
        </TextField>
        <TextField
          select
          label="Montagem"
          value={assemblyType}
          onChange={(e) => setAssemblyType(e.target.value as 'single' | 'dual')}
          SelectProps={{ native: true }}
          InputLabelProps={{ shrink: true }}
        >
          <option value="">Selecione...</option>
          <option value="single">Simples</option>
          <option value="dual">Duplo</option>
        </TextField>
        {assemblyType === 'dual' && (
          <TextField
            select
            label="Posição duplo"
            value={dualPosition}
            onChange={(e) => setDualPosition(e.target.value as 'inner' | 'outer')}
            SelectProps={{ native: true }}
            InputLabelProps={{ shrink: true }}
          >
            <option value="">Selecione...</option>
            <option value="inner">Interno</option>
            <option value="outer">Externo</option>
          </TextField>
        )}
        <TextField
          select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as FleetFormState['tires'][number]['status'])}
          SelectProps={{ native: true }}
          InputLabelProps={{ shrink: true }}
        >
          <option value="">Selecione...</option>
          <option value="installed">Instalado</option>
          <option value="stock">Estoque</option>
          <option value="maintenance">Manutenção</option>
          <option value="inactive">Inativo</option>
          <option value="damaged">Danificado</option>
          <option value="discarded">Descartado</option>
        </TextField>
        {['maintenance', 'damaged', 'inactive', 'discarded'].includes(status) && (
          <TextField
            label="Motivo"
            value={statusReason}
            onChange={(e) => setStatusReason(e.target.value)}
            sx={{ gridColumn: { sm: '1 / -1' } }}
            InputLabelProps={{ shrink: true }}
          />
        )}
        <TextField label="Marca" value={brand} onChange={(e) => setBrand(e.target.value)} InputLabelProps={{ shrink: true }} />
        <TextField label="Modelo" value={model} onChange={(e) => setModel(e.target.value)} InputLabelProps={{ shrink: true }} />
        <TextField label="Medida" value={size} onChange={(e) => setSize(e.target.value)} InputLabelProps={{ shrink: true }} />
        <TextField label="Série" value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} InputLabelProps={{ shrink: true }} />
        <TextField label="Código" value={code} onChange={(e) => setCode(e.target.value)} InputLabelProps={{ shrink: true }} />
        <TextField
          label="Descrição"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          sx={{ gridColumn: { sm: '1 / -1' } }}
          multiline
          minRows={2}
          InputLabelProps={{ shrink: true }}
        />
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
          {saving ? 'Salvando...' : isEditing ? 'Salvar' : 'Cadastrar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
