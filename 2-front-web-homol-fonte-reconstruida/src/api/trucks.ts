import axios from 'utils/axios';

export type Truck = {
  id: string;
  name?: string;
  plate?: string;
  model?: string;
  status?: string;
  available?: boolean;
  capacityTotal?: number;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
  [key: string]: any;
};

export type TruckListResult = {
  message: string;
  data: Truck[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages?: number;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
  };
};

export type ListTrucksParams = {
  page?: number;
  limit?: number;
  /** Termo de busca textual */
  nome?: string;
  name?: string;
  sortBy?: 'name' | 'createdAt' | 'status';
  sortOrder?: 'asc' | 'desc';
};

function normalizeTruck(raw: any): Truck {
  if (!raw || typeof raw !== 'object') return raw as Truck;

  const parsedPayload =
    typeof raw.payload === 'string'
      ? (() => {
          try {
            return JSON.parse(raw.payload);
          } catch {
            return {};
          }
        })()
      : raw.payload;
  const payload = parsedPayload && typeof parsedPayload === 'object' ? parsedPayload : {};

  const firstValue = (...values: any[]) => values.find((v) => v !== undefined && v !== null && v !== '');
  const normalizeKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const toNumber = (value: any): number | undefined => {
    if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
    if (typeof value !== 'string') return undefined;

    const normalized = value.replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
    if (!normalized) return undefined;

    const num = Number(normalized);
    return Number.isFinite(num) ? num : undefined;
  };

  const plate = firstValue(raw.plate, raw.placa, payload.plate, payload.placa);
  const model = firstValue(raw.model, raw.modelo, payload.model, payload.modelo, raw.name, raw.nome, payload.name, payload.nome);
  const status = firstValue(raw.status, raw.situacao, payload.status, payload.situacao);
  const plateKey = typeof plate === 'string' ? normalizeKey(plate) : '';
  const capacityTotalRaw = firstValue(
    raw.capacityTotal,
    raw.capacidadeTotal,
    raw.totalCapacity,
    raw.capacidade,
    raw.capacidadeLitros,
    raw.capacityLiters,
    raw.tankCapacity,
    payload.capacityTotal,
    payload.capacidadeTotal,
    payload.totalCapacity,
    payload.capacidade,
    payload.capacidadeLitros,
    payload.capacityLiters,
    payload.tankCapacity
  );
  const availableRaw = firstValue(
    raw.available,
    raw.isAvailable,
    raw.disponivel,
    payload.available,
    payload.isAvailable,
    payload.disponivel
  );
  const statusNormalized = String(status ?? '')
    .trim()
    .toLowerCase();

  const capacityFromCompartments = firstValue(raw.compartments, raw.compartimentos, payload.compartments, payload.compartimentos);
  const resolvedCompartments = firstValue(
    raw.compartments,
    raw.compartimentos,
    raw.tankCompartments,
    raw.tanques,
    payload.compartments,
    payload.compartimentos,
    payload.tankCompartments,
    payload.tanques
  );
  const capacityFromCompartmentsSum = Array.isArray(capacityFromCompartments)
    ? capacityFromCompartments.reduce((acc: number, item: any) => {
        const value = firstValue(item?.capacityLiters, item?.capacity, item?.capacidadeLitros, item?.capacidade);
        const numeric = typeof value === 'number' ? value : Number(value);
        return Number.isFinite(numeric) ? acc + numeric : acc;
      }, 0)
    : undefined;

  const collaboratorId = firstValue(
    raw.collaboratorId,
    raw.driverId,
    raw.driverUserId,
    raw.motoristaId,
    raw.userId,
    raw.collaborator?.id,
    raw.driver?.id,
    raw.motorista?.id,
    raw.user?.id,
    payload.collaboratorId,
    payload.driverId,
    payload.driverUserId,
    payload.motoristaId,
    payload.userId,
    payload.collaborator?.id,
    payload.driver?.id,
    payload.motorista?.id,
    payload.user?.id
  );

  const collaboratorNameRaw = firstValue(
    raw.collaboratorName,
    raw.driverName,
    raw.motoristaNome,
    raw.motorista,
    raw.collaborator?.nome,
    raw.driver?.nome,
    raw.motorista?.name,
    raw.userName,
    raw.user?.name,
    raw.user?.nome,
    raw.collaborator?.name,
    raw.driver?.name,
    raw.motorista?.nome,
    payload.collaboratorName,
    payload.driverName,
    payload.motoristaNome,
    payload.motorista,
    payload.collaborator?.nome,
    payload.driver?.nome,
    payload.motorista?.name,
    payload.userName,
    payload.user?.name,
    payload.user?.nome,
    payload.collaborator?.name,
    payload.driver?.name,
    payload.motorista?.nome
  );
  const collaboratorName =
    typeof collaboratorNameRaw === 'string'
      ? (() => {
          const trimmed = collaboratorNameRaw.trim();
          if (!trimmed) return undefined;

          const nameKey = normalizeKey(trimmed);
          if (plateKey && nameKey === plateKey) return undefined;
          if (['disponivel', 'indisponivel'].includes(nameKey)) return undefined;
          if (/^\d+$/.test(trimmed)) return undefined;

          return trimmed;
        })()
      : undefined;

  const observacao = firstValue(
    raw.observacao,
    raw.obs,
    raw.notes,
    raw.note,
    raw.motivoIndisponibilidade,
    raw.unavailabilityReason,
    payload.observacao,
    payload.obs,
    payload.notes,
    payload.note,
    payload.motivoIndisponibilidade,
    payload.unavailabilityReason
  );

  return {
    ...raw,
    id: raw.id ?? raw._id ?? raw.truckId ?? raw.vehicleId ?? raw.caminhaoId ?? raw.codigo ?? '',
    fleetId: firstValue(raw.fleetId, raw.fleet_id, raw.frotaId, raw.fleet?.id, payload.fleetId, payload.fleet_id, payload.frotaId),
    name: firstValue(raw.name, raw.nome, payload.name, payload.nome, plate, model),
    plate,
    model,
    status,
    capacityTotal: toNumber(capacityTotalRaw) ?? capacityFromCompartmentsSum,
    compartments: Array.isArray(resolvedCompartments) ? resolvedCompartments : undefined,
    available:
      typeof availableRaw === 'boolean'
        ? availableRaw
        : typeof availableRaw === 'string'
          ? ['true', '1', 'sim', 'disponivel', 'disponível'].includes(availableRaw.toLowerCase())
          : statusNormalized === 'active'
            ? true
            : ['inactive', 'maintenance', 'blocked'].includes(statusNormalized)
              ? false
              : undefined,
    collaboratorId,
    collaboratorName,
    observacao: typeof observacao === 'string' ? observacao : observacao != null ? String(observacao) : undefined
  };
}

export async function listTrucks(params?: ListTrucksParams): Promise<TruckListResult> {
  const term = params?.name ?? params?.nome;
  const q = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 10,
    nome: term || undefined,
    name: term || undefined,
    sortBy: params?.sortBy ?? 'createdAt',
    sortOrder: params?.sortOrder ?? 'desc'
  };

  const { data } = await axios.get<any>('/trucks', { params: q });

  if (Array.isArray(data)) {
    return {
      message: '',
      data: data.map(normalizeTruck),
      pagination: { page: q.page, limit: q.limit, total: data.length }
    };
  }

  const rows = Array.isArray(data?.data)
    ? data.data
    : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.rows)
        ? data.rows
        : [];

  return {
    message: data?.message ?? '',
    data: rows.map(normalizeTruck),
    pagination: {
      page: data?.pagination?.page ?? q.page,
      limit: data?.pagination?.limit ?? q.limit,
      total: data?.pagination?.total ?? data?.total ?? rows.length,
      totalPages: data?.pagination?.totalPages,
      hasNextPage: data?.pagination?.hasNextPage,
      hasPreviousPage: data?.pagination?.hasPreviousPage
    }
  };
}

export async function getTruck(id: string): Promise<Truck> {
  if (!id) throw new Error('Caminhão não informado');
  const { data } = await axios.get<any>(`/trucks/${id}`);
  return normalizeTruck(data?.data ?? data);
}

export async function createTruck(payload: Record<string, any> | FormData): Promise<Truck> {
  const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
  const { data } = await axios.post<any>('/trucks', payload, {
    ...(isFormData ? { timeout: 300_000 } : {})
  });
  return normalizeTruck(data?.data ?? data);
}

export async function updateTruck(id: string, payload: Record<string, any> | FormData): Promise<Truck> {
  if (!id) throw new Error('Caminhão não informado');
  const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
  const { data } = await axios.patch<any>(`/trucks/${id}`, payload, {
    ...(isFormData ? { timeout: 300_000 } : {})
  });
  return normalizeTruck(data?.data ?? data);
}

export async function deleteTruck(id: string): Promise<void> {
  if (!id) throw new Error('Caminhão não informado');
  await axios.delete(`/trucks/${id}`);
}

