/** Tanque/pneu sem caminhão vinculado (API pode omitir campo ou enviar vazio). */
export function rowUnlinkedTruck(row: Record<string, unknown> | null | undefined): boolean {
  if (row == null) return true;
  const tid = (row as any).truckId ?? (row as any).truck_id ?? (row as any).vehicleId;
  if (tid == null) return true;
  const s = String(tid).trim();
  return s === '' || s === 'null' || s === 'undefined';
}

/** Status de estoque (inglês ou PT). */
export function rowStockStatus(row: Record<string, unknown> | null | undefined): boolean {
  if (row == null) return false;
  const s = String((row as any).status ?? '').trim().toLowerCase();
  return s === 'stock' || s.includes('estoque');
}

/** Aparece no select: só desvinculados ou em estoque. */
export function isTankPickEligible(row: Record<string, unknown>): boolean {
  return rowUnlinkedTruck(row) || rowStockStatus(row);
}

export function isTirePickEligible(row: Record<string, unknown>): boolean {
  return rowUnlinkedTruck(row) || rowStockStatus(row);
}
