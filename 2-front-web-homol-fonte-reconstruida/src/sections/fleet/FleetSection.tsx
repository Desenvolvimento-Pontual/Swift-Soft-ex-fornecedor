import { useEffect, useRef, useState } from 'react';

import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { getReceitaFederalData } from 'api/customers';
import { openSnackbar } from 'api/snackbar';
import { digitsOnly, formatCNPJ } from 'utils/mask';

import FleetNativeSelectWithClear from './FleetNativeSelectWithClear';
import { FleetFormState, FormSetter } from './types';

type FleetOption = {
  id: string;
  name: string;
  type: 'own' | 'third_party';
  status?: 'draft' | 'operational' | 'inactive' | 'blocked';
  description?: string | null;
};

type Props = {
  form: FleetFormState;
  setForm: FormSetter;
   fleetOptions: FleetOption[];
  /** Edição de caminhão: mantém campos da frota visíveis mesmo com frota existente carregada. */
  isEditing?: boolean;
};

export default function FleetSection({ form, setForm, fleetOptions, isEditing = false }: Props) {
  const [cnpjSearching, setCnpjSearching] = useState(false);
  const lastSearchedCnpjRef = useRef('');
  const isUsingExistingFleet = Boolean(form.existingFleetId);

  const fetchCarrierByCnpj = async (cnpjDigits: string) => {
    if (form.fleetType !== 'third_party' || cnpjDigits.length !== 14) return;
    if (lastSearchedCnpjRef.current === cnpjDigits) return;

    try {
      setCnpjSearching(true);
      lastSearchedCnpjRef.current = cnpjDigits;
      const data = await getReceitaFederalData(cnpjDigits);
      const razaoSocial = String(data?.razaoSocial ?? data?.nome ?? data?.nomeEmpresarial ?? '').trim();
      if (razaoSocial) {
        setForm((prev) => ({ ...prev, carrierRazaoSocial: razaoSocial }));
      }
    } catch (err: any) {
      lastSearchedCnpjRef.current = '';
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Nao foi possivel buscar os dados do CNPJ automaticamente.',
        variant: 'alert',
        alert: { color: 'warning' }
      } as any);
    } finally {
      setCnpjSearching(false);
    }
  };

  useEffect(() => {
    const cnpjDigits = digitsOnly(form.carrierCnpj);
    if (cnpjDigits.length === 14 && form.fleetType === 'third_party') {
      void fetchCarrierByCnpj(cnpjDigits);
    }
    if (cnpjDigits.length < 14 && lastSearchedCnpjRef.current) {
      lastSearchedCnpjRef.current = '';
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.carrierCnpj, form.fleetType]);

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, alignItems: 'flex-start', mb: 1 }}>
        <FleetNativeSelectWithClear
          select
          fullWidth
          label="Adicionar frota existente"
          value={form.existingFleetId}
          onChange={(e) => {
            const selectedId = e.target.value;
            setForm((prev) => ({
              ...prev,
              existingFleetId: selectedId,
              fleetName: selectedId ? '' : prev.fleetName,
              fleetType: selectedId ? '' : prev.fleetType,
              fleetStatus: selectedId ? '' : prev.fleetStatus,
              fleetDescription: selectedId ? '' : prev.fleetDescription,
              carrierRazaoSocial: selectedId ? '' : prev.carrierRazaoSocial,
              carrierCnpj: selectedId ? '' : prev.carrierCnpj,
              carrierRntrc: selectedId ? '' : prev.carrierRntrc,
              carrierStatus: selectedId ? '' : prev.carrierStatus,
              carrierContractStartDate: selectedId ? '' : prev.carrierContractStartDate,
              carrierContractEndDate: selectedId ? '' : prev.carrierContractEndDate,
              carrierContactInfo: selectedId ? '' : prev.carrierContactInfo,
              carrierDescription: selectedId ? '' : prev.carrierDescription
            }));
          }}
          onClear={() => setForm((prev) => ({ ...prev, existingFleetId: '' }))}
          sx={{ width: '100%', maxWidth: { xs: '100%', sm: 320 } }}
        >
          <option value="">Selecione...</option>
          {fleetOptions.map((fleet) => (
            <option key={fleet.id} value={fleet.id}>
              {fleet.name}
            </option>
          ))}
        </FleetNativeSelectWithClear>
      </Box>
      {isUsingExistingFleet && !isEditing ? (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
          Frota existente selecionada. Remova a seleção acima para cadastrar uma nova frota.
        </Typography>
      ) : (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
            <TextField
              fullWidth
              label="Nome da frota"
              value={form.fleetName}
              disabled={isUsingExistingFleet}
              onChange={(e) => setForm((prev) => ({ ...prev, existingFleetId: '', fleetName: e.target.value }))}
            />
            <FleetNativeSelectWithClear
              select
              fullWidth
              label="Tipo da frota"
              value={form.fleetType}
              disabled={isUsingExistingFleet}
              onChange={(e) => setForm((prev) => ({ ...prev, existingFleetId: '', fleetType: e.target.value as FleetFormState['fleetType'] }))}
              onClear={() => setForm((prev) => ({ ...prev, fleetType: '' }))}
            >
              <option value="">Selecione...</option>
              <option value="own">Própria</option>
              <option value="third_party">Terceirizada</option>
            </FleetNativeSelectWithClear>
          </Box>
          <FleetNativeSelectWithClear
            select
            fullWidth
            label="Status da frota"
            value={form.fleetStatus}
            disabled={isUsingExistingFleet}
            onChange={(e) => setForm((prev) => ({ ...prev, existingFleetId: '', fleetStatus: e.target.value as FleetFormState['fleetStatus'] }))}
            onClear={() => setForm((prev) => ({ ...prev, fleetStatus: '' }))}
          >
            <option value="">Selecione...</option>
            <option value="draft">Rascunho</option>
            <option value="operational">Operacional</option>
            <option value="inactive">Inativa</option>
            <option value="blocked">Bloqueada</option>
          </FleetNativeSelectWithClear>
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Descrição da frota"
            value={form.fleetDescription}
            disabled={isUsingExistingFleet}
            onChange={(e) => setForm((prev) => ({ ...prev, existingFleetId: '', fleetDescription: e.target.value }))}
          />
          {form.fleetType === 'third_party' && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 1.5 }}>
              <TextField
                fullWidth
                label="Razão social"
                value={form.carrierRazaoSocial}
                disabled={isUsingExistingFleet}
                onChange={(e) => setForm((prev) => ({ ...prev, carrierRazaoSocial: e.target.value }))}
              />
              <TextField
                fullWidth
                label="CNPJ"
                value={form.carrierCnpj}
                disabled={isUsingExistingFleet}
                onChange={(e) => setForm((prev) => ({ ...prev, carrierCnpj: formatCNPJ(e.target.value) }))}
                helperText={cnpjSearching ? 'Buscando dados do CNPJ...' : ''}
              />
              <TextField
                fullWidth
                label="RNTRC"
                value={form.carrierRntrc}
                disabled={isUsingExistingFleet}
                onChange={(e) => setForm((prev) => ({ ...prev, carrierRntrc: e.target.value }))}
              />
              <FleetNativeSelectWithClear
                select
                fullWidth
                label="Status da transportadora"
                value={form.carrierStatus}
                disabled={isUsingExistingFleet}
                onChange={(e) => setForm((prev) => ({ ...prev, carrierStatus: e.target.value as FleetFormState['carrierStatus'] }))}
                onClear={() => setForm((prev) => ({ ...prev, carrierStatus: '' }))}
              >
                <option value="">Selecione...</option>
                <option value="active">Ativa</option>
                <option value="inactive">Inativa</option>
                <option value="blocked">Bloqueada</option>
              </FleetNativeSelectWithClear>
              <TextField
                fullWidth
                type="date"
                label="Início do contrato"
                value={form.carrierContractStartDate}
                disabled={isUsingExistingFleet}
                onChange={(e) => setForm((prev) => ({ ...prev, carrierContractStartDate: e.target.value }))}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                fullWidth
                type="date"
                label="Fim do contrato"
                value={form.carrierContractEndDate}
                disabled={isUsingExistingFleet}
                onChange={(e) => setForm((prev) => ({ ...prev, carrierContractEndDate: e.target.value }))}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                fullWidth
                label="Contato"
                value={form.carrierContactInfo}
                disabled={isUsingExistingFleet}
                onChange={(e) => setForm((prev) => ({ ...prev, carrierContactInfo: e.target.value }))}
              />
              <TextField
                fullWidth
                multiline
                minRows={2}
                label="Descrição da transportadora"
                value={form.carrierDescription}
                disabled={isUsingExistingFleet}
                onChange={(e) => setForm((prev) => ({ ...prev, carrierDescription: e.target.value }))}
                sx={{ gridColumn: { xs: '1 / -1', sm: '1 / -1' } }}
              />
            </Box>
          )}
        </>
      )}
    </>
  );
}

