import { formatCNPJ, formatCPF } from 'api/customers';
import type { Profile360Customer, Profile360NegotiationItem } from 'api/customerProfile360';
import { formatCurrencyBR, formatQuantityBR } from 'utils/negotiationMetrics';
import { formatDateOnlyBR } from 'utils/date';

export function formatProfileCurrency(value?: number | null): string {
  if (value == null || !Number.isFinite(value)) return '—';
  return formatCurrencyBR(value);
}

export function formatProfileVolume(value?: number | null): string {
  if (value == null || !Number.isFinite(value)) return '—';
  return `${formatQuantityBR(value)} L`;
}

export function customerDisplayName(c?: Profile360Customer | null): string {
  return c?.displayName?.trim() || c?.company?.tradeName?.trim() || c?.person?.fullName?.trim() || 'Cliente';
}

export function customerDocumentLine(c?: Profile360Customer | null): string | null {
  if (!c) return null;
  if (c.kind === 'COMPANY' && c.company?.cnpj) return `CNPJ: ${formatCNPJ(c.company.cnpj)}`;
  if (c.person?.cpf) return `CPF: ${formatCPF(c.person.cpf)}`;
  return null;
}

export function customerSinceLabel(createdAt?: string): string | null {
  if (!createdAt) return null;
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
}

export function negotiationTitle(item: Profile360NegotiationItem): string {
  return item.title?.trim() || (item.payload?.title as string)?.trim() || 'Sem título';
}

export function negotiationValue(item: Profile360NegotiationItem): string {
  const rev = item.revenueBrl ?? item.estimatedRevenueBrl;
  return formatProfileCurrency(rev ?? null);
}

export function negotiationVolume(item: Profile360NegotiationItem): string {
  return formatProfileVolume(item.volumeLiters ?? null);
}

export function negotiationDate(item: Profile360NegotiationItem): string {
  return formatDateOnlyBR(item.concludedAt ?? item.updatedAt ?? item.createdAt);
}

export function taskStatusLabel(status?: string): string {
  switch (status?.toUpperCase()) {
    case 'COMPLETED':
      return 'Concluída';
    case 'PENDING':
    case 'SCHEDULED':
      return 'Pendente';
    case 'LATE':
      return 'Atrasada';
    case 'IN_PROGRESS':
      return 'Em andamento';
    case 'CANCELED':
      return 'Cancelada';
    default:
      return status || '—';
  }
}
