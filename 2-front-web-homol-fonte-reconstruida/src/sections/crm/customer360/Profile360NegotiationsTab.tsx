import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';

import type { Profile360NegotiationItem } from 'api/customerProfile360';
import EmptyState from 'components/crm/customer360/EmptyState';
import { negotiationDate, negotiationTitle, negotiationValue, negotiationVolume } from './profile360Format';

type Profile360NegotiationsTabProps = {
  openItems: Profile360NegotiationItem[];
  recentConcluded: Profile360NegotiationItem[];
  cancelled?: Profile360NegotiationItem[];
  onNegotiationClick: (item: Profile360NegotiationItem) => void;
};

function statusChip(status?: string) {
  const s = (status || '').toLowerCase();
  if (s.includes('conclu') || s === 'concluded') return <Chip size="small" label="Concluída" color="success" />;
  if (s.includes('cancel')) return <Chip size="small" label="Cancelada" color="default" />;
  return <Chip size="small" label="Em aberto" color="primary" variant="outlined" />;
}

export default function Profile360NegotiationsTab({
  openItems,
  recentConcluded,
  cancelled = [],
  onNegotiationClick
}: Profile360NegotiationsTabProps) {
  const rows = [
    ...openItems.map((r) => ({ ...r, _status: r.status || 'in_progress' })),
    ...recentConcluded.map((r) => ({ ...r, _status: r.status || 'concluded' })),
    ...cancelled.map((r) => ({ ...r, _status: r.status || 'cancelled' }))
  ];

  if (!rows.length) {
    return (
      <Box id="profile360-tour-negotiations">
        <EmptyState title="Nenhuma negociação no período" />
      </Box>
    );
  }

  return (
    <Card variant="outlined" id="profile360-tour-negotiations">
      <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Status</TableCell>
              <TableCell>Etapa</TableCell>
              <TableCell>Título</TableCell>
              <TableCell>Atualização</TableCell>
              <TableCell align="right">Volume</TableCell>
              <TableCell align="right">Valor</TableCell>
              <TableCell align="right">Parado</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((item) => (
              <TableRow key={`${item._status}-${item.id}`} hover sx={{ cursor: 'pointer' }} onClick={() => onNegotiationClick(item)}>
                <TableCell>{statusChip(item._status)}</TableCell>
                <TableCell>{item.stageName || '—'}</TableCell>
                <TableCell>{negotiationTitle(item)}</TableCell>
                <TableCell>{negotiationDate(item)}</TableCell>
                <TableCell align="right">{negotiationVolume(item)}</TableCell>
                <TableCell align="right">{negotiationValue(item)}</TableCell>
                <TableCell align="right">{item.daysStale != null && item.daysStale > 0 ? `${item.daysStale}d` : '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
