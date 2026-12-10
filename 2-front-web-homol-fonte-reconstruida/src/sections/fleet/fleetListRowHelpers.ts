import type { Truck } from 'api/trucks';

import type { FleetListViewMode } from './fleetListTypes';

export function getTruckPayload(truck: Record<string, unknown>): Record<string, unknown> {
  const p = truck?.payload;
  if (typeof p === 'string') {
    try {
      return JSON.parse(p) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return p && typeof p === 'object' && !Array.isArray(p) ? (p as Record<string, unknown>) : {};
}

export function getDriverDisplayLabel(truck: Truck, driverNameById: Record<string, string>): string {
  return String(
    truck.collaboratorName ??
      truck.driverName ??
      driverNameById[String(truck.collaboratorId ?? truck.driverId ?? truck.motoristaId ?? '')] ??
      truck.collaboratorId ??
      truck.driverId ??
      truck.motoristaId ??
      '—'
  );
}

export function getFleetNameForRow(truck: Truck, fleetNameById: Record<string, string>): string {
  const id = String((truck as Record<string, unknown>).fleetId ?? '');
  if (id && fleetNameById[id]) return fleetNameById[id];
  const p = getTruckPayload(truck as Record<string, unknown>);
  const fleet = (truck as Record<string, unknown>).fleet as Record<string, unknown> | undefined;
  const n = p.fleetName ?? fleet?.name;
  return n ? String(n) : id ? id : '—';
}

export function getTankName(truck: Truck): string {
  const p = getTruckPayload(truck as Record<string, unknown>);
  const t = truck as Record<string, unknown>;
  return String(p.tankName ?? t.tankName ?? '—');
}

export function getTankIdentifier(truck: Truck): string {
  const p = getTruckPayload(truck as Record<string, unknown>);
  const t = truck as Record<string, unknown>;
  return String(p.tankIdentifier ?? t.tankIdentifier ?? '—');
}

export function getCapacityLabel(truck: Truck): string {
  const rawCapacity =
    truck.capacityTotal ??
    truck.capacidadeTotal ??
    truck.totalCapacity ??
    truck.capacidade ??
    truck.capacidadeLitros ??
    truck.capacityLiters;
  const normalizedCapacity =
    typeof rawCapacity === 'number'
      ? rawCapacity
      : typeof rawCapacity === 'string' && rawCapacity.trim() !== ''
        ? Number(rawCapacity.replace(/\s/g, '').replace(/\./g, '').replace(',', '.'))
        : NaN;
  return Number.isFinite(normalizedCapacity) ? `${normalizedCapacity.toLocaleString('pt-BR')} L` : '—';
}

export function getCompartmentsSummary(truck: Truck): string {
  const rows = (truck as Record<string, unknown>).compartments;
  if (!Array.isArray(rows) || rows.length === 0) return '—';
  return rows
    .map((c: Record<string, unknown>, i: number) => {
      const cap = c.capacityLiters ?? c.capacity ?? c.capacidadeLitros ?? c.capacidade;
      const fuel = c.fuelType ?? c.type ?? c.tipoCombustivel ?? '';
      let capStr = '—';
      if (cap !== '' && cap != null) {
        const n = typeof cap === 'number' ? cap : Number(String(cap).replace(/\./g, '').replace(',', '.'));
        capStr = Number.isFinite(n) ? `${n.toLocaleString('pt-BR')} L` : String(cap);
      }
      return `#${i + 1}: ${capStr}${fuel ? ` (${fuel})` : ''}`;
    })
    .join(' · ');
}

export function getTiresSummary(truck: Truck): string {
  const t = truck as Record<string, unknown>;
  const tires = t.tires ?? getTruckPayload(truck as Record<string, unknown>).tires;
  if (!Array.isArray(tires) || tires.length === 0) return '—';
  if (tires.length <= 3) {
    return tires
      .map((p: Record<string, unknown>) => {
        const bits = [p.axleNumber != null ? `Eixo ${p.axleNumber}` : '', p.brand, p.status].filter(Boolean);
        return bits.join(' · ') || 'Pneu';
      })
      .join('; ');
  }
  return `${tires.length} pneu(s)`;
}

export function fleetListColumnCount(mode: FleetListViewMode): number {
  switch (mode) {
    case 'fleets':
      return 9;
    case 'trucks':
      return 6;
    case 'tank':
      return 5;
    case 'tires':
      return 6;
    default:
      return 7;
  }
}

export const FLEET_LIST_EMPTY_MESSAGE: Record<FleetListViewMode, string> = {
  fleets: 'Nenhum caminhão encontrado.',
  trucks: 'Nenhum caminhão encontrado.',
  tank: 'Nenhum tanque encontrado na listagem.',
  tires: 'Nenhum registro de pneus encontrado.'
};
