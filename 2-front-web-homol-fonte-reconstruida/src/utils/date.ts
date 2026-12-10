import dayjs, { type Dayjs } from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);

// Extrai somente a parte YYYY-MM-DD de uma string ISO ou já date-only
export function toDateOnly(input?: string | null): string | null {
  if (!input) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(input);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

// Formata para pt-BR (DD/MM/YYYY) sem aplicar fuso
export function formatDateOnlyBR(input?: string | null, fallback: string = '—'): string {
  const d = toDateOnly(input);
  if (!d) return fallback;
  const [y, m, day] = d.split('-');
  return `${day}/${m}/${y}`;
}

/** Data local de hoje em YYYY-MM-DD (sem UTC). */
export function todayDateOnlyLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Valor para MUI DatePicker sem deslocar fuso. */
export function parseDateOnlyDayjs(input?: string | null): Dayjs | null {
  const d = toDateOnly(input);
  if (!d) return null;
  const parsed = dayjs(d, 'YYYY-MM-DD', true);
  return parsed.isValid() ? parsed : null;
}
