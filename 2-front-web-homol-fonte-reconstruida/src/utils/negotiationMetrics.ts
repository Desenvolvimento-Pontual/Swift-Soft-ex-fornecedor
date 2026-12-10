import type { Negotiation } from 'api/negotiations';
import { digitsOnly } from 'utils/mask';

type PayloadRecord = Record<string, unknown>;

function getPayload(n?: Negotiation | null): PayloadRecord {
  if (!n) return {};
  const p = n.payload;
  return p && typeof p === 'object' ? (p as PayloadRecord) : {};
}

function firstFiniteNumber(values: unknown[]): number | undefined {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value.replace(',', '.'));
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return undefined;
}

/** Litros negociados — mesma ordem do service (dashboard). */
export function resolveNegotiationQuantity(n?: Negotiation | null): number | undefined {
  if (!n) return undefined;
  const p = getPayload(n);
  const stock = p.stock as PayloadRecord | undefined;
  return firstFiniteNumber([
    stock?.quantityLiters20c,
    p.volumeSold,
    p.quantityLiters20c,
    p.quantity,
    p.liters,
    p.volume,
    (n as PayloadRecord).quantity
  ]);
}

/** Valor total em R$ — mesma ordem do service (sem `amount`). */
export function resolveNegotiationTotalValueDirect(n?: Negotiation | null): number | undefined {
  if (!n) return undefined;
  const p = getPayload(n);
  return firstFiniteNumber([
    p.netRevenue,
    p.revenue,
    p.totalRevenue,
    p.faturamento,
    p.valorTotal,
    p.totalValue,
    p.value
  ]);
}

/**
 * Preço por litro. Legado: `amount` no payload costumava ser preço/litro, não valor total.
 */
export function resolveNegotiationUnitPrice(n?: Negotiation | null, quantity?: number): number | undefined {
  if (!n) return undefined;
  const p = getPayload(n);
  const fromPayload = firstFiniteNumber([p.unitPrice, p.amount]);
  if (fromPayload != null) return fromPayload;

  const qty = quantity ?? resolveNegotiationQuantity(n);
  const total = resolveNegotiationTotalValueDirect(n);
  if (total != null && qty != null && qty > 0) return total / qty;
  return undefined;
}

/** Valor total com fallback unitPrice × quantity. */
export function resolveNegotiationTotalValue(n?: Negotiation | null): number | undefined {
  const direct = resolveNegotiationTotalValueDirect(n);
  if (direct != null) return direct;

  const qty = resolveNegotiationQuantity(n);
  const unit = resolveNegotiationUnitPrice(n, qty);
  if (qty != null && unit != null) return qty * unit;
  return undefined;
}

type NegotiationStageRef = {
  id?: string;
  name?: string;
  displayLabel?: string;
  label?: string;
};

/** Etapa para exibição — aceita string legada ou objeto populado pelo backend. */
export function resolveNegotiationStageLabel(stage: unknown): string | undefined {
  if (stage == null) return undefined;
  if (typeof stage === 'string') {
    const trimmed = stage.trim();
    return trimmed || undefined;
  }
  if (typeof stage === 'object') {
    const o = stage as NegotiationStageRef;
    const label = o.displayLabel ?? o.name ?? o.label;
    if (typeof label === 'string' && label.trim()) return label.trim();
    if (typeof o.id === 'string' && o.id.trim()) return o.id.trim();
  }
  return undefined;
}

/** ID da etapa quando o backend envia o relacionamento populado. */
export function resolveNegotiationStageId(stage: unknown): string | undefined {
  if (stage != null && typeof stage === 'object') {
    const id = (stage as NegotiationStageRef).id;
    if (typeof id === 'string' && id.trim()) return id.trim();
  }
  return undefined;
}

/** Primeiro valor não vazio entre candidatos (raiz, legado, payload). */
export function resolveNegotiationStageFromSources(...candidates: unknown[]): {
  label?: string;
  id?: string;
} {
  for (const candidate of candidates) {
    const label = resolveNegotiationStageLabel(candidate);
    const id = resolveNegotiationStageId(candidate);
    if (label || id) return { label, id };
  }
  return {};
}

export function parseMoneyInput(value: string): number | undefined {
  const d = digitsOnly(value);
  if (!d) return undefined;
  const n = Number(d) / 100;
  return Number.isFinite(n) ? n : undefined;
}

export function parseQuantityInput(value: string): number | undefined {
  const normalized = value.trim().replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
  if (!normalized) return undefined;
  const n = Number(normalized);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

export function formatQuantityBR(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

export function formatCurrencyBR(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/** Monta campos canônicos para POST/PUT do payload da negociação. */
export function buildNegotiationCommercialPayload(input: {
  quantity?: string;
  unitPrice?: string;
}): Pick<PayloadRecord, 'quantity' | 'totalValue' | 'unitPrice'> {
  const result: PayloadRecord = {};
  const quantity = input.quantity ? parseQuantityInput(input.quantity) : undefined;
  const unitPrice = input.unitPrice ? parseMoneyInput(input.unitPrice) : undefined;

  if (quantity != null) result.quantity = quantity;
  if (unitPrice != null) result.unitPrice = unitPrice;
  if (quantity != null && unitPrice != null) result.totalValue = quantity * unitPrice;

  return result as Pick<PayloadRecord, 'quantity' | 'totalValue' | 'unitPrice'>;
}
