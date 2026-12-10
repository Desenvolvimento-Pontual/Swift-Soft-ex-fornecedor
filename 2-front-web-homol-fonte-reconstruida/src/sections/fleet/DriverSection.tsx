import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import { downloadAuthenticatedPreview, openAuthenticatedPreview } from 'utils/documentPreview';

import FleetNativeSelectWithClear from './FleetNativeSelectWithClear';
import { DriverOption, FleetFormState, FormSetter } from './types';

type Props = {
  form: FleetFormState;
  setForm: FormSetter;
  drivers: DriverOption[];
  driversLoading: boolean;
  onOpenDriverDocumentModal: () => void;
  onDeleteDriverDocument: (index: number) => void | Promise<void>;
  getDriverDocumentTypeLabel: (type: FleetFormState['driverDocumentType']) => string;
  onOpenCreateDriverModal?: () => void;
};

export default function DriverSection({
  form,
  setForm,
  drivers,
  driversLoading,
  onOpenDriverDocumentModal,
  onDeleteDriverDocument,
  getDriverDocumentTypeLabel,
  onOpenCreateDriverModal
}: Props) {
  return (
    <>
      {onOpenCreateDriverModal && (
        <Box sx={{ mb: 1.5 }}>
          <Button variant="outlined" size="small" onClick={onOpenCreateDriverModal}>
            Cadastrar motorista
          </Button>
        </Box>
      )}
      <FleetNativeSelectWithClear
        select
        label="Motorista"
        value={form.collaboratorId}
        onChange={(e) => setForm((prev) => ({ ...prev, collaboratorId: e.target.value }))}
        onClear={() =>
          setForm((prev) => ({
            ...prev,
            collaboratorId: '',
            driverDocuments: []
          }))
        }
        helperText={driversLoading ? 'Carregando motoristas...' : ''}
        sx={{ minWidth: 240, width: { xs: '100%', sm: 320 } }}
      >
        <option value=""></option>
        {drivers.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </FleetNativeSelectWithClear>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography variant="subtitle2" color="text.secondary">
          Documentos do motorista
        </Typography>
        <Button
          variant="outlined"
          size="small"
          onClick={() => {
            setForm((prev) => ({
              ...prev,
              driverDocumentType: '',
              driverDocumentTitle: '',
              driverDocumentNumber: '',
              driverDocumentIssueDate: '',
              driverDocumentExpirationDate: '',
              driverDocumentDescription: '',
              driverDocumentPhoto: null,
              existingDriverDocumentId: '',
              existingDriverDocumentPhotoUrl: '',
              existingDriverDocumentPhotoName: '',
              existingDriverDocumentPhotoMimeType: '',
              driverDocumentEditingIndex: null
            }));
            onOpenDriverDocumentModal();
          }}
        >
          Adicionar documento
        </Button>
      </Box>
      {form.driverDocuments.length > 0 && (
        <Box sx={{ p: 1.25, border: '1px solid', borderColor: 'divider', borderRadius: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
          {form.driverDocuments.map((doc, idx) => (
            <Box key={`driver-doc-${idx}`} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                <Box>
                  <Typography variant="body2" fontWeight={600}>
                    {doc.title || 'Documento do motorista'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Tipo: {getDriverDocumentTypeLabel(doc.type)} | Numero: {doc.documentNumber || '-'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    Emissao: {doc.issueDate || '-'} | Validade: {doc.expirationDate || '-'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    {doc.description || 'Sem descricao'}
                  </Typography>
                </Box>
                <IconButton
                  size="small"
                  color="primary"
                  onClick={() => {
                    setForm((prev) => ({
                      ...prev,
                      driverDocumentType: doc.type,
                      driverDocumentTitle: doc.title,
                      driverDocumentNumber: doc.documentNumber,
                      driverDocumentIssueDate: doc.issueDate,
                      driverDocumentExpirationDate: doc.expirationDate,
                      driverDocumentDescription: doc.description,
                      driverDocumentPhoto: doc.photo,
                      existingDriverDocumentId: doc.existingId,
                      existingDriverDocumentPhotoUrl: doc.existingUrl,
                      existingDriverDocumentPhotoName: doc.existingName,
                      existingDriverDocumentPhotoMimeType: doc.existingMimeType,
                      driverDocumentEditingIndex: idx
                    }));
                    onOpenDriverDocumentModal();
                  }}
                >
                  <EditOutlined />
                </IconButton>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => void onDeleteDriverDocument(idx)}
                >
                  <DeleteOutlined />
                </IconButton>
              </Box>
              {(doc.photo || doc.existingUrl) && (
                <Box sx={{ mt: 0.5, display: 'flex', gap: 1 }}>
                  <Button
                    size="small"
                    sx={{ px: 0 }}
                    onClick={() => {
                      if (doc.photo) {
                        const targetUrl = URL.createObjectURL(doc.photo as File);
                        window.open(targetUrl, '_blank');
                        return;
                      }
                      if (doc.existingUrl) {
                        void openAuthenticatedPreview(doc.existingUrl);
                      }
                    }}
                  >
                    Ver documento
                  </Button>
                  {!doc.photo && doc.existingUrl && (
                    <Button size="small" sx={{ px: 0 }} onClick={() => void downloadAuthenticatedPreview(doc.existingUrl)}>
                      Baixar
                    </Button>
                  )}
                </Box>
              )}
            </Box>
          ))}
        </Box>
      )}
    </>
  );
}

