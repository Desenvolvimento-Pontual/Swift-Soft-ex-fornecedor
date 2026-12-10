import { useEffect, useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { downloadAuthenticatedPreview, openAuthenticatedPreview } from 'utils/documentPreview';
import axios from 'utils/axios';

import { FleetFormState, FormSetter } from './types';

type Props = {
  open: boolean;
  form: FleetFormState;
  setForm: FormSetter;
  onClose: () => void;
  onSave: () => void;
};

export default function TruckDocumentModalSection({ open, form, setForm, onClose, onSave }: Props) {
  const existingIsImage = form.existingDocumentMimeType.startsWith('image/');
  const [existingPreviewUrl, setExistingPreviewUrl] = useState('');
  const [loadingExistingPreview, setLoadingExistingPreview] = useState(false);

  useEffect(() => {
    let active = true;
    let blobUrl = '';

    const loadExistingPreview = async () => {
      if (!open || form.documentFile || !form.existingDocumentUrl || !existingIsImage) {
        setExistingPreviewUrl('');
        setLoadingExistingPreview(false);
        return;
      }

      try {
        setLoadingExistingPreview(true);
        const { data } = await axios.get<Blob>(form.existingDocumentUrl, { responseType: 'blob' });
        blobUrl = URL.createObjectURL(data);
        if (active) setExistingPreviewUrl(blobUrl);
      } catch {
        if (active) setExistingPreviewUrl('');
      } finally {
        if (active) setLoadingExistingPreview(false);
      }
    };

    void loadExistingPreview();

    return () => {
      active = false;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [open, form.documentFile, form.existingDocumentUrl, existingIsImage]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Documento do caminhão</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <TextField
            select
            fullWidth
            label="Status"
            value={form.documentStatus}
            onChange={(e) => setForm((prev) => ({ ...prev, documentStatus: e.target.value as FleetFormState['documentStatus'] }))}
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
            value={form.documentNumber}
            onChange={(e) => setForm((prev) => ({ ...prev, documentNumber: e.target.value }))}
          />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
            <TextField
              fullWidth
              type="date"
              label="Data de emissão"
              value={form.documentIssueDate}
              onChange={(e) => setForm((prev) => ({ ...prev, documentIssueDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              type="date"
              label="Data de validade"
              value={form.documentExpirationDate}
              onChange={(e) => setForm((prev) => ({ ...prev, documentExpirationDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
          {['expired', 'pending_review', 'invalid'].includes(form.documentStatus) && (
            <TextField
              fullWidth
              label="Motivo do status"
              value={form.documentStatusReason}
              onChange={(e) => setForm((prev) => ({ ...prev, documentStatusReason: e.target.value }))}
            />
          )}
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Descrição"
            value={form.documentDescription}
            onChange={(e) => setForm((prev) => ({ ...prev, documentDescription: e.target.value }))}
          />
          <Button variant="outlined" component="label">
            {form.documentFile ? `Arquivo selecionado: ${form.documentFile.name}` : 'Selecionar arquivo (PDF/JPG/PNG)'}
            <input
              hidden
              type="file"
              accept="image/*,.pdf,.doc,.docx"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setForm((prev) => ({ ...prev, documentFile: file }));
              }}
            />
          </Button>
          {(form.documentFile && form.documentFile.type.startsWith('image/')) || (!form.documentFile && Boolean(existingPreviewUrl)) ? (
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
                src={form.documentFile ? URL.createObjectURL(form.documentFile) : existingPreviewUrl}
                alt="Prévia do documento"
                sx={{
                  maxWidth: '100%',
                  maxHeight: 260,
                  objectFit: 'contain',
                  borderRadius: 1
                }}
              />
            </Box>
          ) : loadingExistingPreview ? (
            <Typography variant="caption" color="text.secondary">
              Carregando prévia da imagem...
            </Typography>
          ) : null}
          {((form.documentFile && !form.documentFile.type.startsWith('image/')) || (!form.documentFile && form.existingDocumentUrl && !existingIsImage)) && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              <Typography variant="caption" color="text.secondary">
                {`Prévia disponível apenas para imagem. Arquivo atual: ${form.documentFile?.name || form.existingDocumentName || 'documento'}`}
              </Typography>
              {!form.documentFile && form.existingDocumentUrl && (
                <Button size="small" variant="text" onClick={() => void openAuthenticatedPreview(form.existingDocumentUrl)}>
                  Ver documento
                </Button>
              )}
              {!form.documentFile && form.existingDocumentUrl && (
                <Button size="small" variant="outlined" onClick={() => void downloadAuthenticatedPreview(form.existingDocumentUrl)}>
                  Baixar documento
                </Button>
              )}
            </Box>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="contained" onClick={onSave}>
          {form.existingDocumentId || form.existingDocumentUrl ? 'Salvar edição' : 'Adicionar documento'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

