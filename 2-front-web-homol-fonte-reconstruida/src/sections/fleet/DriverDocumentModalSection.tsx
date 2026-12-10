import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { downloadAuthenticatedPreview, openAuthenticatedPreview } from 'utils/documentPreview';

import { FleetFormState, FormSetter } from './types';

type Props = {
  open: boolean;
  form: FleetFormState;
  setForm: FormSetter;
  onClose: () => void;
  onSave: () => void;
};

export default function DriverDocumentModalSection({ open, form, setForm, onClose, onSave }: Props) {
  const existingIsImage = form.existingDriverDocumentPhotoMimeType.startsWith('image/');

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Documento do motorista</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
            <TextField
              select
              fullWidth
              label="Tipo"
              value={form.driverDocumentType}
              onChange={(e) => setForm((prev) => ({ ...prev, driverDocumentType: e.target.value as FleetFormState['driverDocumentType'] }))}
              SelectProps={{ native: true }}
              InputLabelProps={{ shrink: true }}
            >
              <option value="">Selecione...</option>
              <option value="cnh">CNH</option>
              <option value="course">Curso</option>
              <option value="other">Outro</option>
            </TextField>
            <TextField
              fullWidth
              label="Título"
              value={form.driverDocumentTitle}
              onChange={(e) => setForm((prev) => ({ ...prev, driverDocumentTitle: e.target.value }))}
            />
          </Box>
          <TextField
            fullWidth
            label="Número do documento"
            value={form.driverDocumentNumber}
            onChange={(e) => setForm((prev) => ({ ...prev, driverDocumentNumber: e.target.value }))}
          />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
            <TextField
              fullWidth
              type="date"
              label="Data de emissão"
              value={form.driverDocumentIssueDate}
              onChange={(e) => setForm((prev) => ({ ...prev, driverDocumentIssueDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              type="date"
              label="Data de validade"
              value={form.driverDocumentExpirationDate}
              onChange={(e) => setForm((prev) => ({ ...prev, driverDocumentExpirationDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Descrição"
            value={form.driverDocumentDescription}
            onChange={(e) => setForm((prev) => ({ ...prev, driverDocumentDescription: e.target.value }))}
          />
          <Button variant="outlined" component="label">
            {form.driverDocumentPhoto ? `Arquivo selecionado: ${form.driverDocumentPhoto.name}` : 'Selecionar arquivo (PDF/JPG/PNG)'}
            <input
              hidden
              type="file"
              accept="image/*,.pdf,.doc,.docx"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setForm((prev) => ({ ...prev, driverDocumentPhoto: file }));
              }}
            />
          </Button>
          {form.driverDocumentPhoto && form.driverDocumentPhoto.type.startsWith('image/') && (
            <Box
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1.5,
                p: 1,
                display: 'flex',
                justifyContent: 'center'
              }}
            >
              <Box
                component="img"
                src={URL.createObjectURL(form.driverDocumentPhoto)}
                alt="Prévia do documento do motorista"
                sx={{
                  maxWidth: '100%',
                  maxHeight: 260,
                  objectFit: 'contain',
                  borderRadius: 1
                }}
              />
            </Box>
          )}
          {((form.driverDocumentPhoto && !form.driverDocumentPhoto.type.startsWith('image/')) || (!form.driverDocumentPhoto && form.existingDriverDocumentPhotoUrl && !existingIsImage)) && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              <Typography variant="caption" color="text.secondary">
                Prévia disponível apenas para imagem. Arquivo atual: {form.driverDocumentPhoto?.name || form.existingDriverDocumentPhotoName || 'documento'}
              </Typography>
              {!form.driverDocumentPhoto && form.existingDriverDocumentPhotoUrl && (
                <Button size="small" variant="text" onClick={() => void openAuthenticatedPreview(form.existingDriverDocumentPhotoUrl)}>
                  Ver documento
                </Button>
              )}
              {!form.driverDocumentPhoto && form.existingDriverDocumentPhotoUrl && (
                <Button size="small" variant="outlined" onClick={() => void downloadAuthenticatedPreview(form.existingDriverDocumentPhotoUrl)}>
                  Baixar documento
                </Button>
              )}
            </Box>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={() => {
            const hasDocumentData = Boolean(
              form.driverDocumentType ||
                form.driverDocumentTitle.trim() ||
                form.driverDocumentNumber.trim() ||
                form.driverDocumentIssueDate ||
                form.driverDocumentExpirationDate ||
                form.driverDocumentDescription.trim() ||
                form.driverDocumentPhoto ||
                form.existingDriverDocumentPhotoUrl
            );
            if (hasDocumentData) {
              setForm((prev) => ({
                ...prev,
                driverDocuments:
                  prev.driverDocumentEditingIndex !== null
                    ? prev.driverDocuments.map((doc, idx) =>
                        idx === prev.driverDocumentEditingIndex
                          ? {
                              type: prev.driverDocumentType || 'other',
                              title: prev.driverDocumentTitle.trim() || 'Documento do motorista',
                              documentNumber: prev.driverDocumentNumber.trim(),
                              issueDate: prev.driverDocumentIssueDate,
                              expirationDate: prev.driverDocumentExpirationDate,
                              description: prev.driverDocumentDescription.trim(),
                              photo: prev.driverDocumentPhoto,
                              existingId: prev.existingDriverDocumentId,
                              existingUrl: prev.existingDriverDocumentPhotoUrl,
                              existingName: prev.existingDriverDocumentPhotoName,
                              existingMimeType: prev.existingDriverDocumentPhotoMimeType
                            }
                          : doc
                      )
                    : [
                        ...prev.driverDocuments,
                        {
                          type: prev.driverDocumentType || 'other',
                          title: prev.driverDocumentTitle.trim() || 'Documento do motorista',
                          documentNumber: prev.driverDocumentNumber.trim(),
                          issueDate: prev.driverDocumentIssueDate,
                          expirationDate: prev.driverDocumentExpirationDate,
                          description: prev.driverDocumentDescription.trim(),
                          photo: prev.driverDocumentPhoto,
                          existingId: prev.existingDriverDocumentId,
                          existingUrl: prev.existingDriverDocumentPhotoUrl,
                          existingName: prev.existingDriverDocumentPhotoName,
                          existingMimeType: prev.existingDriverDocumentPhotoMimeType
                        }
                      ],
                driverDocumentType: '',
                driverDocumentTitle: '',
                driverDocumentNumber: '',
                driverDocumentIssueDate: '',
                driverDocumentExpirationDate: '',
                driverDocumentDescription: '',
                driverDocumentPhoto: null,
                driverDocumentEditingIndex: null,
                existingDriverDocumentId: '',
                existingDriverDocumentPhotoUrl: '',
                existingDriverDocumentPhotoName: '',
                existingDriverDocumentPhotoMimeType: ''
              }));
            }
            onSave();
          }}
        >
          {form.driverDocumentEditingIndex !== null ? 'Salvar edição' : 'Adicionar documento'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

