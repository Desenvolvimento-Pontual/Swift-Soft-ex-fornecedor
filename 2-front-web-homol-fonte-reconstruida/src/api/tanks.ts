import axios from 'utils/axios';

export type Tank = {
  id: string;
  truckId: string | null;
  name: string;
  identifier: string;
  capacityLiters: number;
  description?: string | null;
  status?: string | null;
  statusReason?: string | null;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
};

export type ListTanksParams = {
  page?: number;
  limit?: number;
  truckId?: string;
  sortBy?: 'name' | 'identifier' | 'createdAt' | 'status';
  sortOrder?: 'asc' | 'desc';
};

export type TanksListResult = {
  message: string;
  data: Tank[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages?: number;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
  };
};

export type CreateTankPayload = {
  truckId?: string | null;
  name: string;
  identifier: string;
  capacityLiters: number;
  description?: string | null;
  status?: string | null;
  statusReason?: string | null;
};

export type UpdateTankPayload = Partial<CreateTankPayload>;

const normalizeTruckId = (truckId: string | null | undefined): string | null | undefined => {
  if (truckId === undefined) return undefined;
  if (truckId === null) return null;
  const value = String(truckId).trim();
  return value ? value : null;
};

export async function listTanks(params?: ListTanksParams): Promise<TanksListResult> {
  const query = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 10,
    truckId: params?.truckId || undefined,
    sortBy: params?.sortBy ?? 'createdAt',
    sortOrder: params?.sortOrder ?? 'desc'
  };
  const { data } = await axios.get<any>('/tanks', { params: query });
  const rows = Array.isArray(data?.data) ? data.data : [];
  return {
    message: data?.message ?? '',
    data: rows,
    pagination: {
      page: data?.pagination?.page ?? query.page,
      limit: data?.pagination?.limit ?? query.limit,
      total: data?.pagination?.total ?? rows.length,
      totalPages: data?.pagination?.totalPages,
      hasNextPage: data?.pagination?.hasNextPage,
      hasPreviousPage: data?.pagination?.hasPreviousPage
    }
  };
}

export async function getTank(id: string): Promise<Tank> {
  const { data } = await axios.get<any>(`/tanks/${id}`);
  return (data?.data ?? data) as Tank;
}

export async function createTank(payload: CreateTankPayload): Promise<Tank> {
  const body = {
    ...payload,
    truckId: normalizeTruckId(payload.truckId)
  };
  const { data } = await axios.post<any>('/tanks', body);
  return (data?.data ?? data) as Tank;
}

export async function updateTank(id: string, payload: UpdateTankPayload): Promise<Tank> {
  const body = {
    ...payload,
    ...(Object.prototype.hasOwnProperty.call(payload, 'truckId') ? { truckId: normalizeTruckId(payload.truckId) } : {})
  };
  const { data } = await axios.patch<any>(`/tanks/${id}`, body);
  return (data?.data ?? data) as Tank;
}

export async function deleteTank(id: string): Promise<void> {
  await axios.delete(`/tanks/${id}`);
}

