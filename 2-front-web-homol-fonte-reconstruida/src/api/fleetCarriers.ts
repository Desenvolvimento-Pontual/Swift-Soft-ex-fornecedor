import axios from 'utils/axios';
import type { FleetCarrier, FleetCarrierStatus, FleetPagination } from 'types/fleet';

export type FleetCarrierListParams = {
  page?: number;
  limit?: number;
  search?: string;
  razaoSocial?: string;
  cnpj?: string;
  rntrc?: string;
  status?: FleetCarrierStatus;
  sortBy?: 'razaoSocial' | 'createdAt' | 'status';
  sortOrder?: 'asc' | 'desc';
};

export type FleetCarrierListResult = {
  message: string;
  data: FleetCarrier[];
  pagination: FleetPagination;
};

export type CreateFleetCarrierPayload = {
  razaoSocial: string;
  cnpj: string;
  rntrc: string;
  status?: FleetCarrierStatus;
  contractStartDate?: string;
  contractEndDate?: string;
  contactInfo?: Record<string, any>;
  description?: string;
};
export type UpdateFleetCarrierPayload = Partial<CreateFleetCarrierPayload>;

export async function listFleetCarriers(params?: FleetCarrierListParams): Promise<FleetCarrierListResult> {
  const razaoSocial = params?.razaoSocial ?? params?.search;
  const query = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 10,
    razaoSocial: razaoSocial?.trim() || undefined,
    search: razaoSocial?.trim() || undefined,
    cnpj: params?.cnpj?.trim() || undefined,
    rntrc: params?.rntrc?.trim() || undefined,
    status: params?.status || undefined,
    sortBy: params?.sortBy ?? 'createdAt',
    sortOrder: params?.sortOrder ?? 'desc'
  };
  const { data } = await axios.get<any>('/fleet-carriers', { params: query });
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

export async function getFleetCarrier(id: string): Promise<FleetCarrier> {
  const { data } = await axios.get<any>(`/fleet-carriers/${id}`);
  return (data?.data ?? data) as FleetCarrier;
}

export async function createFleetCarrier(payload: CreateFleetCarrierPayload): Promise<FleetCarrier> {
  const { data } = await axios.post<any>('/fleet-carriers', payload);
  return (data?.data ?? data) as FleetCarrier;
}

export async function updateFleetCarrier(id: string, payload: UpdateFleetCarrierPayload): Promise<FleetCarrier> {
  const { data } = await axios.patch<any>(`/fleet-carriers/${id}`, payload);
  return (data?.data ?? data) as FleetCarrier;
}

export async function deleteFleetCarrier(id: string): Promise<void> {
  await axios.delete(`/fleet-carriers/${id}`);
}

