import { alpha } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

export type LogisticsStatusTabKey = 'all' | 'pending' | 'processing' | 'completed' | 'planned' | 'delayed';

/** Valor enviado em `status` na query (ajuste se o backend usar outros literais). */
export const STATUS_TAB_API: Record<Exclude<LogisticsStatusTabKey, 'all'>, string> = {
  pending: 'PENDING',
  processing: 'EM ROTA',
  completed: 'CONCLUIDA',
  planned: 'PLANEJADA',
  delayed: 'ATRASADA'
};

export const statusTabLabel: Record<LogisticsStatusTabKey, string> = {
  all: 'Todos',
  pending: 'Pendente',
  processing: 'Em rota',
  completed: 'Concluida',
  planned: 'Planejada',
  delayed: 'Atrasada'
};

const norm = (s: string | null | undefined) =>
  String(s ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export function logisticsOrderStatusLabel(status: string | null | undefined): string {
  const k = norm(status).replace(/[-_]/g, ' ');
  if (k === 'pending' || k === 'pendente') return statusTabLabel.pending;
  if (
    k === 'processing' ||
    k === 'processando' ||
    k === 'assigned' ||
    k === 'in transit' ||
    k === 'in progress' ||
    k === 'on route' ||
    k === 'em rota'
  )
    return statusTabLabel.processing;
  if (k === 'completed' || k === 'complete' || k === 'completo' || k === 'concluida' || k === 'delivered' || k === 'entregue')
    return statusTabLabel.completed;
  if (k === 'planned' || k === 'planejada') return statusTabLabel.planned;
  if (k === 'delayed' || k === 'atrasada') return statusTabLabel.delayed;
  return status ? String(status) : '—';
}

export function logisticsOrderStatusChipSx(status: string | null | undefined, theme: Theme) {
  const k = norm(status).replace(/[-_]/g, ' ');
  if (k === 'completed' || k === 'complete' || k === 'concluida' || k === 'entregue')
    return { bgcolor: alpha(theme.palette.success.main, 0.12), color: theme.palette.success.main };
  if (k === 'processing' || k === 'processando' || k === 'em rota' || k === 'assigned' || k === 'in progress' || k === 'on route')
    return { bgcolor: alpha(theme.palette.warning.main, 0.12), color: theme.palette.warning.main };
  if (k === 'delayed' || k === 'atrasada')
    return { bgcolor: alpha(theme.palette.error.main, 0.12), color: theme.palette.error.main };
  if (k === 'planned' || k === 'planejada')
    return { bgcolor: alpha(theme.palette.info.main, 0.12), color: theme.palette.info.main };
  if (k === 'pending' || k === 'pendente')
    return { bgcolor: alpha(theme.palette.grey[500], 0.12), color: theme.palette.text.secondary };
  return { bgcolor: alpha(theme.palette.grey[500], 0.1), color: theme.palette.text.secondary };
}
