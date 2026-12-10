import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { downloadAuthenticatedPreview, openAuthenticatedPreview } from 'utils/documentPreview';

import FleetNativeSelectWithClear from './FleetNativeSelectWithClear';
import { FleetFormState, FormSetter } from './types';

type TruckOption = {
  id: string;
  label: string;
};

type Props = {
  form: FleetFormState;
  setForm: FormSetter;
  truckOptions: TruckOption[];
  disableExistingTruckSelection?: boolean;
  /** Edição: mantém placa/modelo/status visíveis com caminhão existente. */
  isEditing?: boolean;
  getDocumentStatusLabel: (status: FleetFormState['documentStatus']) => string;
  onOpenTruckDocumentModal: () => void;
  onDeleteTruckDocument: () => void;
  onOpenCreateTruckModal?: () => void;
};

export default function TruckSection({
  form,
  setForm,
  truckOptions,
  disableExistingTruckSelection = false,
  isEditing = false,
  getDocumentStatusLabel,
  onOpenTruckDocumentModal,
  onDeleteTruckDocument,
  onOpenCreateTruckModal
}: Props) {
  const isUsingExistingTruck = Boolean(form.existingTruckId);
  const showNewTruckFields = !isUsingExistingTruck || isEditing;
  const hasTruckDocumentInfo = Boolean(
    form.documentFile ||
      form.existingDocumentName ||
      form.existingDocumentUrl ||
      form.existingDocumentId ||
      form.documentStatus ||
      form.documentNumber.trim() ||
      form.documentIssueDate ||
      form.documentExpirationDate ||
      form.documentStatusReason.trim() ||
      form.documentDescription.trim()
  );
  const hasDocumentFileToOpen = Boolean(form.documentFile || form.existingDocumentUrl);
  const isCreateFlow = !isEditing;

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, alignItems: 'flex-start', mb: 1 }}>
        {onOpenCreateTruckModal && (
          <Button
            variant="contained"
            size="small"
            startIcon={<PlusOutlined />}
            onClick={onOpenCreateTruckModal}
            disabled={disableExistingTruckSelection}
          >
            Cadastrar caminhão
          </Button>
        )}
        <FleetNativeSelectWithClear
          select
          fullWidth
          label="Adicionar caminhão existente"
          value={form.existingTruckId}
          disabled={disableExistingTruckSelection}
          onChange={(e) => {
            const selectedId = e.target.value;
            setForm((prev) => ({
              ...prev,
              existingTruckId: selectedId,
              plate: selectedId ? '' : prev.plate,
              model: selectedId ? '' : prev.model,
              status: selectedId ? '' : prev.status,
              available: selectedId ? '' : prev.available,
              unavailabilityNote: selectedId ? '' : prev.unavailabilityNote,
              documentFile: null,
              documentStatus: '',
              documentNumber: '',
              documentIssueDate: '',
              documentExpirationDate: '',
              documentStatusReason: '',
              documentDescription: '',
              existingDocumentName: '',
              existingDocumentId: '',
              existingDocumentUrl: '',
              existingDocumentMimeType: '',
              existingDocumentSize: null
            }));
          }}
          onClear={() =>
            setForm((prev) => ({
              ...prev,
              existingTruckId: '',
              documentFile: null,
              documentStatus: '',
              documentNumber: '',
              documentIssueDate: '',
              documentExpirationDate: '',
              documentStatusReason: '',
              documentDescription: '',
              existingDocumentName: '',
              existingDocumentId: '',
              existingDocumentUrl: '',
              existingDocumentMimeType: '',
              existingDocumentSize: null
            }))
          }
          sx={{ width: '100%', maxWidth: { xs: '100%', sm: 320 } }}
        >
          <option value="">Selecione...</option>
          {truckOptions.map((truck) => (
            <option key={truck.id} value={truck.id}>
              {truck.label}
            </option>
          ))}
        </FleetNativeSelectWithClear>
      </Box>
      {showNewTruckFields && !isCreateFlow ? (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
            <TextField
              fullWidth
              label="Placa"
              value={form.plate}
              disabled={isUsingExistingTruck}
              onChange={(e) => setForm((prev) => ({ ...prev, existingTruckId: '', plate: e.target.value }))}
            />
            <TextField
              fullWidth
              label="Modelo"
              value={form.model}
              disabled={isUsingExistingTruck}
              onChange={(e) => setForm((prev) => ({ ...prev, existingTruckId: '', model: e.target.value }))}
            />
          </Box>
          <FleetNativeSelectWithClear
            select
            fullWidth
            label="Status"
            value={form.status}
            disabled={isUsingExistingTruck}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                existingTruckId: '',
                status: e.target.value as FleetFormState['status'],
                available: e.target.value === 'active' ? 'true' : 'false',
                unavailabilityNote: e.target.value === 'active' ? '' : prev.unavailabilityNote
              }))
            }
            onClear={() =>
              setForm((prev) => ({
                ...prev,
                status: '',
                available: '',
                unavailabilityNote: ''
              }))
            }
          >
            <option value="">Selecione...</option>
            <option value="active">Ativo</option>
            <option value="inactive">Inativo</option>
            <option value="maintenance">Em manutenção</option>
            <option value="blocked">Bloqueado</option>
          </FleetNativeSelectWithClear>
          {form.status && form.status !== 'active' && (
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Motivo do status"
              placeholder="Descreva o motivo da restrição"
              value={form.unavailabilityNote}
              disabled={isUsingExistingTruck}
              onChange={(e) => setForm((prev) => ({ ...prev, unavailabilityNote: e.target.value }))}
            />
          )}
        </>
      ) : null}

      {!isCreateFlow ? (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Documento do caminhão
            </Typography>
            <Button variant="outlined" size="small" onClick={onOpenTruckDocumentModal}>
              {hasTruckDocumentInfo ? 'Editar documento' : 'Adicionar documento'}
            </Button>
          </Box>
          {hasTruckDocumentInfo && (
            <Box sx={{ p: 1.25, border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                <Typography variant="body2" fontWeight={600}>
                  {form.documentFile?.name || form.existingDocumentName || 'Documento anexado'}
                </Typography>
                <IconButton size="small" color="error" onClick={onDeleteTruckDocument} aria-label="Excluir documento do caminhão">
                  <DeleteOutlined />
                </IconButton>
              </Box>
              <Typography variant="caption" color="text.secondary">
                Status: {getDocumentStatusLabel(form.documentStatus)} | Numero: {form.documentNumber || '-'}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                Emissao: {form.documentIssueDate || '-'} | Validade: {form.documentExpirationDate || '-'}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {form.documentDescription || 'Sem descricao'}
              </Typography>
              {hasDocumentFileToOpen && (
                <Box sx={{ mt: 0.5, display: 'flex', gap: 1 }}>
                  <Button
                    size="small"
                    sx={{ px: 0 }}
                    onClick={() => {
                      if (form.documentFile) {
                        const targetUrl = URL.createObjectURL(form.documentFile as File);
                        window.open(targetUrl, '_blank');
                        return;
                      }
                      if (form.existingDocumentUrl) {
                        void openAuthenticatedPreview(form.existingDocumentUrl);
                      }
                    }}
                  >
                    Ver documento
                  </Button>
                  {!form.documentFile && form.existingDocumentUrl && (
                    <Button size="small" sx={{ px: 0 }} onClick={() => void downloadAuthenticatedPreview(form.existingDocumentUrl)}>
                      Baixar
                    </Button>
                  )}
                </Box>
              )}
            </Box>
          )}
        </>
      ) : null}
    </>
  );
}

