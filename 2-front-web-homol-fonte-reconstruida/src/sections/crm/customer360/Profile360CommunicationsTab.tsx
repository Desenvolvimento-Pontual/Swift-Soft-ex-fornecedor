import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';

import type { Profile360Communication } from 'api/customerProfile360';
import type { TaskType } from 'api/tasks';
import CommunicationTypeIcon, { communicationTypeLabel } from 'components/crm/customer360/CommunicationTypeIcon';
import EmptyState from 'components/crm/customer360/EmptyState';
import { formatDateOnlyBR } from 'utils/date';
import { taskStatusLabel } from './profile360Format';

const FILTER_TYPES: Array<{ value: TaskType | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'Todos' },
  { value: 'EMAIL', label: 'E-mail' },
  { value: 'CALL', label: 'Ligação' },
  { value: 'MEETING', label: 'Reunião' },
  { value: 'WHATSAPP', label: 'WhatsApp' },
  { value: 'IN_PERSON_VISIT', label: 'Visita' }
];

type Profile360CommunicationsTabProps = {
  items: Profile360Communication[];
  onNewCommunication: () => void;
};

export default function Profile360CommunicationsTab({ items, onNewCommunication }: Profile360CommunicationsTabProps) {
  const [typeFilter, setTypeFilter] = useState<TaskType | 'ALL'>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => (typeFilter === 'ALL' ? items : items.filter((i) => i.type === typeFilter)),
    [items, typeFilter]
  );

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
          {FILTER_TYPES.map((f) => (
            <Chip
              key={f.value}
              size="small"
              label={f.label}
              variant={typeFilter === f.value ? 'filled' : 'outlined'}
              color={typeFilter === f.value ? 'primary' : 'default'}
              onClick={() => setTypeFilter(f.value)}
            />
          ))}
        </Stack>
        <Button variant="contained" size="small" onClick={onNewCommunication}>
          + Nova comunicação
        </Button>
      </Stack>

      {filtered.length === 0 ? (
        <EmptyState
          title="Nenhuma comunicação registrada no período"
          ctaLabel="Registrar comunicação"
          onCta={onNewCommunication}
        />
      ) : (
        <Stack spacing={1.5}>
          {filtered.map((item) => {
            const expanded = expandedId === item.id;
            const desc = item.description?.trim();
            return (
              <Box
                key={item.id}
                sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
              >
                <Stack direction="row" spacing={1.5} alignItems="flex-start">
                  <CommunicationTypeIcon type={item.type} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2">{item.title || communicationTypeLabel(item.type)}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDateOnlyBR(item.scheduledDate)} · {taskStatusLabel(item.status)}
                    </Typography>
                    {desc && (
                      <>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 0.5, cursor: 'pointer' }}
                          onClick={() => setExpandedId(expanded ? null : item.id)}
                          noWrap={!expanded}
                        >
                          {desc}
                        </Typography>
                        <Collapse in={expanded}>
                          <Typography variant="body2" sx={{ mt: 0.5 }}>
                            {desc}
                          </Typography>
                        </Collapse>
                      </>
                    )}
                  </Box>
                </Stack>
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
