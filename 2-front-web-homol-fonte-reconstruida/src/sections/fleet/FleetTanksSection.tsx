import { useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import CloseOutlined from '@ant-design/icons/CloseOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';

import FleetNativeSelectWithClear from './FleetNativeSelectWithClear';
import type { FleetFormState, FleetLinkedTank, FormSetter } from './types';

function compartmentsToDisplay(tank: FleetLinkedTank) {
  return (tank.compartments ?? []).filter(
    (c) => String(c.capacityLiters ?? '').trim() || String(c.fuelType ?? '').trim()
  );
}

type TankPickOption = { id: string; label: string };

type Props = {
  form: FleetFormState;
  setForm: FormSetter;
  truckId: string;
  tankPickOptions: TankPickOption[];
  onOpenCreateTankModal?: () => void;
  onAddExistingTank?: (tankId: string) => void | Promise<void>;
};

export default function FleetTanksSection({ form, setForm, truckId, tankPickOptions, onOpenCreateTankModal, onAddExistingTank }: Props) {
  const [tankPickFieldKey, setTankPickFieldKey] = useState(0);
  const tanks = form.linkedTanks ?? [];
  const usedIds = new Set(tanks.map((t) => t.serverId).filter(Boolean));
  const pickOptions = tankPickOptions.filter((o) => !usedIds.has(o.id));
  const canPickTank = Boolean(truckId && onAddExistingTank && pickOptions.length > 0);

  return (
    <>
      <Typography variant="subtitle1" fontWeight={600}>
        Tanques
      </Typography>
      {!truckId ? (
        <Typography variant="body2" color="warning.main">
          Cadastre ou selecione um caminhão para poder cadastrar tanques ou vincular tanques existentes.
        </Typography>
      ) : null}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, alignItems: 'flex-start', mb: 1 }}>
        <Button
          variant="contained"
          size="small"
          startIcon={<PlusOutlined />}
          onClick={() => onOpenCreateTankModal?.()}
          disabled={!truckId || !onOpenCreateTankModal}
        >
          Cadastrar tanque
        </Button>
        <FleetNativeSelectWithClear
          key={tankPickFieldKey}
          select
          label="Adicionar tanque existente"
          value=""
          onChange={(e) => {
            const id = e.target.value;
            if (id) void onAddExistingTank?.(id);
          }}
          disabled={!canPickTank}
          clearAlways={canPickTank}
          onClear={() => setTankPickFieldKey((k) => k + 1)}
          sx={{ minWidth: 240, width: { xs: '100%', sm: 320 } }}
        >
          <option value="">Selecione...</option>
          {pickOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </FleetNativeSelectWithClear>
        {truckId ? (
          <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 420 }}>
            Você pode vincular vários tanques. Cada um aparece na lista com nome, identificador e compartimentos; use o X para
            remover da seleção.
          </Typography>
        ) : null}
      </Box>

      {tanks.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Nenhum tanque vinculado. Use Cadastrar ou selecione um existente.
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {tanks.map((t, idx) => {
            const compRows = compartmentsToDisplay(t);
            return (
              <Box
                key={t.serverId ?? `draft-${idx}`}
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
                <Box sx={{ flex: 1, minWidth: 200 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    Nome do tanque
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {t.name?.trim() || '—'}
                  </Typography>

                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.25 }}>
                    Identificador
                  </Typography>
                  <Typography variant="body2">{t.identifier?.trim() || '—'}</Typography>

                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.25 }}>
                    Compartimentos vinculados
                  </Typography>
                  {compRows.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      Nenhum compartimento cadastrado neste tanque.
                    </Typography>
                  ) : (
                    <Box
                      component="ul"
                      sx={{
                        m: 0,
                        mt: 0.5,
                        pl: 2.25,
                        listStyle: 'disc'
                      }}
                    >
                      {compRows.map((c, ci) => {
                        const cap = String(c.capacityLiters ?? '').trim();
                        const desc = String(c.fuelType ?? '').trim();
                        return (
                          <Box key={`comp-${t.serverId ?? idx}-${ci}`} component="li" sx={{ mb: 0.75 }}>
                            <Typography component="span" variant="body2" fontWeight={600}>
                              Compartimento {ci + 1}
                            </Typography>
                            {cap ? (
                              <Typography component="span" variant="body2">
                                {': '}
                                {cap} L
                              </Typography>
                            ) : null}
                            {desc ? (
                              <Typography component="span" variant="body2" color="text.secondary">
                                {cap ? ' · ' : ': '}
                                {desc}
                              </Typography>
                            ) : null}
                          </Box>
                        );
                      })}
                    </Box>
                  )}
                </Box>
                <Tooltip title="Remover tanque da seleção">
                  <IconButton
                    size="small"
                    color="error"
                    aria-label="Remover tanque da seleção"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        linkedTanks: prev.linkedTanks.filter((_, i) => i !== idx)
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
