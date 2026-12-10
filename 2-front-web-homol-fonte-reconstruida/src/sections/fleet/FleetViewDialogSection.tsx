import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';

import { openAuthenticatedPreview } from 'utils/documentPreview';

import { FleetFormState } from './types';
import type { FleetListViewMode } from './fleetListTypes';

type Props = {
  open: boolean;
  loading: boolean;
  viewMode?: FleetListViewMode;
  form: FleetFormState;
  driverName: string;
  getDocumentStatusLabel: (status: FleetFormState['documentStatus']) => string;
  getDriverDocumentTypeLabel: (type: FleetFormState['driverDocumentType']) => string;
  onClose: () => void;
};

function Field({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2">{value || '—'}</Typography>
    </Box>
  );
}

const fleetTypeLabel: Record<FleetFormState['fleetType'], string> = {
  own: 'Própria',
  third_party: 'Terceirizada',
  '': '—'
};

const fleetStatusLabel: Record<FleetFormState['fleetStatus'], string> = {
  draft: 'Rascunho',
  operational: 'Operacional',
  inactive: 'Inativa',
  blocked: 'Bloqueada',
  '': '—'
};

const truckStatusLabel: Record<FleetFormState['status'], string> = {
  active: 'Ativo',
  inactive: 'Inativo',
  maintenance: 'Em manutenção',
  blocked: 'Bloqueado',
  '': '—'
};

const tankStatusLabel: Record<FleetFormState['tankStatus'], string> = {
  active: 'Ativo',
  inactive: 'Inativo',
  maintenance: 'Em manutenção',
  blocked: 'Bloqueado',
  '': '—'
};

const carrierStatusLabel: Record<FleetFormState['carrierStatus'], string> = {
  active: 'Ativa',
  inactive: 'Inativa',
  blocked: 'Bloqueada',
  '': '—'
};

const tireStatusLabel: Record<FleetFormState['tires'][number]['status'], string> = {
  installed: 'Instalado',
  stock: 'Estoque',
  maintenance: 'Manutenção',
  inactive: 'Inativo',
  damaged: 'Danificado',
  discarded: 'Descartado',
  '': '—'
};

const tireSideLabel: Record<FleetFormState['tires'][number]['side'], string> = {
  left: 'Esquerdo',
  right: 'Direito',
  '': '—'
};

const tireAssemblyLabel: Record<FleetFormState['tires'][number]['assemblyType'], string> = {
  single: 'Simples',
  dual: 'Duplo',
  '': '—'
};

const dualPositionLabel: Record<FleetFormState['tires'][number]['dualPosition'], string> = {
  inner: 'Interno',
  outer: 'Externo',
  '': '—'
};

export default function FleetViewDialogSection({
  open,
  loading,
  viewMode = 'fleets',
  form,
  driverName,
  getDocumentStatusLabel,
  getDriverDocumentTypeLabel,
  onClose
}: Props) {
  const showFleetSection = viewMode === 'fleets';
  const showTruckSection = viewMode === 'fleets' || viewMode === 'trucks';
  const showDriverSection = viewMode === 'fleets';
  const showTankSection = viewMode === 'fleets' || viewMode === 'tank';
  const showTireSection = viewMode === 'fleets' || viewMode === 'tires';
  const titleByMode: Record<FleetListViewMode, string> = {
    fleets: 'Detalhes da frota',
    trucks: 'Detalhes do caminhão',
    tank: 'Detalhes do tanque',
    tires: 'Detalhes do pneu'
  };

  return (
    <Dialog open={open} onClose={() => !loading && onClose()} fullWidth maxWidth="md">
      <DialogTitle>{titleByMode[viewMode]}</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {showFleetSection ? (
            <>
              <Typography variant="subtitle1" fontWeight={600}>
                Frota
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                <Field label="Nome" value={form.fleetName} />
                <Field label="Tipo" value={fleetTypeLabel[form.fleetType]} />
                <Field label="Status" value={fleetStatusLabel[form.fleetStatus]} />
                <Field label="Descrição" value={form.fleetDescription} />
              </Box>

              <Field label="Transportadora (Razão Social)" value={form.carrierRazaoSocial} />
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                <Field label="CNPJ" value={form.carrierCnpj} />
                <Field label="RNTRC" value={form.carrierRntrc} />
                <Field label="Status da transportadora" value={carrierStatusLabel[form.carrierStatus]} />
                <Field label="Contato" value={form.carrierContactInfo} />
                <Field label="Início contrato" value={form.carrierContractStartDate} />
                <Field label="Fim contrato" value={form.carrierContractEndDate} />
              </Box>
            </>
          ) : null}

          {showTruckSection ? (
            <>
              {showFleetSection ? <Divider /> : null}
              <Typography variant="subtitle1" fontWeight={600}>
                Caminhão
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                <Field label="Placa" value={form.plate} />
                <Field label="Modelo" value={form.model} />
                <Field label="Status" value={truckStatusLabel[form.status]} />
                <Field label="Motivo do status" value={form.unavailabilityNote} />
              </Box>
              <Box sx={{ p: 1.25, border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}>
                <Typography variant="subtitle2">Documento do caminhão</Typography>
                <Field label="Arquivo" value={form.documentFile?.name || form.existingDocumentName} />
                <Field label="Status" value={getDocumentStatusLabel(form.documentStatus)} />
                <Field label="Número" value={form.documentNumber} />
                <Field label="Emissão" value={form.documentIssueDate} />
                <Field label="Validade" value={form.documentExpirationDate} />
                <Field label="Motivo" value={form.documentStatusReason} />
                <Field label="Descrição" value={form.documentDescription} />
                {form.existingDocumentUrl && (
                  <Button size="small" sx={{ mt: 0.5, px: 0 }} onClick={() => void openAuthenticatedPreview(form.existingDocumentUrl)}>
                    Ver documento
                  </Button>
                )}
              </Box>
            </>
          ) : null}

          {showDriverSection ? (
            <>
              <Divider />
              <Typography variant="subtitle1" fontWeight={600}>
                Motorista
              </Typography>
              <Field label="Nome" value={driverName} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {form.driverDocuments.length === 0 && <Typography variant="body2">Nenhum documento do motorista.</Typography>}
                {form.driverDocuments.map((doc, idx) => (
                  <Box key={`driver-doc-view-${idx}`} sx={{ p: 1.25, border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}>
                    <Field label="Título" value={doc.title} />
                    <Field label="Tipo" value={getDriverDocumentTypeLabel(doc.type)} />
                    <Field label="Número" value={doc.documentNumber} />
                    <Field label="Emissão" value={doc.issueDate} />
                    <Field label="Validade" value={doc.expirationDate} />
                    <Field label="Descrição" value={doc.description} />
                    {doc.existingUrl && (
                      <Button size="small" sx={{ mt: 0.5, px: 0 }} onClick={() => void openAuthenticatedPreview(doc.existingUrl)}>
                        Ver documento
                      </Button>
                    )}
                  </Box>
                ))}
              </Box>
            </>
          ) : null}

          {showTankSection ? (
            <>
              {(showFleetSection || showTruckSection || showDriverSection) ? <Divider /> : null}
              <Typography variant="subtitle1" fontWeight={600}>
                Tanques
              </Typography>
              {(form.linkedTanks?.length ?? 0) > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {form.linkedTanks.map((tank, tIdx) => (
                    <Box key={tank.serverId ?? `tank-view-${tIdx}`} sx={{ p: 1.25, border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}>
                      <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        Tanque {tIdx + 1}
                      </Typography>
                      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                        <Field label="Nome" value={tank.name} />
                        <Field label="Identificador" value={tank.identifier} />
                        <Field label="Capacidade (L)" value={tank.capacityLiters} />
                        <Field label="Status" value={tankStatusLabel[tank.status as keyof typeof tankStatusLabel] ?? tank.status} />
                        <Field label="Motivo do status" value={tank.statusReason} />
                        <Field label="Descrição" value={tank.description} />
                      </Box>
                      <Typography variant="subtitle2" sx={{ mt: 1.5, mb: 0.5 }}>
                        Compartimentos
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {tank.compartments.filter((c) => String(c.capacityLiters ?? '').trim() || String(c.fuelType ?? '').trim()).length === 0 ? (
                          <Typography variant="body2">Nenhum compartimento.</Typography>
                        ) : (
                          tank.compartments
                            .filter((c) => String(c.capacityLiters ?? '').trim() || String(c.fuelType ?? '').trim())
                            .map((comp, idx) => (
                              <Box key={`comp-view-${tIdx}-${idx}`} sx={{ p: 1, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
                                <Field label={`Compartimento ${idx + 1} - Capacidade (L)`} value={comp.capacityLiters} />
                                <Field label="Tipo de combustível" value={comp.fuelType} />
                              </Box>
                            ))
                        )}
                      </Box>
                    </Box>
                  ))}
                </Box>
              ) : (
                <>
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                    <Field label="Nome do tanque" value={form.tankName} />
                    <Field label="Identificador" value={form.tankIdentifier} />
                    <Field label="Capacidade (L)" value={form.tankCapacityLiters} />
                    <Field label="Status" value={tankStatusLabel[form.tankStatus]} />
                    <Field label="Motivo do status" value={form.tankStatusReason} />
                    <Field label="Descrição" value={form.tankDescription} />
                  </Box>

                  <Typography variant="subtitle2">Compartimentos</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {form.compartments.length === 0 && <Typography variant="body2">Nenhum compartimento.</Typography>}
                    {form.compartments.map((comp, idx) => (
                      <Box key={`comp-view-${idx}`} sx={{ p: 1.25, border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}>
                        <Field label={`Compartimento ${idx + 1} - Capacidade (L)`} value={comp.capacityLiters} />
                        <Field label="Tipo de combustível" value={comp.fuelType} />
                      </Box>
                    ))}
                  </Box>
                </>
              )}
            </>
          ) : null}

          {showTireSection ? (
            <>
              {(showFleetSection || showTruckSection || showDriverSection || showTankSection) ? <Divider /> : null}
              <Typography variant="subtitle1" fontWeight={600}>
                Pneus
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {form.tires.length === 0 && <Typography variant="body2">Nenhum pneu cadastrado.</Typography>}
                {form.tires.map((tire, idx) => (
                  <Box key={`tire-view-${idx}`} sx={{ p: 1.25, border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}>
                    <Typography variant="subtitle2" sx={{ mb: 0.75 }}>
                      Pneu {idx + 1}
                    </Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
                      <Field label="Eixo" value={tire.axleNumber} />
                      <Field label="Lado" value={tireSideLabel[tire.side]} />
                      <Field label="Montagem" value={tireAssemblyLabel[tire.assemblyType]} />
                      <Field label="Posição dual" value={dualPositionLabel[tire.dualPosition]} />
                      <Field label="Status" value={tireStatusLabel[tire.status]} />
                      <Field label="Motivo do status" value={tire.statusReason} />
                      <Field label="Marca" value={tire.brand} />
                      <Field label="Modelo" value={tire.model} />
                      <Field label="Tamanho" value={tire.size} />
                      <Field label="Número de série" value={tire.serialNumber} />
                      <Field label="Código" value={tire.code} />
                      <Field label="Descrição" value={tire.description} />
                    </Box>
                  </Box>
                ))}
              </Box>
            </>
          ) : null}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Fechar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
