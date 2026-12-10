import axios from 'utils/axios';

export type TireSide = 'left' | 'right';
export type TireAssemblyType = 'single' | 'dual';
export type TireDualPosition = 'inner' | 'outer';
export type TireStatus = 'installed' | 'stock' | 'maintenance' | 'inactive' | 'damaged' | 'discarded';

export type FleetTire = {
  id: string;
  truckId: string;
  axleNumber: number;
  side: TireSide;
  assemblyType: TireAssemblyType;
  dualPosition?: TireDualPosition | null;
  brand?: string | null;
  model?: string | null;
  size?: string | null;
  serialNumber?: string | null;
  code?: string | null;
  status: TireStatus;
  statusReason?: string | null;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
};

export type ListFleetTiresParams = {
  page?: number;
  limit?: number;
  truckId?: string;
  sortBy?: 'axleNumber' | 'status' | 'createdAt' | 'side' | 'assemblyType';
  sortOrder?: 'asc' | 'desc';
};

export type FleetTiresListResult = {
  message: string;
  data: FleetTire[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages?: number;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
  };
};

export type CreateFleetTirePayload = {
  truckId: string;
  axleNumber: number;
  side: TireSide;
  assemblyType: TireAssemblyType;
  dualPosition?: TireDualPosition | null;
  brand?: string | null;
  model?: string | null;
  size?: string | null;
  serialNumber?: string | null;
  code?: string | null;
  status: TireStatus;
  statusReason?: string | null;
  description?: string | null;
};

export type UpdateFleetTirePayload = Partial<CreateFleetTirePayload>;

function validateDualPosition(payload: { assemblyType?: TireAssemblyType; dualPosition?: TireDualPosition | null }) {
  if (!payload.assemblyType) return;
  if (payload.assemblyType === 'single' && payload.dualPosition != null) {
    throw new Error("Quando assemblyType='single', dualPosition deve ser nulo/ausente.");
  }
  if (payload.assemblyType === 'dual' && !payload.dualPosition) {
    throw new Error("Quando assemblyType='dual', dualPosition é obrigatório.");
  }
}

/** Extrai array de pneus de respostas com formatos variados do backend. */
export function extractFleetTiresListRows(body: any): any[] {
  if (body == null) return [];
  if (Array.isArray(body)) return body;
  if (typeof body !== 'object') return [];

  const candidates = [
    body.data,
    body.tires,
    body.items,
    body.rows,
    body.results,
    body.records,
    body.list,
    body.payload,
    body.content
  ];
  for (const c of candidates) {
    if (Array.isArray(c)) return c;
  }
  // { data: { data: [...] } } ou { data: { tires: [...] } }
  if (body.data != null && typeof body.data === 'object' && !Array.isArray(body.data)) {
    const nested = extractFleetTiresListRows(body.data);
    if (nested.length) return nested;
  }
  return [];
}

export async function listFleetTires(params?: ListFleetTiresParams): Promise<FleetTiresListResult> {
  const truckId = params?.truckId?.trim() || undefined;
  const query: Record<string, string | number | undefined> = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 10,
    sortBy: params?.sortBy ?? 'createdAt',
    sortOrder: params?.sortOrder ?? 'desc'
  };
  if (truckId) {
    query.truckId = truckId;
    query.truck_id = truckId;
  }
  const { data: responseBody } = await axios.get<any>('/fleet-tires', { params: query });
  const rows = extractFleetTiresListRows(responseBody);
  const paginationSource = responseBody?.pagination ?? responseBody?.data?.pagination ?? {};
  return {
    message: responseBody?.message ?? '',
    data: rows,
    pagination: {
      page: paginationSource?.page ?? query.page,
      limit: paginationSource?.limit ?? query.limit,
      total: paginationSource?.total ?? rows.length,
      totalPages: paginationSource?.totalPages,
      hasNextPage: paginationSource?.hasNextPage,
      hasPreviousPage: paginationSource?.hasPreviousPage
    }
  };
}

export async function getFleetTire(id: string): Promise<FleetTire> {
  const { data } = await axios.get<any>(`/fleet-tires/${id}`);
  return (data?.data ?? data) as FleetTire;
}

export async function createFleetTire(payload: CreateFleetTirePayload): Promise<FleetTire> {
  validateDualPosition(payload);
  const { data } = await axios.post<any>('/fleet-tires', payload);
  return (data?.data ?? data) as FleetTire;
}

export async function updateFleetTire(id: string, payload: UpdateFleetTirePayload): Promise<FleetTire> {
  validateDualPosition(payload);
  const { data } = await axios.patch<any>(`/fleet-tires/${id}`, payload);
  return (data?.data ?? data) as FleetTire;
}

export async function deleteFleetTire(id: string): Promise<void> {
  await axios.delete(`/fleet-tires/${id}`);
}

