import { useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import CloseOutlined from '@ant-design/icons/CloseOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';

import FleetNativeSelectWithClear from './FleetNativeSelectWithClear';
import { FleetFormState, FormSetter } from './types';

type TirePickOption = { id: string; label: string };

type Props = {
  form: FleetFormState;
  setForm: FormSetter;
  truckId: string;
  tirePickOptions: TirePickOption[];
  onOpenCreateTireModal?: () => void;
  onAddExistingTire?: (tireId: string) => void | Promise<void>;
};

function tireSideLabel(side: string) {
  if (side === 'left') return 'Esquerdo';
  if (side === 'right') return 'Direito';
  return '—';
}

function tireAssemblyLabel(v: string) {
  if (v === 'single') return 'Simples';
  if (v === 'dual') return 'Duplo';
  return '—';
}

function tireDualLabel(v: string) {
  if (v === 'inner') return 'Interno';
  if (v === 'outer') return 'Externo';
  return '—';
}

const tireStatusLabels: Record<string, string> = {
  installed: 'Instalado',
  stock: 'Estoque',
  maintenance: 'Manutenção',
  inactive: 'Inativo',
  damaged: 'Danificado',
  discarded: 'Descartado'
};

function tireStatusLabel(status: string) {
  return tireStatusLabels[status] ?? (status ? status : '—');
}

function FieldLine({ label, value }: { label: string; value: string }) {
  const v = value?.trim() || '—';
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
        {v}
      </Typography>
    </Box>
  );
}

export default function TiresSection({ form, setForm, truckId, tirePickOptions, onOpenCreateTireModal, onAddExistingTire }: Props) {
  const [tirePickFieldKey, setTirePickFieldKey] = useState(0);
  const criticalStatuses: FleetFormState['tires'][number]['status'][] = ['damaged', 'inactive', 'discarded'];
  const usedIds = new Set(
    form.tires.map((t) => String(t.serverId ?? '').trim().toLowerCase()).filter(Boolean)
  );
  const pickOptions = tirePickOptions.filter((o) => !usedIds.has(String(o.id).trim().toLowerCase()));
  const canUseTirePicker = Boolean(truckId && onAddExistingTire);

  return (
    <>
      <Typography variant="subtitle1" fontWeight={600}>
        Pneus
      </Typography>
      {!truckId ? (
        <Typography variant="body2" color="warning.main">
          Cadastre ou selecione um caminhão para poder cadastrar pneus ou vincular pneus existentes.
        </Typography>
      ) : null}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, alignItems: 'flex-start', mb: 1 }}>
        {onOpenCreateTireModal ? (
          <Button
            variant="contained"
            size="small"
            startIcon={<PlusOutlined />}
            onClick={onOpenCreateTireModal}
            disabled={!truckId}
          >
            Cadastrar pneu
          </Button>
        ) : null}
        <FleetNativeSelectWithClear
          key={tirePickFieldKey}
          select
          label="Adicionar pneu existente"
          value=""
          onChange={(e) => {
            const id = e.target.value;
            if (id) void onAddExistingTire?.(id);
          }}
          disabled={!canUseTirePicker}
          clearAlways={canUseTirePicker}
          onClear={() => setTirePickFieldKey((k) => k + 1)}
          sx={{ minWidth: 240, width: { xs: '100%', sm: 320 } }}
        >
          <option value="">Selecione...</option>
          {pickOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </FleetNativeSelectWithClear>
      </Box>

      {form.tires.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Nenhum pneu na lista. Use Cadastrar ou selecione um existente.
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {form.tires.map((tire, idx) => {
            const tireNeedsStatusReason = criticalStatuses.includes(tire.status);
            return (
              <Box
                key={tire.serverId ?? `draft-${idx}`}
                sx={{
                  p: 1.5,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1.5,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 1
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                    Pneu {idx + 1}
                  </Typography>

                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.25 }}>
                    Dados para visualização
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                      gap: 1.5,
                      mb: 1.5
                    }}
                  >
                    <FieldLine label="Eixo" value={tire.axleNumber} />
                    <FieldLine label="Lado" value={tireSideLabel(tire.side)} />
                    <FieldLine label="Montagem" value={tireAssemblyLabel(tire.assemblyType)} />
                    <FieldLine label="Posição dual" value={tireDualLabel(tire.dualPosition)} />
                    <FieldLine label="Status" value={tireStatusLabel(tire.status)} />
                    {tireNeedsStatusReason || tire.statusReason.trim() ? (
                      <FieldLine label="Motivo do status" value={tire.statusReason} />
                    ) : null}
                    <FieldLine label="Marca" value={tire.brand} />
                    <FieldLine label="Modelo" value={tire.model} />
                    <FieldLine label="Tamanho" value={tire.size} />
                    <FieldLine label="Número de série" value={tire.serialNumber} />
                    <FieldLine label="Código" value={tire.code} />
                    <Box sx={{ gridColumn: { xs: '1 / -1', sm: '1 / -1' } }}>
                      <FieldLine label="Descrição" value={tire.description} />
                    </Box>
                  </Box>

                </Box>
                <Tooltip title="Remover pneu da seleção">
                  <IconButton
                    size="small"
                    color="error"
                    aria-label="Remover pneu da seleção"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        tires: prev.tires.filter((_, i) => i !== idx)
                      }))
                    }
                  >
                    <CloseOutlined />
                  </IconButton>
                </Tooltip>
              </Box>
            );
          })}
        </Box>
      )}
    </>
  );
}
