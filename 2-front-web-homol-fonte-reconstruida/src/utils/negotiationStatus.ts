/** Normaliza status de negociação vindos da API (inglês/português). */
export function normalizeNegotiationStatus(raw?: string | null): string {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
}

const STATUS_LABELS: Record<string, string> = {
  concluded: 'Concluída',
  concluido: 'Concluído',
  concluida: 'Concluída',
  concluída: 'Concluída',
  closed: 'Fechada',
  fechado: 'Fechado',
  fechada: 'Fechada',
  won: 'Ganha',
  ganho: 'Ganha',
  ganha: 'Ganha',
  lost: 'Perdida',
  perdido: 'Perdido',
  perdida: 'Perdida',
  cancelled: 'Cancelada',
  canceled: 'Cancelada',
  cancelado: 'Cancelado',
  cancelada: 'Cancelada',
  'in-progress': 'Em andamento',
  in_progress: 'Em andamento',
  'em-andamento': 'Em andamento',
  open: 'Em aberto',
  active: 'Ativa',
  pending: 'Pendente',
  draft: 'Rascunho',
  novo: 'Nova',
  new: 'Nova'
};

/** Rótulo em português para exibição na UI. */
export function formatNegotiationStatusLabel(raw?: string | null): string {
  const normalized = normalizeNegotiationStatus(raw);
  if (!normalized) return '—';
  if (STATUS_LABELS[normalized]) return STATUS_LABELS[normalized];

  return normalized
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function isNegotiationConcludedStatus(raw?: string | null): boolean {
  const s = normalizeNegotiationStatus(raw);
  if (!s) return false;
  return (
    s === 'concluded' ||
    s === 'concluido' ||
    s === 'concluida' ||
    s === 'concluída' ||
    s === 'fechado' ||
    s === 'fechada' ||
    s === 'closed' ||
    s.includes('ganho') ||
    s === 'won'
  );
}

export function isNegotiationCancelledStatus(raw?: string | null): boolean {
  const s = normalizeNegotiationStatus(raw);
  if (!s) return false;
  return (
    s === 'cancelled' ||
    s === 'canceled' ||
    s === 'cancelado' ||
    s === 'cancelada' ||
    s.includes('cancel') ||
    s.includes('perdido') ||
    s === 'lost'
  );
}

export function isNegotiationFinishedStatus(raw?: string | null): boolean {
  return isNegotiationConcludedStatus(raw) || isNegotiationCancelledStatus(raw);
}
