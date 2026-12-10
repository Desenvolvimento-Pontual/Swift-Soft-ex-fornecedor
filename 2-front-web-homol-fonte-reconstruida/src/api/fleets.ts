import axios from 'utils/axios';
import type { Fleet, FleetPagination, FleetStatus, FleetType } from 'types/fleet';

export type FleetListParams = {
  page?: number;
  limit?: number;
  search?: string;
  name?: string;
  type?: FleetType;
  status?: FleetStatus;
  carrierId?: string;
  sortBy?: 'name' | 'createdAt' | 'status' | 'type';
  sortOrder?: 'asc' | 'desc';
};

export type FleetListResult = {
  message: string;
  data: Fleet[];
  pagination: FleetPagination;
};

export type CreateFleetPayload = {
  name: string;
  type: FleetType;
  carrierId?: string | null;
  status?: FleetStatus;
  description?: string;
};

export async function listFleets(params?: FleetListParams): Promise<FleetListResult> {
  const name = params?.name ?? params?.search;
  const query = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 10,
    name: name?.trim() || undefined,
    search: name?.trim() || undefined,
    type: params?.type || undefined,
    status: params?.status || undefined,
    carrierId: params?.carrierId?.trim() || undefined,
    sortBy: params?.sortBy ?? 'createdAt',
    sortOrder: params?.sortOrder ?? 'desc'
  };
  const { data } = await axios.get<any>('/fleets', { params: query });
  const rows = Array.isArray(data?.data) ? data.data : [];
  return {
    message: data?.message ?? '',
    data: rows,
    pagination: {
      page: data?.pagination?.page ?? query.page,
      limit: data?.pagination?.limit ?? query.limit,
      total: data?.pagination?.total ?? rows.length
    }
  };
}

export async function getFleet(id: string): Promise<Fleet> {
  const { data } = await axios.get<any>(`/fleets/${id}`);
  return (data?.data ?? data) as Fleet;
}

export async function createFleet(payload: CreateFleetPayload): Promise<Fleet> {
  const body = {
    ...payload,
    carrierId: payload.type === 'third_party' ? payload.carrierId : undefined
  };
  const { data } = await axios.post<any>('/fleets', body);
  return (data?.data ?? data) as Fleet;
}

export async function deleteFleet(id: string): Promise<void> {
  await axios.delete(`/fleets/${id}`);
}

