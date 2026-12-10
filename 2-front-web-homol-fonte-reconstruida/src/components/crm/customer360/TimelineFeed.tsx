import { useMemo, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import FileTextOutlined from '@ant-design/icons/FileTextOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import CloseCircleOutlined from '@ant-design/icons/CloseCircleOutlined';
import MessageOutlined from '@ant-design/icons/MessageOutlined';
import BarChartOutlined from '@ant-design/icons/BarChartOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';

import type { Profile360TimelineEvent, Profile360TimelineKind } from 'api/customerProfile360';
import { formatRelativeTime } from 'utils/relativeTime';
import EmptyState from './EmptyState';

const KIND_META: Record<
  Profile360TimelineKind,
  { label: string; icon: ReactNode }
> = {
  negotiation_created: { label: 'Negociação criada', icon: <FileTextOutlined /> },
  negotiation_concluded: { label: 'Negociação concluída', icon: <CheckCircleOutlined /> },
  negotiation_cancelled: { label: 'Negociação cancelada', icon: <CloseCircleOutlined /> },
  communication: { label: 'Comunicação', icon: <MessageOutlined /> },
  churn_status: { label: 'Churn', icon: <BarChartOutlined /> },
  customer_updated: { label: 'Cadastro', icon: <EditOutlined /> }
};

type TimelineFeedProps = {
  events: Profile360TimelineEvent[];
  showFilters?: boolean;
  compact?: boolean;
};

export default function TimelineFeed({ events, showFilters = true, compact = false }: TimelineFeedProps) {
  const kinds = useMemo(() => Array.from(new Set(events.map((e) => e.kind))), [events]);
  const [enabledKinds, setEnabledKinds] = useState<Set<Profile360TimelineKind>>(
    () => new Set(kinds as Profile360TimelineKind[])
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => events.filter((e) => enabledKinds.has(e.kind)),
    [events, enabledKinds]
  );

  const toggleKind = (kind: Profile360TimelineKind) => {
    setEnabledKinds((prev) => {
      const next = new Set(prev);
      if (next.has(kind)) next.delete(kind);
      else next.add(kind);
      return next;
    });
  };

  if (!events.length) {
    return <EmptyState title="Nenhum evento no período" description="Altere o período ou registre atividades no cliente." />;
  }

  return (
    <Box>
      {showFilters && kinds.length > 1 && (
        <FormGroup row sx={{ mb: 2, gap: 0.5 }}>
          {kinds.map((kind) => {
            const meta = KIND_META[kind as Profile360TimelineKind];
            return (
              <FormControlLabel
                key={kind}
                control={
                  <Checkbox
                    size="small"
                    checked={enabledKinds.has(kind as Profile360TimelineKind)}
                    onChange={() => toggleKind(kind as Profile360TimelineKind)}
                  />
                }
                label={<Chip size="small" label={meta?.label ?? kind} variant="outlined" />}
              />
            );
          })}
        </FormGroup>
      )}

      <Stack spacing={compact ? 1 : 1.5}>
        {filtered.map((event, index) => {
          const meta = KIND_META[event.kind] ?? { label: event.kind, icon: <FileTextOutlined /> };
          const rowId = event.id ?? `${event.kind}-${event.occurredAt}-${index}`;
          const expanded = expandedId === rowId;
          const detailsText =
            typeof event.details === 'string'
              ? event.details
              : event.details
                ? JSON.stringify(event.details, null, 2)
                : null;

          return (
            <Box
              key={rowId}
              sx={{
                display: 'flex',
                gap: 1.5,
                p: compact ? 1 : 1.5,
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider',
                cursor: detailsText ? 'pointer' : 'default',
                '&:hover': detailsText ? { bgcolor: 'action.hover' } : undefined
              }}
              onClick={() => detailsText && setExpandedId(expanded ? null : rowId)}
            >
              <Box sx={{ color: 'primary.main', mt: 0.25, fontSize: compact ? 16 : 20 }}>{meta.icon}</Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary">
                  {formatRelativeTime(event.occurredAt)}
                </Typography>
                <Typography variant={compact ? 'body2' : 'body1'}>{event.summary}</Typography>
                <Collapse in={expanded}>
                  {detailsText && (
                    <Typography
                      component="pre"
                      variant="caption"
                      color="text.secondary"
                      sx={{ mt: 1, whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}
                    >
                      {detailsText}
                    </Typography>
                  )}
                </Collapse>
              </Box>
            </Box>
          );
        })}
      </Stack>

      {filtered.length === 0 && (
        <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>
          Nenhum evento para os filtros selecionados.
        </Typography>
      )}
    </Box>
  );
}
