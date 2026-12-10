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

import { createDriverDocument, listDriverDocuments } from 'api/driverDocuments';
import { openSnackbar } from 'api/snackbar';
import { getTruck, updateTruck } from 'api/trucks';
import { useCreateTruck } from 'hooks/useCreateTruck';
import type { DriverDocument, Truck } from 'types/fleet';
import { openAuthenticatedPreview } from 'utils/documentPreview';

import type { DriverOption, FleetFormState } from './types';

type TruckDocState = {
  documentFile: File | null;
  documentStatus: FleetFormState['documentStatus'];
  documentNumber: string;
  documentIssueDate: string;
  documentExpirationDate: string;
  documentStatusReason: string;
  documentDescription: string;
};

const emptyTruckDoc = (): TruckDocState => ({
  documentFile: null,
  documentStatus: '',
  documentNumber: '',
  documentIssueDate: '',
  documentExpirationDate: '',
  documentStatusReason: '',
  documentDescription: ''
});

type PendingDriverDoc = {
  key: string;
  type: 'cnh' | 'course' | 'other';
  title: string;
  documentNumber: string;
  issueDate: string;
  expirationDate: string;
  description: string;
  photo: File | null;
};

type DriverDraftState = {
  type: 'cnh' | 'course' | 'other';
  title: string;
  documentNumber: string;
  issueDate: string;
  expirationDate: string;
  description: string;
  photo: File | null;
};

const emptyDriverDraft = (): DriverDraftState => ({
  type: 'other',
  title: '',
  documentNumber: '',
  issueDate: '',
  expirationDate: '',
  description: '',
  photo: null
});

type Props = {
  open: boolean;
  onClose: () => void;
  fleetId?: string | null;
  editingTruckId?: string | null;
  drivers: DriverOption[];
  driversLoading: boolean;
  getDocumentStatusLabel: (status: FleetFormState['documentStatus']) => string;
  getDriverDocumentTypeLabel: (type: FleetFormState['driverDocumentType']) => string;
  onCreated: (truck: {
    id: string;
    plate?: string;
    model?: string;
    collaboratorId?: string;
    status?: FleetFormState['status'];
    unavailabilityNote?: string;
  }) => void;
};

export default function FleetTruckQuickCreateDialog({
  open,
  onClose,
  fleetId,
  editingTruckId,
  drivers,
  driversLoading,
  getDocumentStatusLabel,
  getDriverDocumentTypeLabel,
  onCreated
}: Props) {
  const { createTruck: createTruckWithDocument, loading: creatingTruck } = useCreateTruck();
  const [saving, setSaving] = useState(false);

  const [plate, setPlate] = useState('');
  const [model, setModel] = useState('');
  const [status, setStatus] = useState<FleetFormState['status']>('');
  const [unavailabilityNote, setUnavailabilityNote] = useState('');
  const [collaboratorId, setCollaboratorId] = useState('');
  const [truckDoc, setTruckDoc] = useState<TruckDocState>(emptyTruckDoc());
  const [truckDocModalOpen, setTruckDocModalOpen] = useState(false);
  const [driverLinkedDocs, setDriverLinkedDocs] = useState<DriverDocument[]>([]);
  const [driverDocsLoading, setDriverDocsLoading] = useState(false);
  const [pendingDriverDocs, setPendingDriverDocs] = useState<PendingDriverDoc[]>([]);
  const [driverAddDocModalOpen, setDriverAddDocModalOpen] = useState(false);
  const [driverDraft, setDriverDraft] = useState<DriverDraftState>(emptyDriverDraft());
  const isEditing = Boolean(editingTruckId);

  useEffect(() => {
    if (!open) return;
    setPlate('');
    setModel('');
    setStatus('');
    setUnavailabilityNote('');
    setCollaboratorId('');
    setTruckDoc(emptyTruckDoc());
    setTruckDocModalOpen(false);
    setDriverLinkedDocs([]);
    setPendingDriverDocs([]);
    setDriverAddDocModalOpen(false);
    setDriverDraft(emptyDriverDraft());
  }, [open]);

  useEffect(() => {
    if (!open || !editingTruckId) return;
    let cancelled = false;
    setSaving(true);
    void (async () => {
      try {
        const truck = await getTruck(editingTruckId);
        if (cancelled) return;
        setPlate(String(truck.plate ?? truck.placa ?? ''));
        setModel(String(truck.model ?? truck.modelo ?? ''));
        setStatus((String(truck.status ?? '').trim() as FleetFormState['status']) || '');
        setUnavailabilityNote(String(truck.statusReason ?? truck.observacao ?? ''));
        setCollaboratorId(String(truck.collaboratorId ?? truck.driverId ?? truck.driverUserId ?? truck.motoristaId ?? ''));
      } catch {
        if (!cancelled) {
          openSnackbar({ open: true, message: 'Falha ao carregar caminhão para edição.', variant: 'alert', alert: { color: 'error' } } as any);
        }
      } finally {
        if (!cancelled) setSaving(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, editingTruckId]);

  useEffect(() => {
    if (!open || !collaboratorId.trim()) {
      setDriverLinkedDocs([]);
      setDriverDocsLoading(false);
      return;
    }
    let cancelled = false;
    setDriverDocsLoading(true);
    void (async () => {
      try {
        const res = await listDriverDocuments({ page: 1, limit: 50, driverUserId: collaboratorId.trim() });
        if (cancelled) return;
        setDriverLinkedDocs(Array.isArray(res?.data) ? res.data : []);
      } catch {
        if (!cancelled) setDriverLinkedDocs([]);
      } finally {
        if (!cancelled) setDriverDocsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, collaboratorId]);

  const truckNeedsStatusReason = status !== '' && status !== 'active';
  const documentNeedsStatusReason = ['expired', 'pending_review', 'invalid'].includes(truckDoc.documentStatus);

  const hasTruckDocSummary = Boolean(
    truckDoc.documentFile ||
      truckDoc.documentStatus ||
      truckDoc.documentNumber.trim() ||
      truckDoc.documentIssueDate ||
      truckDoc.documentExpirationDate ||
      truckDoc.documentStatusReason.trim() ||
      truckDoc.documentDescription.trim()
  );

  const handleSave = async () => {
    const p = plate.trim();
    const m = model.trim();
    if (!p || !m) {
      openSnackbar({ open: true, message: 'Preencha placa e modelo.', variant: 'alert', alert: { color: 'error' } } as any);
      return;
    }
    if (!status) {
      openSnackbar({ open: true, message: 'Selecione o status do caminhão.', variant: 'alert', alert: { color: 'error' } } as any);
      return;
    }
    if (truckNeedsStatusReason && !unavailabilityNote.trim()) {
      openSnackbar({
        open: true,
        message: 'Informe o motivo do status quando o caminhão não está ativo.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
      return;
    }
    if (!isEditing && (!truckDoc.documentFile || !truckDoc.documentStatus)) {
      openSnackbar({
        open: true,
        message: 'Anexe o documento do caminhão e informe o status do documento.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
      return;
    }
    if (!isEditing && documentNeedsStatusReason && !truckDoc.documentStatusReason.trim()) {
      openSnackbar({
        open: true,
        message: 'Informe o motivo do status do documento do caminhão.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
      return;
    }
    if (pendingDriverDocs.length > 0 && !collaboratorId.trim()) {
      openSnackbar({
        open: true,
        message: 'Selecione o motorista para gravar os novos documentos adicionados.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
      return;
    }

    try {
      setSaving(true);
      let truck: Truck;
      if (isEditing && editingTruckId) {
        truck = await updateTruck(editingTruckId, {
          fleetId: fleetId || undefined,
          plate: p,
          placa: p,
          model: m,
          modelo: m,
          status: status as 'active' | 'inactive' | 'maintenance' | 'blocked',
          statusReason: truckNeedsStatusReason ? unavailabilityNote.trim() : undefined,
          available: status === 'active',
          driverUserId: collaboratorId || undefined
        });
      } else {
        const createdResult = await createTruckWithDocument({
          fleetId: fleetId || undefined,
          placa: p,
          modelo: m,
          status: status as 'active' | 'inactive' | 'maintenance' | 'blocked',
          statusReason: truckNeedsStatusReason ? unavailabilityNote.trim() : undefined,
          driverUserId: collaboratorId || undefined,
          documentFile: truckDoc.documentFile ?? undefined,
          documentStatus: (truckDoc.documentStatus || 'valid') as 'valid' | 'expired' | 'pending_review' | 'invalid',
          documentNumber: truckDoc.documentNumber.trim() || undefined,
          documentIssueDate: truckDoc.documentIssueDate || undefined,
          documentExpirationDate: truckDoc.documentExpirationDate || undefined,
          documentStatusReason: documentNeedsStatusReason ? truckDoc.documentStatusReason.trim() || undefined : undefined,
          description: truckDoc.documentDescription.trim() || undefined
        });
        truck = createdResult.truck;
      }

      let driverDocFailures = 0;
      if (collaboratorId.trim() && pendingDriverDocs.length > 0) {
        for (const doc of pendingDriverDocs) {
          try {
            await createDriverDocument({
              driverUserId: collaboratorId.trim(),
              type: doc.type,
              title: doc.title.trim() || 'Documento do motorista',
              photo: doc.photo || undefined,
              documentNumber: doc.documentNumber.trim() || undefined,
              issueDate: doc.issueDate || undefined,
              expirationDate: doc.expirationDate || undefined,
              description: doc.description.trim() || undefined
            });
          } catch {
            driverDocFailures += 1;
          }
        }
      }

      if (driverDocFailures > 0) {
        openSnackbar({
          open: true,
          message: `Caminhão cadastrado. ${driverDocFailures} documento(s) do motorista não foram salvos; verifique e cadastre-os na edição.`,
          variant: 'alert',
          alert: { color: 'warning' }
        } as any);
      } else {
        openSnackbar({
          open: true,
          message: isEditing ? 'Caminhão atualizado.' : 'Caminhão cadastrado.',
          variant: 'alert',
          alert: { color: 'success' }
        } as any);
      }
      onCreated({
        id: truck.id,
        plate: truck.plate ?? p,
        model: truck.model ?? m,
        collaboratorId: collaboratorId || undefined,
        status: status || undefined,
        unavailabilityNote: truckNeedsStatusReason ? unavailabilityNote.trim() : ''
      });
      onClose();
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || err?.message || 'Falha ao cadastrar caminhão.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={() => !saving && !creatingTruck && onClose()} fullWidth maxWidth="sm" scroll="paper">
        <DialogTitle>{isEditing ? 'Editar caminhão' : 'Cadastrar caminhão'}</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          <TextField label="Placa" value={plate} onChange={(e) => setPlate(e.target.value)} fullWidth autoFocus />
          <TextField label="Modelo" value={model} onChange={(e) => setModel(e.target.value)} fullWidth />
          <TextField
            select
            fullWidth
            label="Status do caminhão"
            value={status}
            onChange={(e) => setStatus(e.target.value as FleetFormState['status'])}
            SelectProps={{ native: true }}
            InputLabelProps={{ shrink: true }}
          >
            <option value="">Selecione...</option>
            <option value="active">Ativo</option>
            <option value="inactive">Inativo</option>
            <option value="maintenance">Em manutenção</option>
            <option value="blocked">Bloqueado</option>
          </TextField>
          {truckNeedsStatusReason && (
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Motivo do status"
              value={unavailabilityNote}
              onChange={(e) => setUnavailabilityNote(e.target.value)}
            />
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Documento do caminhão
            </Typography>
            <Button variant="outlined" size="small" onClick={() => setTruckDocModalOpen(true)}>
              {hasTruckDocSummary ? 'Editar documento' : 'Adicionar documento'}
            </Button>
          </Box>
          {hasTruckDocSummary && (
            <Box sx={{ p: 1.25, border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}>
              <Typography variant="body2" fontWeight={600}>
                {truckDoc.documentFile?.name || 'Documento'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Status: {getDocumentStatusLabel(truckDoc.documentStatus)} | Número: {truckDoc.documentNumber || '—'}
              </Typography>
            </Box>
          )}

          <TextField
            select
            fullWidth
            label="Motorista (existente)"
            value={collaboratorId}
            onChange={(e) => setCollaboratorId(e.target.value)}
            SelectProps={{ native: true }}
            helperText={driversLoading ? 'Carregando motoristas...' : 'Opcional. Apenas motoristas já cadastrados.'}
          >
            <option value="">—</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </TextField>

          <Typography variant="subtitle2" color="text.secondary">
            Documentos do motorista
          </Typography>
          {!collaboratorId ? (
            <Typography variant="caption" color="text.secondary">
              Selecione um motorista para ver os documentos já vinculados e para poder incluir novos.
            </Typography>
          ) : driverDocsLoading ? (
            <Typography variant="body2" color="text.secondary">
              Carregando documentos...
            </Typography>
          ) : driverLinkedDocs.length === 0 ? (
            <Typography variant="caption" color="text.secondary">
              Nenhum documento cadastrado ainda para este motorista.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="caption" color="text.secondary">
                Já cadastrados
              </Typography>
              {driverLinkedDocs.map((doc) => {
                const previewUrl = doc.id ? `/driver-documents/${doc.id}/preview` : doc.photoUrl || '';
                return (
                  <Box key={doc.id} sx={{ p: 1.25, border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}>
                    <Typography variant="body2" fontWeight={600}>
                      {doc.title || 'Documento'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      Tipo: {getDriverDocumentTypeLabel((doc.type ?? 'other') as FleetFormState['driverDocumentType'])} | Número:{' '}
                      {doc.documentNumber || '—'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      Emissão: {doc.issueDate || '—'} | Validade: {doc.expirationDate || '—'}
                    </Typography>
                    {doc.description ? (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        {doc.description}
                      </Typography>
                    ) : null}
                    {previewUrl ? (
                      <Button size="small" sx={{ mt: 0.75, px: 0 }} onClick={() => void openAuthenticatedPreview(previewUrl)}>
                        Ver documento
                      </Button>
                    ) : null}
                  </Box>
                );
              })}
            </Box>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="subtitle2" color="text.secondary">
              Incluir novos documentos do motorista
            </Typography>
            <Button variant="outlined" size="small" disabled={!collaboratorId} onClick={() => setDriverAddDocModalOpen(true)}>
              Adicionar documento
            </Button>
          </Box>
          {pendingDriverDocs.length > 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {pendingDriverDocs.map((doc) => (
                <Box
                  key={doc.key}
                  sx={{
                    p: 1.25,
                    border: '1px dashed',
                    borderColor: 'primary.main',
                    borderRadius: 1.5,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 1
                  }}
                >
                  <Box>
                    <Typography variant="body2" fontWeight={600} component="div">
                      {doc.title || 'Documento'}{' '}
                      <Box component="span" sx={{ typography: 'caption', color: 'warning.main' }}>
                        (pendente)
                      </Box>
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      {getDriverDocumentTypeLabel(doc.type)} · {doc.documentNumber || '—'}
                      {doc.photo ? ` · ${doc.photo.name}` : ''}
                    </Typography>
                  </Box>
                  <IconButton size="small" color="error" aria-label="Remover" onClick={() => setPendingDriverDocs((q) => q.filter((x) => x.key !== doc.key))}>
                    <DeleteOutlined />
                  </IconButton>
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={saving || creatingTruck}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={() => void handleSave()} disabled={saving || creatingTruck}>
            {saving || creatingTruck ? 'Salvando...' : isEditing ? 'Salvar' : 'Cadastrar'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={truckDocModalOpen} onClose={() => setTruckDocModalOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Documento do caminhão</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 2 }}>
          <TextField
            select
            fullWidth
            label="Status do documento"
            value={truckDoc.documentStatus}
            onChange={(e) => setTruckDoc((prev) => ({ ...prev, documentStatus: e.target.value as FleetFormState['documentStatus'] }))}
            SelectProps={{ native: true }}
            InputLabelProps={{ shrink: true }}
          >
            <option value="">Selecione...</option>
            <option value="valid">Válido</option>
            <option value="expired">Expirado</option>
            <option value="pending_review">Pendente de revisão</option>
            <option value="invalid">Inválido</option>
          </TextField>
          <TextField
            fullWidth
            label="Número do documento"
            value={truckDoc.documentNumber}
            onChange={(e) => setTruckDoc((prev) => ({ ...prev, documentNumber: e.target.value }))}
          />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
            <TextField
              fullWidth
              type="date"
              label="Data de emissão"
              value={truckDoc.documentIssueDate}
              onChange={(e) => setTruckDoc((prev) => ({ ...prev, documentIssueDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              type="date"
              label="Data de validade"
              value={truckDoc.documentExpirationDate}
              onChange={(e) => setTruckDoc((prev) => ({ ...prev, documentExpirationDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
          {documentNeedsStatusReason && (
            <TextField
              fullWidth
              label="Motivo do status do documento"
              value={truckDoc.documentStatusReason}
              onChange={(e) => setTruckDoc((prev) => ({ ...prev, documentStatusReason: e.target.value }))}
            />
          )}
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Descrição"
            value={truckDoc.documentDescription}
            onChange={(e) => setTruckDoc((prev) => ({ ...prev, documentDescription: e.target.value }))}
          />
          <Button variant="outlined" component="label">
            {truckDoc.documentFile ? `Arquivo: ${truckDoc.documentFile.name}` : 'Selecionar arquivo (PDF/JPG/PNG)'}
            <input
              hidden
              type="file"
              accept="image/*,.pdf,.doc,.docx"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setTruckDoc((prev) => ({ ...prev, documentFile: file }));
              }}
            />
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTruckDocModalOpen(false)}>Fechar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={driverAddDocModalOpen} onClose={() => setDriverAddDocModalOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Novo documento do motorista</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 2 }}>
          <TextField
            select
            fullWidth
            label="Tipo"
            value={driverDraft.type}
            onChange={(e) => setDriverDraft((d) => ({ ...d, type: e.target.value as PendingDriverDoc['type'] }))}
            SelectProps={{ native: true }}
          >
            <option value="cnh">CNH</option>
            <option value="course">Curso</option>
            <option value="other">Outro</option>
          </TextField>
          <TextField fullWidth label="Título" value={driverDraft.title} onChange={(e) => setDriverDraft((d) => ({ ...d, title: e.target.value }))} />
          <TextField
            fullWidth
            label="Número do documento"
            value={driverDraft.documentNumber}
            onChange={(e) => setDriverDraft((d) => ({ ...d, documentNumber: e.target.value }))}
          />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
            <TextField
              fullWidth
              type="date"
              label="Emissão"
              value={driverDraft.issueDate}
              onChange={(e) => setDriverDraft((d) => ({ ...d, issueDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              type="date"
              label="Validade"
              value={driverDraft.expirationDate}
              onChange={(e) => setDriverDraft((d) => ({ ...d, expirationDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Descrição"
            value={driverDraft.description}
            onChange={(e) => setDriverDraft((d) => ({ ...d, description: e.target.value }))}
          />
          <Button variant="outlined" component="label" size="small">
            {driverDraft.photo ? driverDraft.photo.name : 'Anexar arquivo (opcional)'}
            <input
              hidden
              type="file"
              accept="image/*,.pdf,.doc,.docx"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setDriverDraft((d) => ({ ...d, photo: file }));
              }}
            />
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDriverAddDocModalOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={() => {
              if (!driverDraft.title.trim()) {
                openSnackbar({ open: true, message: 'Informe o título do documento.', variant: 'alert', alert: { color: 'error' } } as any);
                return;
              }
              setPendingDriverDocs((q) => [
                ...q,
                {
                  key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                  type: driverDraft.type,
                  title: driverDraft.title,
                  documentNumber: driverDraft.documentNumber,
                  issueDate: driverDraft.issueDate,
                  expirationDate: driverDraft.expirationDate,
                  description: driverDraft.description,
                  photo: driverDraft.photo
                }
              ]);
              setDriverDraft(emptyDriverDraft());
              setDriverAddDocModalOpen(false);
            }}
          >
            Incluir na lista
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
