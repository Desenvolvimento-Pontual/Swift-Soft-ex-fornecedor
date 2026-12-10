import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Box from '@mui/material/Box';

import type { Profile360NegotiationItem } from 'api/customerProfile360';
import EmptyState from 'components/crm/customer360/EmptyState';
import { negotiationDate, negotiationTitle, negotiationValue, negotiationVolume } from './profile360Format';

type Profile360OverviewTabProps = {
  openItems: Profile360NegotiationItem[];
  recentConcluded: Profile360NegotiationItem[];
  onNegotiationClick: (item: Profile360NegotiationItem) => void;
  onCreateNegotiation?: () => void;
};

function OpenNegotiationRow({
  item,
  onClick
}: {
  item: Profile360NegotiationItem;
  onClick: () => void;
}) {
  const stale = item.daysStale ?? 0;
  return (
    <Box
      onClick={onClick}
      sx={{
        p: 1.5,
        borderRadius: 1,
        border: '1px solid',
        borderColor: 'divider',
        cursor: 'pointer',
        '&:hover': { bgcolor: 'action.hover' }
      }}
    >
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
        {item.stageName && (
          <Chip
            size="small"
            label={item.stageName}
            sx={item.stageColor ? { bgcolor: item.stageColor, color: '#fff' } : undefined}
          />
        )}
        <Typography variant="body2" fontWeight={600} sx={{ flex: 1 }}>
          {negotiationTitle(item)}
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary">
        {negotiationValue(item)}
        {stale > 0 && ` · ${stale} ${stale === 1 ? 'dia parado' : 'dias parados'}`}
      </Typography>
    </Box>
  );
}

export default function Profile360OverviewTab({
  openItems,
  recentConcluded,
  onNegotiationClick,
  onCreateNegotiation
}: Profile360OverviewTabProps) {
  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 6 }}>
        <Card variant="outlined" sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Negociações em aberto
            </Typography>
            {openItems.length === 0 ? (
              <EmptyState title="Nenhuma negociação aberta" ctaLabel="Criar negociação" onCta={onCreateNegotiation} />
            ) : (
              <Stack spacing={1}>
                {openItems.map((item) => (
                  <OpenNegotiationRow key={item.id} item={item} onClick={() => onNegotiationClick(item)} />
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Card variant="outlined" sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Últimas compras
            </Typography>
            {recentConcluded.length === 0 ? (
              <EmptyState title="Sem compras no período" />
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Data</TableCell>
                    <TableCell>Título</TableCell>
                    <TableCell align="right">Volume</TableCell>
                    <TableCell align="right">Valor</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentConcluded.map((item) => (
                    <TableRow
                      key={item.id}
                      hover
                      sx={{ cursor: 'pointer' }}
                      onClick={() => onNegotiationClick(item)}
                    >
                      <TableCell>{negotiationDate(item)}</TableCell>
                      <TableCell>{negotiationTitle(item)}</TableCell>
                      <TableCell align="right">{negotiationVolume(item)}</TableCell>
                      <TableCell align="right">{negotiationValue(item)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
