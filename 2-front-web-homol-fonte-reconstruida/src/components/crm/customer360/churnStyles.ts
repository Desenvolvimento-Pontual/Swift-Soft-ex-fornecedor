import type { ChipProps } from '@mui/material/Chip';

export type ChurnVisualLevel = 'unknown' | 'healthy' | 'attention' | 'risk' | 'high';

export function resolveChurnVisualLevel(status?: string | null): ChurnVisualLevel {
  if (!status) return 'unknown';
  const s = status.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

  if (s.includes('sem_dados') || s.includes('sem dados') || s.includes('nao_classif')) return 'unknown';
  if (s.includes('estabil') || s.includes('saud') || s.includes('healthy') || s === 'ok') return 'healthy';
  if (s.includes('atenc') || s.includes('attention') || s.includes('medio')) return 'attention';
  if (s.includes('alto') || s.includes('high') || s.includes('critico')) return 'high';
  if (s.includes('risco') || s.includes('risk') || s.includes('at_risk')) return 'risk';

  return 'unknown';
}

const LEVEL_LABEL: Record<ChurnVisualLevel, string> = {
  unknown: 'Não classificado',
  healthy: 'Saudável',
  attention: 'Atenção',
  risk: 'Risco',
  high: 'Alto risco'
};

export function churnLevelLabel(level: ChurnVisualLevel, statusLabel?: string): string {
  if (statusLabel?.trim()) return statusLabel;
  return LEVEL_LABEL[level];
}

export function churnChipColor(level: ChurnVisualLevel): ChipProps['color'] {
  switch (level) {
    case 'healthy':
      return 'success';
    case 'attention':
      return 'warning';
    case 'risk':
      return 'warning';
    case 'high':
      return 'error';
    default:
      return 'default';
  }
}

export function churnCardAccent(level: ChurnVisualLevel): string {
  switch (level) {
    case 'healthy':
      return 'success.main';
    case 'attention':
      return 'warning.main';
    case 'risk':
      return 'warning.dark';
    case 'high':
      return 'error.main';
    default:
      return 'grey.400';
  }
}
